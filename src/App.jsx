import { useState } from 'react'
import Dashboard from './pages/Dashboard'
import Chat from './components/Chat'
import Mapa from './components/Mapa'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './hooks/useAuth'
import './App.css'

export default function App() {
  const [view, setView] = useState('dashboard')
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    const result = await logout()
    if (result.success) {
      console.log('Sesión cerrada')
    }
  }

  return (
    <ProtectedRoute>
      <div className="app">
        <nav className="main-nav">
          <div className="nav-container">
            <h1 className="nav-title">📱 Campoops</h1>
            <div className="nav-buttons">
              <button 
                className={`nav-btn ${view === 'dashboard' ? 'active' : ''}`} 
                onClick={() => setView('dashboard')}
              >
                📊 Dashboard
              </button>
              <button 
                className={`nav-btn ${view === 'mapa' ? 'active' : ''}`} 
                onClick={() => setView('mapa')}
              >
                🗺️ Mapa
              </button>
              <button 
                className={`nav-btn ${view === 'chat' ? 'active' : ''}`} 
                onClick={() => setView('chat')}
              >
                💬 Chat
              </button>
              <div className="nav-user-menu">
                <span className="nav-user-email">{user?.email}</span>
                <button 
                  className="nav-btn logout-btn"
                  onClick={handleLogout}
                  title="Cerrar sesión"
                >
                  🚪 Salir
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="app-content">
          {view === 'dashboard' && <Dashboard />}
          {view === 'mapa' && <Mapa />}
          {view === 'chat' && <Chat />}
        </main>
      </div>
    </ProtectedRoute>
  )
}
