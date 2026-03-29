import { useState, useEffect } from 'react'
import { supabase } from '../../supabaseClient'
import '../../styles/DashboardTabs.css'

export default function AdminPanel() {
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  const fetchProfiles = async () => {
    try {
      setLoading(true)
      setError(null)
      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setProfiles(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfiles()
  }, [])

  const toggleRole = async (profile) => {
    const newRole = profile.role === 'admin' ? 'supervisor' : 'admin'
    try {
      setUpdatingId(profile.id)
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', profile.id)

      if (updateError) throw updateError
      
      // Optimistic update: actualizamos el estado local inmediatamente
      setProfiles(prev => prev.map(p => 
        p.id === profile.id ? { ...p, role: newRole } : p
      ))
    } catch (err) {
      alert(`Error al actualizar el rol: ${err.message}`)
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading && profiles.length === 0) {
    return <div className="loading">⏳ Cargando usuarios y roles...</div>
  }

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>🛡️ Panel de Administración</h2>
        <button onClick={fetchProfiles} className="refresh-btn" style={{ padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}>
          🔄 Actualizar Lista
        </button>
      </div>

      {error && <div className="error">❌ {error}</div>}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Email</th>
              <th>Rol Actual</th>
              <th>Fecha Registro</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {profiles.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>No hay usuarios registrados</td>
              </tr>
            ) : (
              profiles.map((p) => (
                <tr key={p.id}>
                  <td className="title">{p.nombre}</td>
                  <td>{p.email}</td>
                  <td>
                    <span 
                      className="badge" 
                      style={{ 
                        backgroundColor: p.role === 'admin' ? '#764ba2' : '#667eea',
                        textTransform: 'uppercase'
                      }}
                    >
                      {p.role}
                    </span>
                  </td>
                  <td>{new Date(p.created_at).toLocaleDateString('es-CO')}</td>
                  <td>
                    <button 
                      onClick={() => toggleRole(p)}
                      disabled={updatingId === p.id}
                      className="action-btn"
                      style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        cursor: updatingId === p.id ? 'not-allowed' : 'pointer',
                        opacity: updatingId === p.id ? 0.6 : 1
                      }}
                    >
                      {updatingId === p.id ? 'Procesando...' : `Hacer ${p.role === 'admin' ? 'Supervisor' : 'Admin'}`}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}