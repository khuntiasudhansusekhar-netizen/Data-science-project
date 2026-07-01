import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  GraduationCap, 
  Briefcase, 
  TrendingUp, 
  CloudSun, 
  Box, 
  Grid3X3, 
  Cpu, 
  Terminal 
} from 'lucide-react';

export default function Navbar({ activePage, setActivePage }) {
  const [apiStatus, setApiStatus] = useState('Offline');

  useEffect(() => {
    // Poll API status every 10 seconds
    const checkStatus = () => {
      fetch('/api/status')
        .then(res => res.json())
        .then(data => {
          if (data.status === 'Online') {
            setApiStatus('Connected');
          } else {
            setApiStatus('Offline');
          }
        })
        .catch(() => setApiStatus('Offline'));
    };

    checkStatus();
    const interval = setInterval(checkStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'student', name: 'Student Analytics', icon: GraduationCap },
    { id: 'employee', name: 'Employee Analytics', icon: Briefcase },
    { id: 'sales', name: 'Sales Analytics', icon: TrendingUp },
    { id: 'weather', name: 'Weather Analytics', icon: CloudSun },
    { id: 'inventory', name: 'Inventory Analytics', icon: Box },
    { id: 'matrix', name: 'Matrix Calculator', icon: Grid3X3 },
    { id: 'benchmark', name: 'Performance Benchmark', icon: Cpu },
    { id: 'logs', name: 'Logs & Export', icon: Terminal },
  ];

  return (
    <nav className="side-nav">
      <div className="logo-area">
        <div className="logo-icon">
          <TrendingUp size={18} className="text-white" />
        </div>
        <span className="logo-text">NP-Analytics</span>
      </div>

      <ul className="nav-links">
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <button
                onClick={() => setActivePage(item.id)}
                className={`nav-link w-full text-left border-0 bg-transparent flex items-center ${activePage === item.id ? 'active' : ''}`}
                style={{ width: '100%', border: 0, textAlign: 'left' }}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="nav-footer">
        <div className="status-indicator">
          <div className={`status-dot ${apiStatus === 'Connected' ? 'bg-emerald-500' : 'bg-red-500'}`} 
               style={{ 
                 background: apiStatus === 'Connected' ? 'var(--accent-green)' : 'var(--accent-red)',
                 boxShadow: apiStatus === 'Connected' ? '0 0 8px var(--accent-green)' : '0 0 8px var(--accent-red)'
               }}
          />
          <span>API: {apiStatus}</span>
        </div>
      </div>
    </nav>
  );
}
