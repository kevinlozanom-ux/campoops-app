import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import { usePagination } from '../../hooks/usePagination'
import FileUpload from '../FileUpload'
import '../../styles/DashboardTabs.css'

export default function PQR() {
  const { user, isAdmin } = useAuth()
  const { items: pqrs, setItems, hasMore, loading, error, fetchPage, loadMore, reset } = usePagination()
  const [filter, setFilter] = useState('todos')

  const getBaseQuery = useCallback(() => {
    let query = supabase
      .from('pqr')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (!isAdmin) query = query.eq('user_id', user.id)
    if (filter !== 'todos') query = query.eq('tipo', filter)
    
    return query
  }, [user?.id, isAdmin, filter])

  useEffect(() => {
    if (user?.id) {
      reset()
      fetchPage(getBaseQuery(), 0)
    }
  }, [user?.id, isAdmin, filter, reset, fetchPage, getBaseQuery])

  useEffect(() => {
    if (!user?.id) return

    const channel = supabase
      .channel(`pqr_realtime_${user.id}`)
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'pqr',
          filter: isAdmin ? undefined : `user_id=eq.${user.id}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            // Solo agregamos si coincide con el filtro actual del servidor
            if (filter === 'todos' || payload.new.tipo === filter) {
              setItems(prev => [payload.new, ...prev])
            }
          } else if (payload.eventType === 'UPDATE') {
            setItems(prev => prev.map(p => p.id === payload.new.id ? payload.new : p))
          } else if (payload.eventType === 'DELETE') {
            setItems(prev => prev.filter(p => p.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user?.id, isAdmin, filter, setItems])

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

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>PQR ({pqrs.length})</h2>
        <div className="filters">
          <button
            className={filter === 'todos' ? 'active' : ''}
            onClick={() => setFilter('todos')}
          >
            Todos
          </button>
          <button
            className={filter === 'peticion' ? 'active' : ''}
            onClick={() => setFilter('peticion')}
          >
            Peticiones
          </button>
          <button
            className={filter === 'queja' ? 'active' : ''}
            onClick={() => setFilter('queja')}
          >
            Quejas
          </button>
          <button
            className={filter === 'reclamo' ? 'active' : ''}
            onClick={() => setFilter('reclamo')}
          >
            Reclamos
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {pqrs.length === 0 && !loading ? (
        <div className="empty-state">
          <p>No hay registros de PQR</p>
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
              <FileUpload tabla="pqr" recordId={pqr.id} ownerId={pqr.user_id} />
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <div style={{ textAlign: 'center', marginTop: '30px' }}>
          <button 
            onClick={() => loadMore(getBaseQuery())} 
            disabled={loading}
            className="tab-btn"
          >
            {loading ? 'Cargando...' : 'Cargar más registros'}
          </button>
        </div>
      )}
    </div>
  )
}