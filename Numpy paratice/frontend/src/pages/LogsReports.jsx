import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Terminal, 
  Search, 
  RefreshCw,
  FileText,
  Clock,
  ExternalLink
} from 'lucide-react';

export default function LogsReports() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchLogs = () => {
    setLoading(true);
    fetch('/api/logs')
      .then(res => res.json())
      .then(data => {
        setLogs(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleExport = (module, format) => {
    // Navigate browser to download endpoint
    const url = `/api/export/${module}?format=${format}`;
    window.open(url, '_blank');
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(search.toLowerCase());
    const matchesCat = catFilter === '' || log.category.toLowerCase() === catFilter.toLowerCase();
    return matchesSearch && matchesCat;
  });

  const exportCards = [
    { id: 'students', name: 'Student Marks Directory', rows: 100000, desc: 'Includes academic scores, grade calculations, and student rank integers.' },
    { id: 'employees', name: 'Employee Salary Payroll', rows: 100000, desc: 'Includes base salaries, department segments, rating-based bonuses, and progressive taxes.' },
    { id: 'sales', name: 'Sales Transactions Log', rows: 100000, desc: 'Includes raw transaction IDs, timestamps, product quantities, COGS, and profit records.' },
    { id: 'inventory', name: 'Inventory Warehouse Registry', rows: 100000, desc: 'Includes SKU records, stock quantities, pricing structures, and reorder warnings.' },
    { id: 'weather', name: 'Weather Telemetry Log', rows: 100000, desc: 'Includes climate readings (temperature, humidity, rainfall) mapped over 10 cities.' },
  ];

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1>Data Export &amp; Audit Logs</h1>
        <p>Export in-memory NumPy analytical tables directly into CSV/Excel sheets or monitor backend transaction execution latencies.</p>
      </div>

      {/* Export Segment */}
      <h2 style={{ marginBottom: '1.25rem' }}>Analytical Dataset Exporters</h2>
      <div className="grid-cols-2" style={{ gap: '1.5rem', marginBottom: '2.5rem' }}>
        {exportCards.map(card => (
          <div key={card.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', marginBottom: '0.2rem' }}>{card.name}</h3>
                <span className="badge badge-purple" style={{ fontFamily: 'monospace' }}>{card.rows.toLocaleString()} ROWS Cached</span>
              </div>
              <div style={{ padding: '0.5rem', borderRadius: '50%', background: 'rgba(255,255,255,0.02)', color: 'var(--accent-purple)' }}>
                <FileText size={20} />
              </div>
            </div>
            
            <p style={{ fontSize: '0.85rem', flex: 1 }}>{card.desc}</p>
            
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button 
                onClick={() => handleExport(card.id, 'csv')}
                className="btn btn-secondary w-full justify-center" 
                style={{ flex: 1, padding: '0.6rem 0' }}
              >
                <Download size={14} />
                Download CSV
              </button>
              <button 
                onClick={() => handleExport(card.id, 'excel')}
                className="btn btn-primary w-full justify-center" 
                style={{ flex: 1, padding: '0.6rem 0' }}
              >
                <Download size={14} />
                Download Excel
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Audit Log Stream */}
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Terminal size={22} style={{ color: 'var(--accent-cyan)' }} />
            <h2>System Audit Terminal Log</h2>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <select 
              value={catFilter} 
              onChange={(e) => setCatFilter(e.target.value)}
              className="form-select" 
              style={{ width: '160px' }}
            >
              <option value="">All Logs</option>
              <option value="system">System Logs</option>
              <option value="students">Student Logs</option>
              <option value="employees">Employee Logs</option>
              <option value="sales">Sales Logs</option>
              <option value="inventory">Inventory Logs</option>
              <option value="weather">Weather Logs</option>
              <option value="matrix">Matrix Logs</option>
              <option value="benchmark">Benchmark Logs</option>
              <option value="export">Export Logs</option>
            </select>

            <div style={{ position: 'relative', width: '220px' }}>
              <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                value={search} 
                onChange={(e) => setSearch(e.target.value)}
                className="form-input" 
                placeholder="Search audit message..." 
                style={{ paddingLeft: '2.2rem' }}
              />
            </div>

            <button className="btn btn-secondary" onClick={fetchLogs} disabled={loading}>
              <RefreshCw size={16} className={loading ? 'pulse' : ''} />
            </button>
          </div>
        </div>

        <div style={{ 
          background: '#07080e', 
          border: '1px solid rgba(255,255,255,0.05)', 
          borderRadius: 'var(--radius-md)', 
          padding: '1.5rem',
          fontFamily: 'monospace',
          maxHeight: '400px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          {filteredLogs.length > 0 ? (
            filteredLogs.map((log, idx) => (
              <div 
                key={idx} 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'flex-start',
                  paddingBottom: '0.4rem',
                  borderBottom: '1px solid rgba(255,255,255,0.02)',
                  fontSize: '0.85rem'
                }}
              >
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>[{log.timestamp}] </span>
                  <span style={{ 
                    color: log.category === 'System' ? 'var(--accent-green)' :
                           log.category === 'Benchmark' ? 'var(--accent-red)' :
                           log.category === 'Matrix' ? 'var(--accent-cyan)' : 'var(--accent-purple)',
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}>
                    {log.category}:
                  </span>
                  <span style={{ color: '#d1d5db', marginLeft: '0.5rem' }}>{log.message}</span>
                </div>
                {log.elapsed_ms > 0 && (
                  <span style={{ color: 'var(--accent-cyan)', paddingLeft: '1rem' }}>
                    +{log.elapsed_ms.toFixed(1)}ms
                  </span>
                )}
              </div>
            ))
          ) : (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
              No audit log entries matched current criteria.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
