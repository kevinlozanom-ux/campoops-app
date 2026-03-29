import { useState, useEffect } from 'react'

export default function Topbar({ user }) {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const initials = user?.email?.[0]?.toUpperCase() || '?'
  const username = user?.email?.split('@')[0] || 'Usuario'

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
          <span className="label-mono">{username}</span>
          <div className="avatar-mini">{initials}</div>
        </div>
      </div>
    </header>
  )
}