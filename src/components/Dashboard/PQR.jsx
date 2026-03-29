import { useState, useEffect } from 'react'
import { supabase } from '../../supabaseClient'
import '../../styles/DashboardTabs.css'

export default function PQR() {
  const [pqrs, setPQRs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('todos')

  useEffect(() => {
    fetchPQRs()
    subscribePQRs()

    return () => {
      supabase.channel('pqr').unsubscribe()
    }
  }, [])

  const fetchPQRs = async () => {
    try {
      setLoading(true)
      let query = supabase
        .from('pqr')
        .select('*')
        .limit(100)
        .order('created_at', { ascending: false })

      if (filter !== 'todos') {
        query = query.eq('tipo', filter)
      }

      const { data, error } = await query

      if (error) throw error
      setPQRs(data || [])
    } catch (err) {
      setError(err.message)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const subscribePQRs = () => {
    supabase
      .channel('pqr')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pqr' },
        () => fetchPQRs()
      )
      .subscribe()
  }

  const getTipoColor = (tipo) => {
    const colors = {
      peticion: '#007bff',
      queja: '#dc3545',
      reclamo: '#ffc107',
    }
    return colors[tipo] || '#6c757d'
  }

  const getEstadoColor = (estado) => {
    const colors = {
      abierto: '#ffc107',
      en_gestion: '#007bff',
      cerrado: '#28a745',
    }
    return colors[estado] || '#6c757d'
  }

  if (loading) return <div className="loading">Cargando PQR...</div>

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>PQR ({pqrs.length})</h2>
        <div className="filters">
          <button
            className={filter === 'todos' ? 'active' : ''}
            onClick={() => {
              setFilter('todos')
              fetchPQRs()
            }}
          >
            Todos
          </button>
          <button
            className={filter === 'peticion' ? 'active' : ''}
            onClick={() => {
              setFilter('peticion')
              fetchPQRs()
            }}
          >
            Peticiones
          </button>
          <button
            className={filter === 'queja' ? 'active' : ''}
            onClick={() => {
              setFilter('queja')
              fetchPQRs()
            }}
          >
            Quejas
          </button>
          <button
            className={filter === 'reclamo' ? 'active' : ''}
            onClick={() => {
              setFilter('reclamo')
              fetchPQRs()
            }}
          >
            Reclamos
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {pqrs.length === 0 ? (
        <div className="empty-state">
          <p>No hay PQR registros</p>
        </div>
      ) : (
        <div className="cards-grid">
          {pqrs.map((pqr) => (
            <div key={pqr.id} className="pqr-card">
              <div className="pqr-header">
                <div>
                  <span
                    className="badge"
                    style={{ backgroundColor: getTipoColor(pqr.tipo) }}
                  >
                    {pqr.tipo.toUpperCase()}
                  </span>
                  <span
                    className="badge"
                    style={{ backgroundColor: getEstadoColor(pqr.estado) }}
                  >
                    {pqr.estado}
                  </span>
                </div>
                <span className="date">
                  {new Date(pqr.created_at).toLocaleDateString()}
                </span>
              </div>
              <div className="pqr-content">
                <h4>{pqr.asunto}</h4>
                <p className="description">{pqr.descripcion}</p>
                {pqr.cliente && (
                  <p>
                    <strong>Cliente:</strong> {pqr.cliente}
                  </p>
                )}
                {pqr.email && (
                  <p>
                    <strong>Email:</strong> {pqr.email}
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
