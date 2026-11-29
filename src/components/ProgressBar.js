import React from 'react';

function ProgressBar({ percentage }) {
  const safe = Math.max(0, Math.min(100, percentage || 0));
  return (
    <div style={{
      width: '100%',
      height: '10px',
      background: 'linear-gradient(180deg, rgba(224,224,224,0.2), rgba(224,224,224,0.08))',
      borderRadius: '999px',
      margin: '10px 0 24px 0',
      overflow: 'hidden',
      boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.06)'
    }}>
      <div 
        style={{ 
          width: `${safe}%`,
          height: '100%',
          background: 'linear-gradient(90deg, var(--status-low) 0%, var(--primary-text) 60%, var(--status-high) 100%)',
          borderRadius: '999px',
          transition: 'width 0.35s ease',
          boxShadow: '0 0 8px rgba(0,0,0,0.15)'
        }}
      />
    </div>
  );
}

export default ProgressBar;