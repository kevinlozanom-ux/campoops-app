import { useState, useEffect } from 'react'
import { useOnlineStatus } from '../../../hooks/useOnlineStatus'

export default function OfflineBanner() {
  const { isOnline } = useOnlineStatus()
  const [showRestored, setShowRestored] = useState(false)
  const [wasOffline, setWasOffline] = useState(false)

  useEffect(() => {
    if (!isOnline) {
      setWasOffline(true)
      setShowRestored(false)
    } else if (isOnline && wasOffline) {
      setShowRestored(true)
      setWasOffline(false)
      const timer = setTimeout(() => setShowRestored(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [isOnline, wasOffline])

  if (isOnline && !showRestored) return null

  const styles = {
    banner: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      padding: '10px',
      textAlign: 'center',
      color: 'white',
      fontSize: '14px',
      fontWeight: 'bold',
      zIndex: 9999,
      transition: 'all 0.4s ease-in-out',
      backgroundColor: isOnline ? '#2ecc71' : '#e74c3c',
      transform: 'translateY(0)',
      boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
    }
  }

  return (
    <div style={styles.banner}>
      {isOnline ? (
        <span>✅ Conexión restaurada — Actualizando datos</span>
      ) : (
        <span>⚠️ Sin conexión — Mostrando datos en caché</span>
      )}
    </div>
  )
}