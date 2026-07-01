import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Box, 
  AlertTriangle, 
  ArrowLeft, 
  ArrowRight,
  Search,
  CheckCircle2
} from 'lucide-react';
import MetricCard from '../components/MetricCard';

export default function InventoryAnalytics() {
  const [summary, setSummary] = useState(null);
  const [recordsData, setRecordsData] = useState({ records: [], total_records: 0, total_pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [alertFilter, setAlertFilter] = useState('');

  const fetchSummary = () => {
    fetch('/api/inventory/summary')
      .then(res => res.json())
      .then(data => setSummary(data))
      .catch(err => console.error("Error fetching inventory summary:", err));
  };

  const fetchRecords = (pageNum = page, category = catFilter, alertType = alertFilter, query = search) => {
    fetch(`/api/inventory/records?page=${pageNum}&limit=12&category=${encodeURIComponent(category)}&alert_type=${encodeURIComponent(alertType)}&search=${encodeURIComponent(query)}`)
      .then(res => res.json())
      .then(data => setRecordsData(data))
      .catch(err => console.error("Error fetching inventory records:", err));
  };

  useEffect(() => {
    fetchSummary();
    fetchRecords(1, '', '', '');
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    setPage(1);
    fetchRecords(1, catFilter, alertFilter, val);
  };

  const handleCatFilterChange = (e) => {
    const val = e.target.value;
    setCatFilter(val);
    setPage(1);
    fetchRecords(1, val, alertFilter, search);
  };

  const handleAlertFilterChange = (e) => {
    const val = e.target.value;
    setAlertFilter(val);
    setPage(1);
    fetchRecords(1, catFilter, val, search);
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
      <div style={{ marginBottom: '2.5rem' }}>
        <h1>Inventory &amp; Asset Analysis</h1>
        <p>Valuate logistics, monitor low stock thresholds, and query category asset volumes across 100,000 product line items.</p>
      </div>

      {summary ? (
        <>
          {/* Inventory KPI row */}
          <div className="grid-cols-4">
            <MetricCard 
              title="Total Stock Valuation" 
              value={formatCurrency(summary.summary.total_valuation)} 
              subtext={`Avg Unit Price: ${formatCurrency(summary.summary.average_item_price)}`}
              icon={DollarSign}
              colorClass="orange"
            />
            <MetricCard 
              title="Total Inventory Units" 
              value={summary.summary.total_stock_units.toLocaleString()} 
              subtext={`Across ${summary.summary.total_unique_products.toLocaleString()} SKUs`}
              icon={Box}
              colorClass="purple"
            />
            <MetricCard 
              title="Low Stock Warnings" 
              value={summary.summary.low_stock_alerts_count.toLocaleString()} 
              subtext="Quantities drop below 30 units"
              icon={AlertTriangle}
              colorClass="red"
            />
            <MetricCard 
              title="High Asset Products" 
              value={summary.summary.high_value_items_count.toLocaleString()} 
              subtext="Valuations exceed $10,000"
              icon={CheckCircle2}
              colorClass="green"
            />
          </div>

          <div className="grid-cols-2" style={{ marginBottom: '2rem' }}>
            {/* Critical Low Stock Panel */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2>Critical Low Stock Alerts (Sample)</h2>
                <span className="badge badge-red">IMMEDIATE REORDER</span>
              </div>
              <div style={{ maxHeight: '250px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {summary.low_stock_sample.slice(0, 5).map(item => (
                  <div key={item.product_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'rgba(244, 63, 94, 0.03)', border: '1px solid rgba(244,63,94,0.1)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>{item.product_id}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>Category: {item.category}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: 'var(--accent-red)', fontWeight: 600 }}>Qty: {item.quantity} left</span>
                      <br />
                      <span style={{ color: 'var(--text-muted)' }}>Val: {formatCurrency(item.total_value)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* High Asset Value Panel */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2>High-Asset Items (Sample)</h2>
                <span className="badge badge-green">HIGH VALUATION</span>
              </div>
              <div style={{ maxHeight: '250px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {summary.high_value_sample.slice(0, 5).map(item => (
                  <div key={item.product_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16,185,129,0.1)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>{item.product_id}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>Price: {formatCurrency(item.price)} each</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>Val: {formatCurrency(item.total_value)}</span>
                      <br />
                      <span style={{ color: 'var(--text-muted)' }}>Qty: {item.quantity.toLocaleString()} units</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Category Share List */}
          <h2 style={{ marginBottom: '1rem' }}>Category Valuation Summaries</h2>
          <div className="grid-cols-4" style={{ marginBottom: '2rem' }}>
            {Object.keys(summary.categories).map(cat => {
              const data = summary.categories[cat];
              return (
                <div key={cat} className="glass-panel" style={{ padding: '1.25rem' }}>
                  <h3 style={{ color: 'var(--text-primary)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>{cat}</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Unique SKUs:</span>
                      <span style={{ fontWeight: 600 }}>{data.item_count.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Total Stock:</span>
                      <span style={{ fontWeight: 600 }}>{data.total_stock.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Total Asset Value:</span>
                      <span style={{ fontWeight: 600, color: 'var(--accent-orange)' }}>{formatCurrency(data.total_value)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Low Stock SKUs:</span>
                      <span style={{ fontWeight: 600, color: data.low_stock_alerts > 0 ? 'var(--accent-red)' : 'var(--text-muted)' }}>
                        {data.low_stock_alerts}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Paginated Stock Table */}
          <div className="glass-panel" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2>Warehouse Registry</h2>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <select 
                  value={catFilter} 
                  onChange={handleCatFilterChange}
                  className="form-select" 
                  style={{ width: '160px' }}
                >
                  <option value="">All Categories</option>
                  {Object.keys(summary.categories).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>

                <select 
                  value={alertFilter} 
                  onChange={handleAlertFilterChange}
                  className="form-select" 
                  style={{ width: '160px' }}
                >
                  <option value="">All Stock Levels</option>
                  <option value="low_stock">Low Stock Alerts</option>
                  <option value="high_value">High Asset Value</option>
                </select>

                <div style={{ position: 'relative', width: '220px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    value={search} 
                    onChange={handleSearchChange}
                    className="form-input" 
                    placeholder="Search SKU..." 
                    style={{ paddingLeft: '2.2rem' }}
                  />
                </div>
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>SKU Product ID</th>
                    <th>Category</th>
                    <th>Stock Quantity</th>
                    <th>Unit Price</th>
                    <th>Total Inventory Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recordsData.records.length > 0 ? (
                    recordsData.records.map((prod) => (
                      <tr key={prod.product_id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{prod.product_id}</td>
                        <td>{prod.category}</td>
                        <td style={{ fontWeight: 600, color: prod.is_low_stock ? 'var(--accent-red)' : 'var(--text-primary)' }}>
                          {prod.quantity.toLocaleString()} units
                        </td>
                        <td>{formatCurrency(prod.price)}</td>
                        <td style={{ fontWeight: 600 }}>{formatCurrency(prod.total_value)}</td>
                        <td>
                          {prod.is_low_stock ? (
                            <span className="badge badge-red">Low Stock</span>
                          ) : prod.total_value > 10000 ? (
                            <span className="badge badge-green">High Value</span>
                          ) : (
                            <span className="badge badge-cyan">Sufficient</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        No warehouse products match selected queries.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {recordsData.total_pages > 1 && (
              <div className="pagination">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Showing SKUs {(page - 1) * 12 + 1} - {Math.min(page * 12, recordsData.total_records)} of {recordsData.total_records.toLocaleString()}
                </span>
                
                <div className="pagination-buttons">
                  <button 
                    onClick={() => { setPage(page - 1); fetchRecords(page - 1, catFilter, alertFilter, search); }} 
                    disabled={page === 1}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.5rem 0.85rem' }}
                  >
                    <ArrowLeft size={14} />
                    Prev
                  </button>
                  <button 
                    onClick={() => { setPage(page + 1); fetchRecords(page + 1, catFilter, alertFilter, search); }} 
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
          <h2>Compiling inventory registers...</h2>
        </div>
      )}
    </div>
  );
}
