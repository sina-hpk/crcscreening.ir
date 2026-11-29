import React, { useState, useEffect } from 'react';

const LoadingScreen = ({ onComplete, duration = 2000 }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 200); // Small delay before showing result
          return 100;
        }
        return prev + 2;
      });
    }, duration / 50); // 50 steps to reach 100%

    return () => clearInterval(interval);
  }, [onComplete, duration]);

  return (
    <div className="container">
      <div className="fade-in">
        <div className="card" style={{ 
          maxWidth: 'min(500px, 95%)', 
          margin: 'min(14vh, 100px) auto', 
          padding: 'clamp(20px, 5.5vw, 40px)',
          textAlign: 'center'
        }}>
          <div style={{ 
            fontSize: 'clamp(36px, 10vw, 48px)', 
            marginBottom: 'clamp(16px, 5vw, 30px)',
            animation: 'pulse 1.5s infinite'
          }}>
            🧠
          </div>
          
          <h2 style={{
            color: 'var(--primary-text)',
            marginBottom: 'clamp(12px, 4.2vw, 20px)',
            fontSize: 'clamp(18px, 5.2vw, 24px)'
          }}>
            در حال پردازش...
          </h2>
          
          <p style={{
            color: 'var(--muted-text)',
            marginBottom: 'clamp(16px, 5vw, 30px)',
            fontSize: 'clamp(14px, 4.6vw, 16px)'
          }}>
            فکر کردن براساس گایدلاین‌ها
          </p>
          
          <div style={{
            width: '100%',
            height: 'clamp(10px, 2.8vw, 12px)',
            backgroundColor: 'var(--accent-bg)',
            borderRadius: 'clamp(6px, 2vw, 8px)',
            overflow: 'hidden',
            marginBottom: 'clamp(12px, 4.2vw, 20px)'
          }}>
            <div style={{
              width: `${progress}%`,
              height: '100%',
              backgroundColor: 'var(--primary-color)',
              borderRadius: 'inherit',
              transition: 'width 0.1s ease-out'
            }} />
          </div>
          
          <div style={{
            color: 'var(--muted-text)',
            fontSize: 'clamp(12px, 3.8vw, 14px)'
          }}>
            {progress}%
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default LoadingScreen;