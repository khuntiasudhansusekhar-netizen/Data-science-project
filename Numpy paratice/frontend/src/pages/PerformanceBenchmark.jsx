import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid
} from 'recharts';
import { 
  Cpu, 
  RefreshCw, 
  Zap, 
  Clock, 
  Scale
} from 'lucide-react';

export default function PerformanceBenchmark() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const runBenchmark = () => {
    setLoading(true);
    setData(null);
    
    fetch('/api/performance/benchmark')
      .then(res => res.json())
      .then(benchData => {
        setData(benchData);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error running benchmark:", err);
        setLoading(false);
      });
  };

  // Compile data for chart (combining python vs numpy)
  const chartData = data ? data.map(item => ({
    name: item.operation.replace(' Categorization', '').replace(' Analysis', '').replace(' Valuation (Mult)', ''),
    'Pure Python (ms)': item.python_time_ms,
    'NumPy Vectorized (ms)': item.numpy_time_ms,
    speedup: item.speedup_factor
  })) : [];

  const averageSpeedup = data ? 
    (data.reduce((sum, item) => sum + item.speedup_factor, 0) / data.length).toFixed(1) : 0;

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1>Performance Comparison Benchmarks</h1>
        <p>Benchmark execution speeds of pure Python iterative loops against vectorized NumPy array logic on 100,000 active records.</p>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', marginBottom: '2rem' }}>
        <Cpu size={48} style={{ color: 'var(--accent-purple)', marginBottom: '1rem' }} />
        <h2>Run Benchmark Simulator (100,000 Records)</h2>
        <p style={{ maxWidth: '600px', margin: '0.5rem auto 1.5rem auto' }}>
          This test performs 100k grade categorizations (ifs), 100k progressive tax calculations, and 100k inventory value multiplications in pure Python loops, then benchmarks the exact same operations compiled in vectorized C-arrays via NumPy.
        </p>
        
        <button 
          className="btn btn-primary" 
          onClick={runBenchmark} 
          disabled={loading}
          style={{ padding: '1rem 2rem', fontSize: '1rem' }}
        >
          <Zap size={18} className={loading ? 'pulse' : ''} />
          {loading ? 'Compiling Benchmark Loops...' : 'Run Performance Benchmark'}
        </button>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem 0' }}>
          <RefreshCw size={30} className="pulse" style={{ color: 'var(--accent-cyan)', marginBottom: '1rem' }} />
          <h3>Executing code segments on FastAPI...</h3>
          <p>Processing 300,000 operations across both engines.</p>
        </div>
      )}

      {data && (
        <>
          {/* Average speedup card */}
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '2.5rem', marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(157,78,221,0.08) 0%, rgba(0,245,212,0.08) 100%)', border: '1px solid rgba(157,78,221,0.2)' }}>
            <div style={{ padding: '1.5rem', borderRadius: '50%', background: 'rgba(0,245,212,0.1)', color: 'var(--accent-cyan)' }}>
              <Zap size={40} />
            </div>
            <div>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>AVERAGE SPEED CONVERGENCE</span>
              <h2 style={{ fontSize: '3rem', fontWeight: 800, margin: '0.2rem 0', color: 'var(--text-primary)' }}>
                {averageSpeedup}x Faster!
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                NumPy vectorized math executed in a fraction of a millisecond while Python iterative structures waited on interpreter loops and object overheads.
              </p>
            </div>
          </div>

          <div className="grid-cols-2">
            {/* Speedup cards details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h2>Benchmark Subsystem Breakdown</h2>
              
              {data.map((bench, idx) => (
                <div key={idx} className="glass-panel" style={{ padding: '1.25rem', borderLeft: '4px solid var(--accent-purple)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <h3 style={{ color: 'var(--text-primary)', fontSize: '1rem' }}>{bench.operation}</h3>
                    <span className="badge badge-cyan" style={{ fontSize: '0.8rem' }}>{bench.speedup_factor}x Speedup</span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '2rem', marginTop: '0.75rem', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={14} style={{ color: 'var(--accent-red)' }} />
                      <span>Python Loop: <strong>{bench.python_time_ms.toFixed(1)} ms</strong></span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Zap size={14} style={{ color: 'var(--accent-green)' }} />
                      <span>NumPy Vector: <strong>{bench.numpy_time_ms.toFixed(2)} ms</strong></span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Scale size={14} style={{ color: 'var(--text-muted)' }} />
                      <span>Size: <strong>100k Rows</strong></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recharts Bar Comparison Chart */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <h2>Execution Times (ms) - Lower is Better</h2>
              
              <div style={{ width: '100%', height: '280px', marginTop: '1.5rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.01)" />
                    <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                    <YAxis stroke="var(--text-secondary)" fontSize={10} tickLine={false} unit=" ms" />
                    <Tooltip 
                      contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                      labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                    />
                    <Legend verticalAlign="top" height={36} />
                    <Bar name="Pure Python (ms)" dataKey="Pure Python (ms)" fill="rgba(244, 63, 94, 0.45)" stroke="var(--accent-red)" radius={[4, 4, 0, 0]} />
                    <Bar name="NumPy Vectorized (ms)" dataKey="NumPy Vectorized (ms)" fill="rgba(16, 185, 129, 0.45)" stroke="var(--accent-green)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
