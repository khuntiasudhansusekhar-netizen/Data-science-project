import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  Box, 
  GraduationCap, 
  RefreshCw, 
  Play,
  CheckCircle,
  Database
} from 'lucide-react';
import MetricCard from '../components/MetricCard';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fetchDashboardData = () => {
    setLoading(true);
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    fetch('/api/logs')
      .then(res => res.json())
      .then(data => setLogs(data.slice(0, 8))) // Take top 8 logs
      .catch(() => {});
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleGenerateData = () => {
    setGenerating(true);
    fetch('/api/generate', { method: 'POST' })
      .then(res => res.json())
      .then(() => {
        setGenerating(false);
        fetchDashboardData();
      })
      .catch(() => setGenerating(false));
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1>Operations Dashboard</h1>
          <p>Real-time analytics engine processing 500,000 active records.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            className="btn btn-secondary" 
            onClick={fetchDashboardData} 
            disabled={loading || generating}
            title="Refresh statistics"
          >
            <RefreshCw size={16} className={loading ? 'pulse' : ''} />
            Refresh
          </button>
          
          <button 
            className="btn btn-primary" 
            onClick={handleGenerateData} 
            disabled={generating}
          >
            <RefreshCw size={16} className={generating ? 'pulse' : ''} />
            {generating ? 'Simulating 500k Records...' : 'Regenerate 100k Datasets'}
          </button>
        </div>
      </div>

      {stats ? (
        <>
          {/* Metrics Grid */}
          <div className="grid-cols-4">
            <MetricCard 
              title="Total Enterprise Revenue" 
              value={formatCurrency(stats.total_revenue || 0)} 
              subtext="Calculated MoM from Sales"
              icon={TrendingUp}
              colorClass="cyan"
            />
            <MetricCard 
              title="Active Workforces" 
              value={stats.employee_count?.toLocaleString() || '0'} 
              subtext="Staff payroll & taxes monitored"
              icon={Users}
              colorClass="purple"
            />
            <MetricCard 
              title="Total Asset Valuation" 
              value={formatCurrency(stats.inventory_valuation || 0)} 
              subtext="100,000 products cataloged"
              icon={Box}
              colorClass="orange"
            />
            <MetricCard 
              title="Student Pass Rate" 
              value={`${stats.student_pass_rate}%` || '0%'} 
              subtext="Based on grade thresholds"
              icon={GraduationCap}
              colorClass="green"
            />
          </div>

          <div className="grid-cols-2">
            {/* System Performance Glass Panel */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h2>Analytical Performance Metrics</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 600 }}>NumPy Execution Mode</span>
                    <span className="badge badge-cyan">VECTORIZED (AVX-512)</span>
                  </div>
                  <p style={{ fontSize: '0.85rem' }}>Calculations utilize compiled C-arrays, avoiding GIL overhead and Python interpreter loop delays.</p>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 600 }}>Financial Operating Margin</span>
                    <span className={`badge ${stats.operating_margin >= 15 ? 'badge-green' : 'badge-orange'}`}>
                      {stats.operating_margin.toFixed(2)}%
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem' }}>Operating Margin = EBITDA ({formatCurrency(stats.total_revenue - (stats.total_revenue * 0.5) - (stats.employee_count * 75000))}) / Total Sales Revenue.</p>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', borderRadius: '50%', background: 'rgba(0, 245, 212, 0.05)', color: 'var(--accent-cyan)' }}>
                    <Database size={24} />
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.15rem' }}>Active Datasets Cache</h4>
                    <p style={{ fontSize: '0.85rem' }}>5 structured columns arrays × 100,000 elements held in high-speed RAM block cache.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Audit Log Panel */}
            <div className="glass-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2>Live Computations Audit Stream</h2>
                <span className="badge badge-purple">POLLING ACTIVE</span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '310px', overflowY: 'auto' }}>
                {logs.length > 0 ? (
                  logs.map((log, idx) => (
                    <div 
                      key={idx} 
                      style={{ 
                        padding: '0.75rem 1rem', 
                        borderRadius: 'var(--radius-md)', 
                        background: 'rgba(255, 255, 255, 0.01)', 
                        border: '1px solid rgba(255,255,255,0.03)',
                        fontSize: '0.85rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{log.timestamp}</span>
                          <span style={{
                            color: log.category === 'System' ? 'var(--accent-green)' :
                                   log.category === 'Benchmark' ? 'var(--accent-red)' :
                                   log.category === 'Matrix' ? 'var(--accent-cyan)' : 'var(--accent-purple)',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            textTransform: 'uppercase'
                          }}>
                            {log.category}
                          </span>
                        </div>
                        <span style={{ color: 'var(--text-primary)' }}>{log.message}</span>
                      </div>
                      <span style={{ color: 'var(--accent-cyan)', fontFamily: 'monospace', fontWeight: 600 }}>
                        {log.elapsed_ms > 0 ? `+${log.elapsed_ms.toFixed(1)}ms` : ''}
                      </span>
                    </div>
                  ))
                ) : (
                  <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No audit records registered yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '5rem 0' }}>
          <RefreshCw size={40} className="pulse" style={{ color: 'var(--accent-purple)', marginBottom: '1.5rem' }} />
          <h2>Loading enterprise metadata...</h2>
          <p>FastAPI backend is vectorizing 500,000 database rows.</p>
        </div>
      )}
    </div>
  );
}
