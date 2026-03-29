import React from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

export default function PWAUpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered')
    },
    onRegisterError(error) {
      console.error('SW registration error', error)
    },
  })

  const close = () => {
    setNeedRefresh(false)
  }

  if (!needRefresh) return null

  return (
    <div className="pwa-update-banner">
      <div className="pwa-message">
        <span>🆕 Nueva versión disponible</span>
      </div>
      <div className="pwa-actions">
        <button className="pwa-btn-update" onClick={() => updateServiceWorker(true)}>
          Actualizar
        </button>
        <button className="pwa-btn-close" onClick={close}>
          Ahora no
        </button>
      </div>

      <style>{`
        .pwa-update-banner {
          position: fixed;
          bottom: 20px;
          right: 20px;
          background: #667eea;
          color: white;
          padding: 15px 20px;
          border-radius: 12px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.3);
          z-index: 10000;
          display: flex;
          flex-direction: column;
          gap: 12px;
          animation: slideUp 0.3s ease-out;
          border: 1px solid rgba(255,255,255,0.2);
        }
        .pwa-message { font-weight: 600; font-size: 14px; }
        .pwa-actions { display: flex; gap: 8px; }
        .pwa-actions button {
          padding: 8px 14px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          font-size: 12px;
          transition: opacity 0.2s;
        }
        .pwa-btn-update { background: white; color: #667eea; }
        .pwa-btn-close { background: rgba(255, 255, 255, 0.2); color: white; }
        .pwa-actions button:hover { opacity: 0.9; }
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  )
}