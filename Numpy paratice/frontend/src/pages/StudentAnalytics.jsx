import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { 
  UserPlus, 
  GraduationCap, 
  Search, 
  ArrowLeft, 
  ArrowRight,
  TrendingUp,
  Percent
} from 'lucide-react';
import MetricCard from '../components/MetricCard';

export default function StudentAnalytics() {
  const [summary, setSummary] = useState(null);
  const [recordsData, setRecordsData] = useState({ records: [], total_records: 0, total_pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({ name: '', math: 75, science: 75, english: 75 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch summary stats
  const fetchSummary = () => {
    fetch('/api/student/summary')
      .then(res => res.json())
      .then(data => setSummary(data))
      .catch(err => console.error("Error fetching student summary:", err));
  };

  // Fetch paginated records
  const fetchRecords = (pageNum = page, query = search) => {
    fetch(`/api/student/records?page=${pageNum}&limit=12&search=${encodeURIComponent(query)}`)
      .then(res => res.json())
      .then(data => setRecordsData(data))
      .catch(err => console.error("Error fetching student records:", err));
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

  const handleFormChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.type === 'number' ? parseInt(e.target.value) : e.target.value
    });
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!formData.name) return;
    setIsSubmitting(true);
    
    fetch('/api/student/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
      .then(res => res.json())
      .then(newStudent => {
        setSuccessMsg(`Student ${newStudent.name} (ID: ${newStudent.student_id}) added successfully!`);
        setFormData({ name: '', math: 75, science: 75, english: 75 });
        setIsSubmitting(false);
        fetchSummary();
        fetchRecords(1, search);
        setTimeout(() => setSuccessMsg(''), 5000);
      })
      .catch(() => setIsSubmitting(false));
  };

  // Prepare chart data
  const chartData = summary ? Object.keys(summary.grade_distribution).map(grade => ({
    grade,
    count: summary.grade_distribution[grade]
  })).sort((a,b) => a.grade.localeCompare(b.grade)) : [];

  const gradeColors = {
    A: 'var(--accent-cyan)',
    B: 'var(--accent-blue)',
    C: 'var(--accent-purple)',
    D: 'var(--accent-orange)',
    E: 'var(--accent-green)',
    F: 'var(--accent-red)'
  };

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1>Student Marks Analytics</h1>
        <p>Perform real-time grades categorization and rank calculation across 100,000 academic profiles.</p>
      </div>

      {summary ? (
        <>
          {/* Summary Cards */}
          <div className="grid-cols-4">
            <MetricCard 
              title="Class Average Score" 
              value={`${summary.summary.overall_average}%`} 
              subtext={`Std Dev: ${summary.summary.overall_std_dev}%`}
              icon={GraduationCap}
              colorClass="purple"
            />
            <MetricCard 
              title="Pass Rate (>=40%)" 
              value={`${summary.summary.pass_rate}%`} 
              subtext={`${summary.summary.fail_count.toLocaleString()} students failed`}
              icon={Percent}
              colorClass="green"
            />
            <MetricCard 
              title="Top Performance Bar" 
              value={`${summary.summary.overall_highest}%`} 
              subtext="Highest percentage record"
              icon={TrendingUp}
              colorClass="cyan"
            />
            <MetricCard 
              title="Academic Bottom" 
              value={`${summary.summary.overall_lowest}%`} 
              subtext="Lowest percentage record"
              icon={TrendingUp}
              colorClass="red"
            />
          </div>

          <div className="grid-cols-2" style={{ marginBottom: '2rem' }}>
            {/* Grade Distribution Chart */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <h2>Letter Grade Histogram</h2>
              <div style={{ width: '100%', height: '240px', marginTop: '1rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <XAxis dataKey="grade" stroke="var(--text-secondary)" fontSize={12} tickLine={false} />
                    <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                      labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={gradeColors[entry.grade] || 'var(--accent-purple)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Add Student Record Form */}
            <div className="glass-panel">
              <h2>Add Student Marks Record</h2>
              
              {successMsg && (
                <div style={{ padding: '0.75rem 1rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: 'var(--radius-md)', color: '#34d399', fontSize: '0.85rem', marginBottom: '1rem' }}>
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleAddStudent} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Full Name</label>
                  <input 
                    type="text" 
                    name="name" 
                    value={formData.name} 
                    onChange={handleFormChange}
                    className="form-input" 
                    placeholder="e.g. John Doe"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Math Marks (0-100)</label>
                  <input 
                    type="number" 
                    name="math" 
                    min="0" 
                    max="100" 
                    value={formData.math} 
                    onChange={handleFormChange}
                    className="form-input" 
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Science Marks (0-100)</label>
                  <input 
                    type="number" 
                    name="science" 
                    min="0" 
                    max="100" 
                    value={formData.science} 
                    onChange={handleFormChange}
                    className="form-input" 
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">English Marks (0-100)</label>
                  <input 
                    type="number" 
                    name="english" 
                    min="0" 
                    max="100" 
                    value={formData.english} 
                    onChange={handleFormChange}
                    className="form-input" 
                    required
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '1.25rem' }}>
                  <button 
                    type="submit" 
                    className="btn btn-primary w-full justify-center" 
                    style={{ width: '100%' }}
                    disabled={isSubmitting}
                  >
                    <UserPlus size={16} />
                    Add Student
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Student Records Grid Table */}
          <div className="glass-panel" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2>Student Academic Profiles Cache</h2>
              
              <div style={{ position: 'relative', width: '300px' }}>
                <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  value={search} 
                  onChange={handleSearchChange}
                  className="form-input" 
                  placeholder="Search by ID or name..." 
                  style={{ paddingLeft: '2.2rem' }}
                />
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Math</th>
                    <th>Science</th>
                    <th>English</th>
                    <th>Total</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {recordsData.records.length > 0 ? (
                    recordsData.records.map((student, idx) => (
                      <tr key={student.student_id}>
                        <td>
                          <span style={{ fontWeight: 600, color: student.rank <= 10 ? 'var(--accent-cyan)' : 'var(--text-secondary)' }}>
                            #{student.rank}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{student.student_id}</td>
                        <td>{student.name}</td>
                        <td>{student.math}</td>
                        <td>{student.science}</td>
                        <td>{student.english}</td>
                        <td style={{ fontWeight: 600 }}>{student.total}</td>
                        <td>{student.percentage}%</td>
                        <td>
                          <span className={`badge ${
                            student.grade === 'A' ? 'badge-cyan' :
                            student.grade === 'B' ? 'badge-purple' :
                            student.grade === 'C' ? 'badge-green' :
                            student.grade === 'D' ? 'badge-orange' : 'badge-red'
                          }`}>
                            Grade {student.grade}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        No matching student profiles found in cache.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {recordsData.total_pages > 1 && (
              <div className="pagination">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Showing records {(page - 1) * 12 + 1} - {Math.min(page * 12, recordsData.total_records)} of {recordsData.total_records.toLocaleString()}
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
          <h2>Loading student analytics...</h2>
        </div>
      )}
    </div>
  );
}
