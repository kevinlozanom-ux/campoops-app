import { useState, useEffect } from 'react'
import Dashboard from './pages/Dashboard'
import Chat from './components/Chat'
import Mapa from './components/Mapa'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './hooks/useAuth'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import OfflineBanner from './components/Dashboard/OfflineBanner'
import PWAUpdatePrompt from './components/Dashboard/PWAUpdatePrompt'
import toast, { Toaster, useToasterStore } from 'react-hot-toast'
import './variables.css'
import './App.css'

export default function App() {
  const [view, setView] = useState('dashboard')
  const { user } = useAuth()

  // Limitar a 3 toasts visibles
  const { toasts } = useToasterStore()
  useEffect(() => {
    toasts
      .filter((t) => t.visible)
      .filter((_, i) => i >= 3)
      .forEach((t) => toast.dismiss(t.id))
  }, [toasts])

  return (
    <ProtectedRoute>
      <div className="app-layout">
        <Sidebar currentView={view} setView={setView} />
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <Topbar user={user} />
          <OfflineBanner />
          <PWAUpdatePrompt />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#111827',
                color: '#e8edf5',
                border: '1px solid #1e2d45',
                borderRadius: '8px',
                fontSize: '14px'
              }
            }}
          />
          <main className="main-content">
            {view === 'dashboard' && <Dashboard />}
            {view === 'mapa' && <Mapa />}
            {view === 'chat' && <Chat />}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
