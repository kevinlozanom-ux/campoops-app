import { useAuth } from '../hooks/useAuth'

const SidebarItem = ({ icon, active, onClick, label, danger }) => (
  <div
    className={`sidebar-item ${active ? 'active' : ''} ${danger ? 'danger' : ''}`}
    onClick={onClick}
    title={label}
  >
    {icon}
    {active && <div className="active-indicator" />}
  </div>
)

export default function Sidebar({ currentView, setView }) {
  const { logout } = useAuth()

  return (
    <aside className="sidebar-fixed">
      <div className="sidebar-top" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '15px 0', gap: '4px' }}>
        
        <div style={{ width: '32px', height: '32px', background: 'var(--accent-primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
          <svg viewBox="0 0 24 24" fill="none" width="18" height="18"><path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#0b0f1a" strokeWidth="2" strokeLinejoin="round"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="#0b0f1a" strokeWidth="2" strokeLinejoin="round"/></svg>
        </div>

        <SidebarItem
          label="Dashboard"
          active={currentView === 'dashboard'}
          onClick={() => setView('dashboard')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="18" height="18"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>}
        />
        <SidebarItem
          label="Mapa"
          active={currentView === 'mapa'}
          onClick={() => setView('mapa')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="18" height="18"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>}
        />
        <SidebarItem
          label="Chat"
          active={currentView === 'chat'}
          onClick={() => setView('chat')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="18" height="18"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>}
        />
      </div>

      <div className="sidebar-bottom" style={{ marginTop: 'auto', padding: '15px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <SidebarItem
          label="Cerrar Sesión"
          danger
          onClick={logout}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="18" height="18"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>}
        />
      </div>
    </aside>
  )
}