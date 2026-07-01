import React, { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line, CartesianGrid
} from 'recharts';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  ArrowLeft, 
  ArrowRight,
  Search,
  Sparkles
} from 'lucide-react';
import MetricCard from '../components/MetricCard';

export default function SalesAnalytics() {
  const [summary, setSummary] = useState(null);
  const [recordsData, setRecordsData] = useState({ records: [], total_records: 0, total_pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const fetchSummary = () => {
    fetch('/api/sales/summary')
      .then(res => res.json())
      .then(data => setSummary(data))
      .catch(err => console.error("Error fetching sales summary:", err));
  };

  const fetchRecords = (pageNum = page, query = search) => {
    fetch(`/api/sales/records?page=${pageNum}&limit=12&search=${encodeURIComponent(query)}`)
      .then(res => res.json())
      .then(data => setRecordsData(data))
      .catch(err => console.error("Error fetching sales records:", err));
  };

  useEffect(() => {
    fetchSummary();
    fetchRecords(1, '');
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    setPage(1);
    fetchRecords(1, val);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const formatCurrencyCompact = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      compactDisplay: 'short'
    }).format(val);
  };

  // Compile data for historic chart
  const historicChartData = summary ? summary.monthly_data : [];

  // Compile data for forecast chart
  const forecastChartData = summary ? [
    // Last historical month to connect the dots
    {
      month: summary.monthly_data[summary.monthly_data.length - 1].month,
      revenue: summary.monthly_data[summary.monthly_data.length - 1].revenue,
      trend_line: summary.monthly_data[summary.monthly_data.length - 1].trend_line
    },
    ...summary.forecast_data.map(item => ({
      month: item.month,
      forecasted_revenue: item.forecasted_revenue,
      trend_line: item.trend_line
    }))
  ] : [];

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1>Sales Analytics &amp; Forecasting</h1>
        <p>Monitor transaction streams, analyze MoM growth, and run linear regression trends to forecast upcoming demands.</p>
      </div>

      {summary ? (
        <>
          {/* Summary KPI row */}
          <div className="grid-cols-4">
            <MetricCard 
              title="Gross Sales Revenue" 
              value={formatCurrency(summary.summary.total_revenue)} 
              subtext={`Avg Order: ${formatCurrency(summary.summary.average_transaction_value)}`}
              icon={DollarSign}
              colorClass="cyan"
            />
            <MetricCard 
              title="Net Operations Profit" 
              value={formatCurrency(summary.summary.total_profit)} 
              subtext={`Cost of Goods: ${formatCurrencyCompact(summary.summary.total_cost)}`}
              icon={TrendingUp}
              colorClass="green"
            />
            <MetricCard 
              title="Total Transactions" 
              value={summary.summary.total_transactions.toLocaleString()} 
              subtext="100k simulated transactions stream"
              icon={ShoppingBag}
              colorClass="purple"
            />
            <MetricCard 
              title="Linear Growth Rate" 
              value={`${summary.summary.forecast_trend.monthly_slope > 0 ? '+' : ''}${formatCurrencyCompact(summary.summary.forecast_trend.monthly_slope)}/mo`} 
              subtext={`Trend Direction: ${summary.summary.forecast_trend.direction}`}
              icon={Sparkles}
              colorClass="orange"
            />
          </div>

          {/* Seasonality Best / Worst info panel */}
          <div className="grid-cols-2" style={{ marginBottom: '2rem' }}>
            <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ padding: '1rem', borderRadius: '50%', background: 'rgba(0, 245, 212, 0.05)', color: 'var(--accent-cyan)' }}>
                <Sparkles size={32} />
              </div>
              <div>
                <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Seasonal Highlights</h3>
                <p style={{ fontSize: '0.9rem' }}>
                  Best Performing: <strong style={{ color: 'var(--accent-cyan)' }}>{summary.summary.best_month.month}</strong> ({formatCurrency(summary.summary.best_month.revenue)})
                  <br />
                  Lowest Performing: <strong style={{ color: 'var(--accent-red)' }}>{summary.summary.worst_month.month}</strong> ({formatCurrency(summary.summary.worst_month.revenue)})
                </p>
              </div>
            </div>
            
            <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ padding: '1rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.05)', color: 'var(--accent-green)' }}>
                <TrendingUp size={32} />
              </div>
              <div>
                <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.25rem' }}>NumPy Regression Model</h3>
                <p style={{ fontSize: '0.9rem' }}>
                  Linear equation: <code style={{ color: 'var(--accent-purple)', background: 'rgba(0,0,0,0.2)', padding: '0.1rem 0.3rem', borderRadius: '4px' }}>y = {summary.summary.forecast_trend.monthly_slope.toFixed(2)} * x + b</code>.
                  Calculated vectorially using least-squares polynomial fit (`np.polyfit`).
                </p>
              </div>
            </div>
          </div>

          <div className="grid-cols-2" style={{ marginBottom: '2rem' }}>
            {/* Historic Area Chart */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <h2>Monthly Sales &amp; Profits Trend</h2>
              <div style={{ width: '100%', height: '260px', marginTop: '1rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historicChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                    <YAxis stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                      labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                    />
                    <Legend verticalAlign="top" height={36} />
                    <Area type="monotone" name="Revenue" dataKey="revenue" stroke="var(--accent-cyan)" fill="rgba(0, 245, 212, 0.05)" strokeWidth={2} />
                    <Area type="monotone" name="Profit" dataKey="profit" stroke="var(--accent-green)" fill="rgba(16, 185, 129, 0.05)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Regression Forecast Line Chart */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <h2>6-Month Revenue Forecast (Linear Fit)</h2>
              <div style={{ width: '100%', height: '260px', marginTop: '1rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecastChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                    <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                    <YAxis stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                      labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                    />
                    <Legend verticalAlign="top" height={36} />
                    <Line type="monotone" name="Actual Revenue" dataKey="revenue" stroke="var(--accent-cyan)" strokeWidth={2} activeDot={{ r: 8 }} />
                    <Line type="monotone" name="Forecasted Revenue" dataKey="forecasted_revenue" stroke="var(--accent-purple)" strokeDasharray="5 5" strokeWidth={2} />
                    <Line type="monotone" name="Least-Squares Trend" dataKey="trend_line" stroke="var(--accent-orange)" strokeWidth={1} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Granular Transactions Table */}
          <div className="glass-panel" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2>Transactions Stream Cache</h2>
              
              <div style={{ position: 'relative', width: '300px' }}>
                <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  value={search} 
                  onChange={handleSearchChange}
                  className="form-input" 
                  placeholder="Search Transaction or Product..." 
                  style={{ paddingLeft: '2.2rem' }}
                />
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>TX ID</th>
                    <th>Date</th>
                    <th>Product ID</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Revenue</th>
                    <th>Unit Cost</th>
                    <th>Profit Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {recordsData.records.length > 0 ? (
                    recordsData.records.map((tx) => (
                      <tr key={tx.transaction_id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{tx.transaction_id}</td>
                        <td>{tx.date}</td>
                        <td style={{ fontFamily: 'monospace' }}>{tx.product_id}</td>
                        <td>{tx.quantity}</td>
                        <td>{formatCurrency(tx.price)}</td>
                        <td style={{ fontWeight: 600 }}>{formatCurrency(tx.revenue)}</td>
                        <td>{formatCurrency(tx.unit_cost)}</td>
                        <td style={{ fontWeight: 600, color: tx.profit >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                          {tx.profit >= 0 ? `+${formatCurrency(tx.profit)}` : `-${formatCurrency(Math.abs(tx.profit))}`}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        No transactions registered in current page.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {recordsData.total_pages > 1 && (
              <div className="pagination">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Showing transactions {(page - 1) * 12 + 1} - {Math.min(page * 12, recordsData.total_records)} of {recordsData.total_records.toLocaleString()}
                </span>
                
                <div className="pagination-buttons">
                  <button 
                    onClick={() => { setPage(page - 1); fetchRecords(page - 1, search); }} 
                    disabled={page === 1}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.5rem 0.85rem' }}
                  >
                    <ArrowLeft size={14} />
                    Prev
                  </button>
                  <button 
                    onClick={() => { setPage(page + 1); fetchRecords(page + 1, search); }} 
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
          <h2>Computing monthly sales records...</h2>
        </div>
      )}
    </div>
  );
}
