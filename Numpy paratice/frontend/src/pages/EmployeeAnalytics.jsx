import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import { 
  DollarSign, 
  Percent, 
  Briefcase, 
  Search, 
  ArrowLeft, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import MetricCard from '../components/MetricCard';

export default function EmployeeAnalytics() {
  const [summary, setSummary] = useState(null);
  const [recordsData, setRecordsData] = useState({ records: [], total_records: 0, total_pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [incForm, setIncForm] = useState({ department: '', rating_threshold: 4, percentage: 5.0 });
  const [updating, setUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchSummary = () => {
    fetch('/api/employee/summary')
      .then(res => res.json())
      .then(data => setSummary(data))
      .catch(err => console.error("Error fetching employee summary:", err));
  };

  const fetchRecords = (pageNum = page, dept = deptFilter, query = search) => {
    fetch(`/api/employee/records?page=${pageNum}&limit=12&department=${encodeURIComponent(dept)}&search=${encodeURIComponent(query)}`)
      .then(res => res.json())
      .then(data => setRecordsData(data))
      .catch(err => console.error("Error fetching employee records:", err));
  };

  useEffect(() => {
    fetchSummary();
    fetchRecords(1, '', '');
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    setPage(1);
    fetchRecords(1, deptFilter, val);
  };

  const handleDeptFilterChange = (e) => {
    const val = e.target.value;
    setDeptFilter(val);
    setPage(1);
    fetchRecords(1, val, search);
  };

  const handleIncFormChange = (e) => {
    setIncForm({
      ...incForm,
      [e.target.name]: e.target.type === 'number' ? parseFloat(e.target.value) : e.target.value
    });
  };

  const handleApplyIncrement = (e) => {
    e.preventDefault();
    setUpdating(true);
    
    fetch('/api/employee/increment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        department: incForm.department || null,
        rating_threshold: parseInt(incForm.rating_threshold),
        percentage: parseFloat(incForm.percentage)
      })
    })
      .then(res => res.json())
      .then(resData => {
        setSuccessMsg(`Increment applied! Updated ${resData.updated_records.toLocaleString()} employee salaries by ${resData.percentage}%.`);
        setUpdating(false);
        fetchSummary();
        fetchRecords(1, deptFilter, search);
        setTimeout(() => setSuccessMsg(''), 6000);
      })
      .catch(() => setUpdating(false));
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

  // Convert distribution for chart
  const chartData = summary ? summary.salary_distribution.map(item => ({
    bracket: `${Math.round(item.bin_start / 1000)}k - ${Math.round(item.bin_end / 1000)}k`,
    employees: item.count
  })) : [];

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1>Employee Salary Analytics</h1>
        <p>Analyze payroll models, progressive tax withholding brackets, and selectively distribute performance increments.</p>
      </div>

      {summary ? (
        <>
          {/* Metrics Row */}
          <div className="grid-cols-4">
            <MetricCard 
              title="Average Staff Salary" 
              value={formatCurrency(summary.summary.average_salary)} 
              subtext={`Median: ${formatCurrency(summary.summary.median_salary)}`}
              icon={DollarSign}
              colorClass="purple"
            />
            <MetricCard 
              title="Total Payroll Cost" 
              value={formatCurrencyCompact(summary.summary.total_salary_expense)} 
              subtext={`Total Bonus: ${formatCurrencyCompact(summary.summary.total_bonus_paid)}`}
              icon={TrendingUp}
              colorClass="cyan"
            />
            <MetricCard 
              title="Taxes Withheld" 
              value={formatCurrencyCompact(summary.summary.total_taxes_withheld)} 
              subtext="Aggregated progressive brackets"
              icon={Percent}
              colorClass="orange"
            />
            <MetricCard 
              title="Executive Highest" 
              value={formatCurrency(summary.summary.max_salary)} 
              subtext={`Entry Level: ${formatCurrency(summary.summary.min_salary)}`}
              icon={Briefcase}
              colorClass="green"
            />
          </div>

          <div className="grid-cols-2" style={{ marginBottom: '2.0rem' }}>
            {/* Salary Distribution Histogram */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <h2>Salary Bracket Distribution</h2>
              <div style={{ width: '100%', height: '240px', marginTop: '1rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <XAxis dataKey="bracket" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                    <YAxis stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                      labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                    />
                    <Bar dataKey="employees" fill="var(--accent-purple)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Increment Applicator Simulator */}
            <div className="glass-panel">
              <h2>Selectively Apply Salary Increment</h2>
              
              {successMsg && (
                <div style={{ padding: '0.75rem 1rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: 'var(--radius-md)', color: '#34d399', fontSize: '0.85rem', marginBottom: '1rem' }}>
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleApplyIncrement} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Department Scope</label>
                    <select 
                      name="department" 
                      value={incForm.department} 
                      onChange={handleIncFormChange}
                      className="form-select"
                    >
                      <option value="">All Departments</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Sales">Sales</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Finance">Finance</option>
                      <option value="Human Resources">Human Resources</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Rating Threshold (Rating &gt;=)</label>
                    <select 
                      name="rating_threshold" 
                      value={incForm.rating_threshold} 
                      onChange={handleIncFormChange}
                      className="form-select"
                    >
                      <option value="5">5 Stars (Excellent Only)</option>
                      <option value="4">4 Stars &amp; Above</option>
                      <option value="3">3 Stars &amp; Above (Avg +)</option>
                      <option value="2">2 Stars &amp; Above</option>
                      <option value="1">1 Star &amp; Above (All)</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Increment Amount (%)</label>
                    <input 
                      type="number" 
                      name="percentage" 
                      step="0.1" 
                      min="0.1" 
                      max="50" 
                      value={incForm.percentage} 
                      onChange={handleIncFormChange}
                      className="form-input" 
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '1.25rem' }}>
                    <button 
                      type="submit" 
                      className="btn btn-primary w-full justify-center" 
                      style={{ width: '100%' }}
                      disabled={updating}
                    >
                      Apply Raise
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Department Breakdown Cards */}
          <h2 style={{ marginBottom: '1rem' }}>Departmental Payroll Summary</h2>
          <div className="grid-cols-4" style={{ marginBottom: '2rem' }}>
            {Object.keys(summary.departments).map(dept => {
              const data = summary.departments[dept];
              return (
                <div key={dept} className="glass-panel" style={{ padding: '1.25rem' }}>
                  <h3 style={{ color: 'var(--text-primary)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>{dept}</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Staff Count:</span>
                      <span style={{ fontWeight: 600 }}>{data.count.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Average Base:</span>
                      <span style={{ fontWeight: 600 }}>{formatCurrency(data.average_salary)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Avg Net Pay:</span>
                      <span style={{ fontWeight: 600, color: 'var(--accent-green)' }}>{formatCurrency(data.average_net_takehome)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Avg Rating:</span>
                      <span style={{ fontWeight: 600, color: 'var(--accent-orange)' }}>★ {data.average_rating.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Employee Records Grid */}
          <div className="glass-panel" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2>Staff Database Directory</h2>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <select 
                  value={deptFilter} 
                  onChange={handleDeptFilterChange}
                  className="form-select" 
                  style={{ width: '180px' }}
                >
                  <option value="">All Departments</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Sales">Sales</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Finance">Finance</option>
                  <option value="Human Resources">Human Resources</option>
                </select>

                <div style={{ position: 'relative', width: '250px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    value={search} 
                    onChange={handleSearchChange}
                    className="form-input" 
                    placeholder="Search name or ID..." 
                    style={{ paddingLeft: '2.2rem' }}
                  />
                </div>
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Rating</th>
                    <th>Base Salary</th>
                    <th>Bonus</th>
                    <th>Tax Withheld</th>
                    <th>Net Take-Home</th>
                  </tr>
                </thead>
                <tbody>
                  {recordsData.records.length > 0 ? (
                    recordsData.records.map((emp) => (
                      <tr key={emp.employee_id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{emp.employee_id}</td>
                        <td>{emp.name}</td>
                        <td>{emp.department}</td>
                        <td>
                          <span style={{ color: 'var(--accent-orange)', fontWeight: 600 }}>
                            {'★'.repeat(emp.performance_rating)}
                            <span style={{ color: 'rgba(255,255,255,0.15)' }}>{'★'.repeat(5 - emp.performance_rating)}</span>
                          </span>
                        </td>
                        <td>{formatCurrency(emp.salary)}</td>
                        <td style={{ color: emp.bonus > 0 ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
                          {emp.bonus > 0 ? `+${formatCurrency(emp.bonus)}` : '$0'}
                        </td>
                        <td style={{ color: 'var(--accent-red)' }}>-{formatCurrency(emp.tax)}</td>
                        <td style={{ fontWeight: 600, color: 'var(--accent-green)' }}>{formatCurrency(emp.net_salary)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        No staff records match filter options.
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
                    onClick={() => { setPage(page - 1); fetchRecords(page - 1, deptFilter, search); }} 
                    disabled={page === 1}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.5rem 0.85rem' }}
                  >
                    <ArrowLeft size={14} />
                    Prev
                  </button>
                  <button 
                    onClick={() => { setPage(page + 1); fetchRecords(page + 1, deptFilter, search); }} 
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
          <h2>Analyzing employee statistics...</h2>
        </div>
      )}
    </div>
  );
}
