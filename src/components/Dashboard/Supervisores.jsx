import { useState, useEffect } from 'react'
import { supabase } from '../../supabaseClient'
import '../../styles/DashboardTabs.css'

export default function Supervisores() {
  const [supervisores, setSupervisores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('todos')

  useEffect(() => {
    fetchSupervisores()
    subscribeSupervisores()

    return () => {
      supabase.channel('supervisores').unsubscribe()
    }
  }, [])

  const fetchSupervisores = async () => {
    try {
      setLoading(true)
      let query = supabase.from('supervisors').select('*')

      if (filter !== 'todos') {
        query = query.eq('status', filter)
      }

      const { data, error } = await query

      if (error) throw error
      setSupervisores(data || [])
    } catch (err) {
      setError(err.message)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const subscribeSupervisores = () => {
    supabase
      .channel('supervisores')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'supervisors' },
        () => fetchSupervisores()
      )
      .subscribe()
  }

  const getStatusColor = (status) => {
    const colors = {
      activo: '#28a745',
      inactivo: '#dc3545',
      disponible: '#007bff',
      ocupado: '#ffc107',
    }
    return colors[status] || '#6c757d'
  }

  if (loading) return <div className="loading">Cargando supervisores...</div>

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Supervisores ({supervisores.length})</h2>
        <div className="filters">
          <button
            className={filter === 'todos' ? 'active' : ''}
            onClick={() => {
              setFilter('todos')
              fetchSupervisores()
            }}
          >
            Todos
          </button>
          <button
            className={filter === 'activo' ? 'active' : ''}
            onClick={() => {
              setFilter('activo')
              fetchSupervisores()
            }}
          >
            Activos
          </button>
          <button
            className={filter === 'inactivo' ? 'active' : ''}
            onClick={() => {
              setFilter('inactivo')
              fetchSupervisores()
            }}
          >
            Inactivos
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {supervisores.length === 0 ? (
        <div className="empty-state">
          <p>No hay supervisores</p>
        </div>
      ) : (
        <div className="cards-grid">
          {supervisores.map((sup) => (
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
