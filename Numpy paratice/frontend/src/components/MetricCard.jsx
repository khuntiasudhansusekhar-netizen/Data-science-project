import React from 'react';

export default function MetricCard({ title, value, subtext, icon: Icon, colorClass = 'purple' }) {
  // Map color class to CSS variables
  const colorMap = {
    purple: 'var(--accent-purple)',
    cyan: 'var(--accent-cyan)',
    green: 'var(--accent-green)',
    red: 'var(--accent-red)',
    orange: 'var(--accent-orange)',
    blue: 'var(--accent-blue)'
  };
  
  const chosenColor = colorMap[colorClass] || 'var(--accent-purple)';

  return (
    <div className="glass-panel" style={{ position: 'relative' }}>
      <div 
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '100px',
          height: '100px',
          background: `radial-gradient(circle, ${chosenColor} 0%, transparent 70%)`,
          opacity: 0.12,
          pointerEvents: 'none'
        }} 
      />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {title}
        </span>
        <div style={{ 
          padding: '0.5rem', 
          borderRadius: 'var(--radius-md)', 
          background: 'rgba(255, 255, 255, 0.03)', 
          border: '1px solid rgba(255, 255, 255, 0.05)',
          color: chosenColor
        }}>
          {Icon && <Icon size={20} />}
        </div>
      </div>
      
      <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>
        {value}
      </h2>
      
      {subtext && (
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {subtext}
        </span>
      )}
    </div>
  );
}
