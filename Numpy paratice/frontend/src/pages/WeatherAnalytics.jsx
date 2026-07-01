import React, { useState, useEffect } from 'react';
import { 
  ComposedChart, Line, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { 
  CloudSun, 
  Droplets, 
  CloudRain, 
  ArrowLeft, 
  ArrowRight,
  Search,
  Thermometer
} from 'lucide-react';
import MetricCard from '../components/MetricCard';

export default function WeatherAnalytics() {
  const [summary, setSummary] = useState(null);
  const [recordsData, setRecordsData] = useState({ records: [], total_records: 0, total_pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');

  const fetchSummary = () => {
    fetch('/api/weather/summary')
      .then(res => res.json())
      .then(data => setSummary(data))
      .catch(err => console.error("Error fetching weather summary:", err));
  };

  const fetchRecords = (pageNum = page, city = cityFilter, query = search) => {
    fetch(`/api/weather/records?page=${pageNum}&limit=12&city=${encodeURIComponent(city)}&search=${encodeURIComponent(query)}`)
      .then(res => res.json())
      .then(data => setRecordsData(data))
      .catch(err => console.error("Error fetching weather records:", err));
  };

  useEffect(() => {
    fetchSummary();
    fetchRecords(1, '', '');
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    setPage(1);
    fetchRecords(1, cityFilter, val);
  };

  const handleCityFilterChange = (e) => {
    const val = e.target.value;
    setCityFilter(val);
    setPage(1);
    fetchRecords(1, val, search);
  };

  const cToF = (c) => {
    return Math.round(c * 9 / 5 + 32);
  };

  // Compile weekly report
  const chartData = summary ? summary.weekly_trend.map(item => ({
    week: item.week_start.replace(', 2026', '').replace(', 2025', '').replace(', 2024', ''),
    temp: item.avg_temp,
    rain: item.total_rainfall
  })) : [];

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1>Weather Sensor Analytics</h1>
        <p>Aggregate historical weather logs, compile weekly trends, and segment metrics across multiple city sensor stations.</p>
      </div>

      {summary ? (
        <>
          {/* Weather KPI Cards */}
          <div className="grid-cols-4">
            <MetricCard 
              title="Average Global Temp" 
              value={`${summary.summary.average_temperature.toFixed(1)}°C`} 
              subtext={`Equivalent to ${cToF(summary.summary.average_temperature)}°F`}
              icon={Thermometer}
              colorClass="purple"
            />
            <MetricCard 
              title="Atmospheric Humidity" 
              value={`${summary.summary.average_humidity.toFixed(0)}%`} 
              subtext={`Limits: ${summary.summary.lowest_humidity}% to ${summary.summary.highest_humidity}%`}
              icon={Droplets}
              colorClass="cyan"
            />
            <MetricCard 
              title="Accumulated Rainfall" 
              value={`${summary.summary.total_rainfall.toLocaleString()} mm`} 
              subtext="Summed over entire reading span"
              icon={CloudRain}
              colorClass="blue"
            />
            <MetricCard 
              title="Extreme Thermal Delta" 
              value={`${summary.summary.highest_temperature.toFixed(1)}°C`} 
              subtext={`Record Min: ${summary.summary.lowest_temperature.toFixed(1)}°C`}
              icon={CloudSun}
              colorClass="orange"
            />
          </div>

          {/* Weekly Weather Trends Composed Chart */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', marginBottom: '2rem' }}>
            <h2>52-Week Micro-Climate Trend</h2>
            <div style={{ width: '100%', height: '260px', marginTop: '1rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: -5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.01)" />
                  <XAxis dataKey="week" stroke="var(--text-secondary)" fontSize={9} tickLine={false} />
                  <YAxis yAxisId="left" stroke="var(--text-secondary)" fontSize={10} tickLine={false} unit="°C" />
                  <YAxis yAxisId="right" orientation="right" stroke="var(--text-secondary)" fontSize={10} tickLine={false} unit="mm" />
                  <Tooltip 
                    contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                    labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                  />
                  <Legend verticalAlign="top" height={36} />
                  <Bar yAxisId="right" name="Weekly Rainfall (mm)" dataKey="rain" fill="rgba(59, 130, 246, 0.15)" stroke="var(--accent-blue)" radius={[2, 2, 0, 0]} />
                  <Line yAxisId="left" type="monotone" name="Average Temp (°C)" dataKey="temp" stroke="var(--accent-red)" strokeWidth={2} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* City Summary Grid */}
          <h2 style={{ marginBottom: '1rem' }}>Sensor Station Performance</h2>
          <div className="grid-cols-4" style={{ marginBottom: '2rem' }}>
            {Object.keys(summary.cities).map(city => {
              const data = summary.cities[city];
              return (
                <div key={city} className="glass-panel" style={{ padding: '1.25rem' }}>
                  <h3 style={{ color: 'var(--text-primary)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>{city}</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Avg Temperature:</span>
                      <span style={{ fontWeight: 600 }}>{data.avg_temp}°C</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Peak Temp (Max):</span>
                      <span style={{ fontWeight: 600, color: 'var(--accent-orange)' }}>{data.max_temp}°C</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Avg Humidity:</span>
                      <span style={{ fontWeight: 600 }}>{data.avg_humidity}%</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Total Rainfall:</span>
                      <span style={{ fontWeight: 600, color: 'var(--accent-blue)' }}>{data.total_rainfall} mm</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sensor Logs Grid */}
          <div className="glass-panel" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2>Telemetry Log Records</h2>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <select 
                  value={cityFilter} 
                  onChange={handleCityFilterChange}
                  className="form-select" 
                  style={{ width: '180px' }}
                >
                  <option value="">All Stations</option>
                  {Object.keys(summary.cities).map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>

                <div style={{ position: 'relative', width: '250px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    value={search} 
                    onChange={handleSearchChange}
                    className="form-input" 
                    placeholder="Search timestamp..." 
                    style={{ paddingLeft: '2.2rem' }}
                  />
                </div>
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Station City</th>
                    <th>Temperature (°C)</th>
                    <th>Temperature (°F)</th>
                    <th>Relative Humidity</th>
                    <th>Rainfall Volume</th>
                    <th>Condition</th>
                  </tr>
                </thead>
                <tbody>
                  {recordsData.records.length > 0 ? (
                    recordsData.records.map((r, idx) => (
                      <tr key={idx}>
                        <td style={{ fontFamily: 'monospace' }}>{r.timestamp}</td>
                        <td style={{ fontWeight: 600 }}>{r.city}</td>
                        <td style={{ color: r.temperature >= 24 ? 'var(--accent-orange)' : r.temperature <= 10 ? 'var(--accent-blue)' : 'var(--text-primary)' }}>
                          {r.temperature}°C
                        </td>
                        <td>{cToF(r.temperature)}°F</td>
                        <td>{r.humidity}%</td>
                        <td style={{ color: r.rainfall > 0 ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
                          {r.rainfall > 0 ? `${r.rainfall} mm` : '0.0 mm'}
                        </td>
                        <td>
                          <span className={`badge ${
                            r.rainfall > 0.0 ? 'badge-blue' :
                            r.temperature >= 25.0 ? 'badge-orange' :
                            r.humidity > 80.0 ? 'badge-cyan' : 'badge-green'
                          }`}>
                            {r.rainfall > 0.0 ? 'Raining' :
                             r.temperature >= 25.0 ? 'Sunny / Hot' :
                             r.humidity > 80.0 ? 'Humid' : 'Clear'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        No weather sensor entries match criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {recordsData.total_pages > 1 && (
              <div className="pagination">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Showing records {(page - 1) * 12 + 1} - {Math.min(page * 12, recordsData.total_records)} of {recordsData.total_records.toLocaleString()}
                </span>
                
                <div className="pagination-buttons">
                  <button 
                    onClick={() => { setPage(page - 1); fetchRecords(page - 1, cityFilter, search); }} 
                    disabled={page === 1}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.5rem 0.85rem' }}
                  >
                    <ArrowLeft size={14} />
                    Prev
                  </button>
                  <button 
                    onClick={() => { setPage(page + 1); fetchRecords(page + 1, cityFilter, search); }} 
                    disabled={page === recordsData.total_pages}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.5rem 0.85rem' }}
                  >
                    Next
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '5rem 0' }}>
          <h2>Analyzing weather telemetry...</h2>
        </div>
      )}
    </div>
  );
}
