import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import StudentAnalytics from './pages/StudentAnalytics';
import EmployeeAnalytics from './pages/EmployeeAnalytics';
import SalesAnalytics from './pages/SalesAnalytics';
import WeatherAnalytics from './pages/WeatherAnalytics';
import InventoryAnalytics from './pages/InventoryAnalytics';
import MatrixCalculator from './pages/MatrixCalculator';
import PerformanceBenchmark from './pages/PerformanceBenchmark';
import LogsReports from './pages/LogsReports';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'student':
        return <StudentAnalytics />;
      case 'employee':
        return <EmployeeAnalytics />;
      case 'sales':
        return <SalesAnalytics />;
      case 'weather':
        return <WeatherAnalytics />;
      case 'inventory':
        return <InventoryAnalytics />;
      case 'matrix':
        return <MatrixCalculator />;
      case 'benchmark':
        return <PerformanceBenchmark />;
      case 'logs':
        return <LogsReports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <Navbar activePage={activePage} setActivePage={setActivePage} />
      <main className="main-content">
        {renderActivePage()}
      </main>
    </div>
  );
}
