import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import { usePagination } from '../../hooks/usePagination'
import FileUpload from '../FileUpload'
import '../../styles/DashboardTabs.css'

export default function Tareas() {
  const { user, isAdmin } = useAuth()
  const { items: tareas, setItems, hasMore, loading, error, fetchPage, loadMore, reset } = usePagination()
  const [filter, setFilter] = useState('todos')
  const [expandedId, setExpandedId] = useState(null)

  const formatDate = (dateString) => {
    if (!dateString) return 'Sin fecha'
    const date = new Date(dateString)
    return isNaN(date.getTime()) ? 'Fecha inválida' : date.toLocaleDateString()
  }

  const getEstadoColor = (estado) => {
    const colors = {
      pendiente: '#ffc107',
      en_progreso: '#007bff',
      completada: '#28a745',
      cancelada: '#dc3545'
    }
    return colors[estado] || '#6c757d'
  }

  const getPrioridadColor = (prioridad) => {
    const colors = {
      baja: '#28a745',
      media: '#ffc107',
      alta: '#dc3545'
    }
    return colors[prioridad] || '#6c757d'
  }

  const getBaseQuery = useCallback(() => {
    let query = supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })
    if (!isAdmin) query = query.eq('user_id', user.id)
    return query
  }, [user?.id, isAdmin])

  useEffect(() => {
    if (user?.id) {
      reset()
      fetchPage(getBaseQuery(), 0)
    }
  }, [user?.id, isAdmin, fetchPage, reset, getBaseQuery])

  useEffect(() => {
    if (!user?.id) return

    const channel = supabase
      .channel(`tasks_realtime_${user.id}`)
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'tasks',
          filter: isAdmin ? undefined : `user_id=eq.${user.id}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setItems(prev => [payload.new, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setItems(prev => prev.map(t => t.id === payload.new.id ? payload.new : t))
          } else if (payload.eventType === 'DELETE') {
            setItems(prev => prev.filter(t => t.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user?.id, isAdmin, setItems])

  const filteredTareas = tareas.filter(tarea => 
    filter === 'todos' || tarea.estado === filter
  )

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Tareas ({loading ? '...' : filteredTareas.length})</h2>
        <div className="filters">
          {['todos', 'pendiente', 'en_progreso', 'completada'].map((f) => (
            <button
              key={f}
              className={filter === f ? 'active' : ''}
              onClick={() => setFilter(f)}
            >
              {f === 'todos' ? 'Todas' : f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {filteredTareas.length === 0 && !loading ? (
        <div className="empty-state">
          <p>No hay tareas</p>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Título</th>
              <th>Asignado</th>
              <th>Estado</th>
              <th>Prioridad</th>
              <th>Fecha</th>
              <th>Descripción</th>
            </tr>
          </thead>
          <tbody>
            {filteredTareas.map((tarea) => (
              <React.Fragment key={tarea.id}>
                <tr 
                  onClick={() => setExpandedId(expandedId === tarea.id ? null : tarea.id)}
                  style={{ cursor: 'pointer' }}
                >
                <td>{tarea.titulo}</td>
                <td>{tarea.asignado_a || '-'}</td>

                <td>
                  <span
                    className="badge"
                    style={{ backgroundColor: getEstadoColor(tarea.estado) }}
                  >
                    {tarea.estado}
                  </span>
                </td>

                <td>
                  <span
                    className="badge"
                    style={{
                      backgroundColor: getPrioridadColor(tarea.prioridad)
                    }}
                  >
                    {tarea.prioridad}
                  </span>
                </td>
                <td>{formatDate(tarea.fecha_limite)}</td>
                <td className="desc">{tarea.descripcion}</td>
              </tr>
              {expandedId === tarea.id && (
                <tr>
                  <td colSpan="6">
                    <FileUpload tabla="tasks" recordId={tarea.id} ownerId={tarea.user_id} />
                  </td>
                </tr>
              )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      )}

      {hasMore && (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button 
            onClick={() => loadMore(getBaseQuery())} 
            disabled={loading}
            className="tab-btn"
          >
            {loading ? 'Cargando...' : 'Cargar más tareas'}
          </button>
        </div>
      )}
    </div>
  )
}