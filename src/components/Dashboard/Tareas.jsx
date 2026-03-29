import { useState, useEffect } from 'react'
import { supabase } from '../../supabaseClient'
import '../../styles/DashboardTabs.css'

export default function Tareas() {
  const [tareas, setTareas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('todos')

  useEffect(() => {
    fetchTareas()
    subscribeTareas()

    return () => {
      supabase.channel('tareas').unsubscribe()
    }
  }, [])

  const fetchTareas = async () => {
    try {
      setLoading(true)
      let query = supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (filter !== 'todos') {
        query = query.eq('estado', filter)
      }

      const { data, error } = await query

      if (error) throw error
      setTareas(data || [])
    } catch (err) {
      setError(err.message)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const subscribeTareas = () => {
    supabase
      .channel('tareas')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        () => fetchTareas()
      )
      .subscribe()
  }

  const getEstadoColor = (estado) => {
    const colors = {
      pendiente: '#ffc107',
      en_progreso: '#007bff',
      completada: '#28a745',
      cancelada: '#dc3545',
    }
    return colors[estado] || '#6c757d'
  }

  const getPrioridadColor = (prioridad) => {
    const colors = {
      baja: '#28a745',
      media: '#ffc107',
      alta: '#dc3545',
    }
    return colors[prioridad] || '#6c757d'
  }

  if (loading) return <div className="loading">Cargando tareas...</div>

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Tareas ({tareas.length})</h2>
        <div className="filters">
          <button
            className={filter === 'todos' ? 'active' : ''}
            onClick={() => {
              setFilter('todos')
              fetchTareas()
            }}
          >
            Todas
          </button>
          <button
            className={filter === 'pendiente' ? 'active' : ''}
            onClick={() => {
              setFilter('pendiente')
              fetchTareas()
            }}
          >
            Pendientes
          </button>
          <button
            className={filter === 'en_progreso' ? 'active' : ''}
            onClick={() => {
              setFilter('en_progreso')
              fetchTareas()
            }}
          >
            En Progreso
          </button>
          <button
            className={filter === 'completada' ? 'active' : ''}
            onClick={() => {
              setFilter('completada')
              fetchTareas()
            }}
          >
            Completadas
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {tareas.length === 0 ? (
        <div className="empty-state">
          <p>No hay tareas</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Asignado a</th>
                <th>Estado</th>
                <th>Prioridad</th>
                <th>Fecha Límite</th>
                <th>Descripción</th>
              </tr>
            </thead>
            <tbody>
              {tareas.map((tarea) => (
                <tr key={tarea.id}>
                  <td className="title">{tarea.titulo}</td>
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
                        backgroundColor: getPrioridadColor(tarea.prioridad),
                      }}
                    >
                      {tarea.prioridad}
                    </span>
                  </td>
                  <td>{new Date(tarea.fecha_limite).toLocaleDateString()}</td>
                  <td className="desc">{tarea.descripcion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
