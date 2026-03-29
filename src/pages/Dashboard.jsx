import { useState } from 'react'
import Supervisores from '../components/Dashboard/Supervisores'
import Tareas from '../components/Dashboard/Tareas'
import PQR from '../components/Dashboard/PQR'
import AdminPanel from '../components/Dashboard/AdminPanel'
import { useAuth } from '../hooks/useAuth'
import { useNotifications } from '../hooks/useNotifications'
import '../styles/Dashboard.css'

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('supervisores')
  const { isAdmin } = useAuth()

  // Suscribir a notificaciones globales cruzadas entre pestañas
  useNotifications(activeTab)

  const tabs = [
    { id: 'supervisores', label: '👥 Supervisores', component: Supervisores },
    { id: 'tareas', label: '✅ Tareas', component: Tareas },
    { id: 'pqr', label: '📝 PQR', component: PQR },
    ...(isAdmin ? [{ id: 'admin', label: '🛡️ Admin', component: AdminPanel }] : [])
  ]

  const activeTabObj = tabs.find(t => t.id === activeTab)
  const ActiveComponent = activeTabObj?.component

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>📊 Dashboard Operativo</h1>
        <p>Gestión centralizada de supervisores, tareas y PQR</p>
      </div>

      <div className="dashboard-tabs">
        <div className="tabs-header">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="tab-content">
          {ActiveComponent && <ActiveComponent />}
        </div>
      </div>
    </div>
  )
}
