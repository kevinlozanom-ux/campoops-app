import React from 'react';

export default function StatCard({ label, value, progress, color }) {
  return (
    <div className="stat-card">
      <div className="stat-label label-mono">{label}</div>
      <div className="stat-value">{value}</div>
      {progress !== undefined && (
        <div className="stat-progress-bg">
          <div 
            className="stat-progress-fill" 
            style={{ 
              width: `${progress}%`,
              backgroundColor: color || 'var(--accent-secondary)'
            }}
          />
        </div>
      )}
    </div>
  );
}