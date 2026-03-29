import React, { useState, useEffect } from 'react';

export default function Topbar({ user }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="topbar-fixed">
      <div className="topbar-left">
        <span className="logo-text">CAMPOOPS // SYSTEM</span>
      </div>
      
      <div className="topbar-right">
        <div className="system-status">
          <span className="pulse-dot"></span>
          <span className="label-mono">OPERATIVO ACTIVO</span>
        </div>
        
        <div className="clock-display label-mono">
          {time.toLocaleTimeString('es-CO', { hour12: false })}
        </div>
        
        <div className="user-profile">
          <span className="label-mono">{user?.email?.split('@')[0]}</span>
          <div className="avatar-mini">
            {user?.email?.[0].toUpperCase()}
          </div>
        </div>
      </div>

      <style jsx>{`
        .topbar-fixed {
          height: var(--topbar-height);
          width: calc(100% - var(--sidebar-width));
          margin-left: var(--sidebar-width);
          background: var(--surface);
          border-bottom: 1px solid var(--border-subtle);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 20px;
          position: fixed;
          top: 0;
          z-index: 100;
        }
        .logo-text {
          font-family: var(--font-mono);
          font-weight: 600;
          color: var(--accent-primary);
          letter-spacing: 2px;
          font-size: 14px;
        }
        /* Estilos adicionales en App.css */
      `}</style>
    </header>
  );
}