import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import '../../styles/DashboardTabs.css'

export default function Supervisores() {
  const { user, isAdmin } = useAuth()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('todos')

  const fetchData = useCallback(async () => {
    if (!user?.id) return

    try {
      setLoading(true)
      let query = supabase
        .from('supervisors')
        .select('*')

      if (!isAdmin) query = query.eq('user_id', user.id)

      if (filter !== 'todos') {
        query = query.eq('status', filter)
      }

      const { data: result, error } = await query
      if (error) throw error

      setData(result || [])
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [filter, user?.id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    if (!user?.id) return

    const channel = supabase
      .channel(`sup_${user.id}`)
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'supervisors',
          filter: isAdmin ? undefined : `user_id=eq.${user.id}`
        },
        () => fetchData()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchData, user?.id])

  const getStatusColor = (status) => {
    const colors = {
      activo: '#28a745',
      inactivo: '#dc3545',
      disponible: '#007bff',
      ocupado: '#ffc107',
    }
    return colors[status] || '#6c757d'
  }

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Supervisores ({loading ? '...' : data.length})</h2>
        <div className="filters">
          {['todos', 'activo', 'disponible', 'ocupado', 'inactivo'].map((f) => (
            <button
              key={f}
              className={filter === f ? 'active' : ''}
              onClick={() => setFilter(f)}
            >
              {f === 'todos' ? 'Todos' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {data.length === 0 && !loading ? (
        <div className="empty-state">
          <p>No hay supervisores</p>
        </div>
      ) : (
        <div className="cards-grid">
          {data.map((sup) => (
            <div key={sup.id} className="card">
              <div className="card-header">
                <h3>{sup.nombre}</h3>
                <span
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(sup.status) }}
                >
                  {sup.status}
                </span>
              </div>
              <div className="card-body">
                <p>
                  <strong>Sector:</strong> {sup.sector}
                </p>
                {sup.telefono && (
                  <p>
                    <strong>Teléfono:</strong> {sup.telefono}
                  </p>
                )}
                {sup.email && (
                  <p>
                    <strong>Email:</strong> {sup.email}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
