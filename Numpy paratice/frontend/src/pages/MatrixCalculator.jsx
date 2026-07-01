import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Grid3X3, 
  HelpCircle, 
  RefreshCw,
  AlertTriangle
} from 'lucide-react';

export default function MatrixCalculator() {
  const [rowsA, setRowsA] = useState(3);
  const [colsA, setColsA] = useState(3);
  const [rowsB, setRowsB] = useState(3);
  const [colsB, setColsB] = useState(3);
  
  const [matrixA, setMatrixA] = useState([]);
  const [matrixB, setMatrixB] = useState([]);
  const [vectorB, setVectorB] = useState([]);
  
  const [operation, setOperation] = useState('add');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Initialize Matrix A
  useEffect(() => {
    const freshA = Array(rowsA).fill(0).map(() => Array(colsA).fill(0));
    setMatrixA(freshA);
    
    // Sync Vector b length with rows of A
    setVectorB(Array(rowsA).fill(0));
  }, [rowsA, colsA]);

  // Initialize Matrix B
  useEffect(() => {
    const freshB = Array(rowsB).fill(0).map(() => Array(colsB).fill(0));
    setMatrixB(freshB);
  }, [rowsB, colsB]);

  // Adjust Matrix B dimensions automatically depending on operation
  useEffect(() => {
    if (operation === 'multiply') {
      // colsA must equal rowsB for multiplication
      setRowsB(colsA);
    } else if (operation === 'add' || operation === 'subtract') {
      setRowsB(rowsA);
      setColsB(colsA);
    }
  }, [operation, rowsA, colsA]);

  const handleCellChange = (matrixName, r, c, val) => {
    const numVal = val === '' ? '' : parseFloat(val);
    if (matrixName === 'A') {
      const copy = [...matrixA.map(row => [...row])];
      copy[r][c] = numVal;
      setMatrixA(copy);
    } else {
      const copy = [...matrixB.map(row => [...row])];
      copy[r][c] = numVal;
      setMatrixB(copy);
    }
  };

  const handleVectorChange = (idx, val) => {
    const numVal = val === '' ? '' : parseFloat(val);
    const copy = [...vectorB];
    copy[idx] = numVal;
    setVectorB(copy);
  };

  const fillRandom = (matrixName) => {
    if (matrixName === 'A') {
      const copy = Array(rowsA).fill(0).map(() => 
        Array(colsA).fill(0).map(() => Math.floor(Math.random() * 19) - 9) // integers -9 to 9
      );
      setMatrixA(copy);
    } else if (matrixName === 'B') {
      const copy = Array(rowsB).fill(0).map(() => 
        Array(colsB).fill(0).map(() => Math.floor(Math.random() * 19) - 9)
      );
      setMatrixB(copy);
    } else if (matrixName === 'vector') {
      const copy = Array(rowsA).fill(0).map(() => Math.floor(Math.random() * 19) - 9);
      setVectorB(copy);
    }
  };

  const handleCalculate = () => {
    setLoading(true);
    setResult(null);
    
    // Replace any empty cells with 0
    const cleanA = matrixA.map(row => row.map(cell => cell === '' ? 0 : cell));
    const cleanB = matrixB.map(row => row.map(cell => cell === '' ? 0 : cell));
    const cleanV = vectorB.map(cell => cell === '' ? 0 : cell);
    
    const payload = {
      matrix_a: cleanA,
      operation: operation
    };
    
    if (['add', 'subtract', 'multiply'].includes(operation)) {
      payload.matrix_b = cleanB;
    }
    
    if (operation === 'solve') {
      payload.vector_b = cleanV;
    }
    
    fetch('/api/matrix/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(data => {
        setResult(data);
        setLoading(false);
      })
      .catch(err => {
        setResult({ success: false, error: 'Could not connect to backend matrix engine.' });
        setLoading(false);
      });
  };

  const isBinaryOp = ['add', 'subtract', 'multiply'].includes(operation);
  const isSolveOp = operation === 'solve';

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1>Matrix Linear Algebra Suite</h1>
        <p>Define matrix tensors and execute high-performance NumPy linalg subroutines directly on your browser.</p>
      </div>

      <div className="grid-cols-2" style={{ alignItems: 'start' }}>
        {/* Input Parameters panel */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h2>Matrix Calculator Workspace</h2>
          
          {/* Operation Selector */}
          <div className="form-group">
            <label className="form-label">Mathematical Operation</label>
            <select 
              value={operation} 
              onChange={(e) => { setOperation(e.target.value); setResult(null); }}
              className="form-select"
            >
              <optgroup label="Matrix Arithmetic (Requires Matrix B)">
                <option value="add">Addition (A + B)</option>
                <option value="subtract">Subtraction (A - B)</option>
                <option value="multiply">Multiplication (A × B)</option>
              </optgroup>
              <optgroup label="Tensors &amp; Linear Systems">
                <option value="transpose">Transpose (Aᵀ)</option>
                <option value="determinant">Determinant |A|</option>
                <option value="inverse">Inverse (A⁻¹)</option>
                <option value="eigen">Eigenvalues &amp; Eigenvectors</option>
                <option value="solve">Solve System of Equations (Ax = b)</option>
              </optgroup>
            </select>
          </div>

          {/* Dimension Controls */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Matrix A Rows ({rowsA})</label>
              <input 
                type="range" min="2" max="4" value={rowsA} 
                onChange={(e) => { setRowsA(parseInt(e.target.value)); setResult(null); }}
                style={{ width: '100%', accentColor: 'var(--accent-purple)' }}
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Matrix A Columns ({colsA})</label>
              <input 
                type="range" min="2" max="4" value={colsA} 
                onChange={(e) => { setColsA(parseInt(e.target.value)); setResult(null); }}
                style={{ width: '100%', accentColor: 'var(--accent-purple)' }}
              />
            </div>
          </div>

          {/* Matrix Grids Input */}
          <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap', margin: '1rem 0' }}>
            {/* Matrix A Input */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <strong style={{ fontSize: '0.9rem' }}>Matrix A ({rowsA}x{colsA})</strong>
                <button className="btn btn-secondary btn-sm" onClick={() => fillRandom('A')} style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>Random</button>
              </div>
              
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: `repeat(${colsA}, 50px)`, 
                gap: '5px', 
                background: 'rgba(0,0,0,0.1)', 
                padding: '10px', 
                borderRadius: '8px',
                border: '1px solid var(--glass-border)'
              }}>
                {matrixA.map((row, r) => 
                  row.map((cell, c) => (
                    <input 
                      key={`a-${r}-${c}`}
                      type="number" 
                      value={cell} 
                      onChange={(e) => handleCellChange('A', r, c, e.target.value)}
                      style={{ 
                        width: '50px', height: '35px', textAlign: 'center', 
                        background: 'rgba(16,18,29,0.9)', border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: '4px', color: '#fff', fontSize: '0.85rem'
                      }} 
                    />
                  ))
                )}
              </div>
            </div>

            {/* Matrix B Input (If needed) */}
            {isBinaryOp && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong style={{ fontSize: '0.9rem' }}>Matrix B ({rowsB}x{colsB})</strong>
                  <button className="btn btn-secondary btn-sm" onClick={() => fillRandom('B')} style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>Random</button>
                </div>
                
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: `repeat(${colsB}, 50px)`, 
                  gap: '5px', 
                  background: 'rgba(0,0,0,0.1)', 
                  padding: '10px', 
                  borderRadius: '8px',
                  border: '1px solid var(--glass-border)'
                }}>
                  {matrixB.map((row, r) => 
                    row.map((cell, c) => (
                      <input 
                        key={`b-${r}-${c}`}
                        type="number" 
                        value={cell} 
                        onChange={(e) => handleCellChange('B', r, c, e.target.value)}
                        style={{ 
                          width: '50px', height: '35px', textAlign: 'center', 
                          background: 'rgba(16,18,29,0.9)', border: '1px solid rgba(255,255,255,0.06)',
                          borderRadius: '4px', color: '#fff', fontSize: '0.85rem'
                        }} 
                      />
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Vector b Input (Solve Ax = b) */}
            {isSolveOp && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong style={{ fontSize: '0.9rem' }}>Vector b ({rowsA}x1)</strong>
                  <button className="btn btn-secondary btn-sm" onClick={() => fillRandom('vector')} style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>Random</button>
                </div>
                
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: `50px`, 
                  gap: '5px', 
                  background: 'rgba(0,0,0,0.1)', 
                  padding: '10px', 
                  borderRadius: '8px',
                  border: '1px solid var(--glass-border)'
                }}>
                  {vectorB.map((cell, idx) => (
                    <input 
                      key={`v-${idx}`}
                      type="number" 
                      value={cell} 
                      onChange={(e) => handleVectorChange(idx, e.target.value)}
                      style={{ 
                        width: '50px', height: '35px', textAlign: 'center', 
                        background: 'rgba(16,18,29,0.9)', border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: '4px', color: '#fff', fontSize: '0.85rem'
                      }} 
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <button 
            className="btn btn-primary justify-center" 
            onClick={handleCalculate}
            disabled={loading}
            style={{ width: '100%' }}
          >
            <Play size={16} />
            {loading ? 'Solving Tensors...' : 'Compute Operation'}
          </button>
        </div>

        {/* Results output panel */}
        <div className="glass-panel" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
          <h2>Solution Output</h2>
          
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.15)', borderRadius: 'var(--radius-md)', padding: '2rem', border: '1px solid var(--glass-border)', marginTop: '0.5rem' }}>
            {loading ? (
              <div style={{ textAlign: 'center' }}>
                <RefreshCw size={36} className="pulse" style={{ color: 'var(--accent-purple)', marginBottom: '1rem' }} />
                <h3>NumPy Executing...</h3>
              </div>
            ) : result ? (
              result.success ? (
                <div style={{ width: '100%' }}>
                  <div className="badge badge-green" style={{ marginBottom: '1rem' }}>SUCCESS</div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{result.details}</p>
                  
                  {/* Render Matrix / List outputs */}
                  {Array.isArray(result.result) && Array.isArray(result.result[0]) ? (
                    // 2D Matrix Output
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: `repeat(${result.result[0].length}, 70px)`, 
                        gap: '10px',
                        background: 'rgba(255,255,255,0.02)',
                        padding: '1.5rem',
                        borderRadius: 'var(--radius-md)',
                        borderLeft: '3px solid var(--accent-green)',
                        borderRight: '3px solid var(--accent-green)'
                      }}>
                        {result.result.map((row, r) => 
                          row.map((cell, c) => (
                            <span 
                              key={`res-${r}-${c}`}
                              style={{ 
                                display: 'inline-flex', justifyContent: 'center', alignItems: 'center',
                                height: '35px', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.95rem'
                              }}
                            >
                              {cell.toFixed(3)}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  ) : Array.isArray(result.result) ? (
                    // 1D Vector Output
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: '70px', 
                        gap: '10px',
                        background: 'rgba(255,255,255,0.02)',
                        padding: '1.5rem',
                        borderRadius: 'var(--radius-md)',
                        borderLeft: '3px solid var(--accent-cyan)',
                        borderRight: '3px solid var(--accent-cyan)'
                      }}>
                        {result.result.map((cell, idx) => (
                          <span 
                            key={`res-v-${idx}`}
                            style={{ 
                              display: 'inline-flex', justifyContent: 'center', alignItems: 'center',
                              height: '35px', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.95rem'
                            }}
                          >
                            {cell.toFixed(3)}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : typeof result.result === 'object' && result.result.eigenvalues ? (
                    // Eigenvalue / Eigenvector output
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div>
                        <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Eigenvalues (λ):</h4>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                          {result.result.eigenvalues.map((v, i) => (
                            <span key={i} className="badge badge-purple" style={{ fontFamily: 'monospace', fontSize: '0.9rem', padding: '0.5rem 0.75rem' }}>
                              λ = {v}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Eigenvectors (V):</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          {result.result.eigenvectors.map((vec, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>V{i+1}:</span>
                              <div style={{ display: 'flex', gap: '0.5rem', fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>
                                [ {vec.join(', ')} ]
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Scalar Output (Determinant)
                    <div style={{ textCenter: 'center' }}>
                      <span style={{ fontSize: '4rem', fontWeight: 800, color: 'var(--accent-green)', fontFamily: 'monospace' }}>
                        {result.result.toFixed(4)}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: 'center', maxWidth: '350px' }}>
                  <AlertTriangle size={48} style={{ color: 'var(--accent-red)', marginBottom: '1rem' }} />
                  <h3 style={{ color: '#fff', marginBottom: '0.5rem' }}>Mathematical Exception</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{result.error}</p>
                </div>
              )
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                <Grid3X3 size={40} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p>Configure matrices and hit compute to evaluate.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
