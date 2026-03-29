import { useState, useEffect } from 'react'
import { supabase } from '../../supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import '../../styles/DashboardTabs.css'

export default function Tareas() {
  const [tareas, setTareas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('todos')
  const { user } = useAuth()

  useEffect(() => {
    if (user?.id) {
      fetchTareas()
      subscribeTareas()
    }

    return () => {
      supabase.channel('tareas').unsubscribe()
    }
  }, [user?.id])

  const fetchTareas = async () => {
    try {
      setLoading(true)
      let query = supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id) // ← Filtrar por usuario autenticado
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
        { 
          event: '*', 
          schema: 'public', 
          table: 'tasks',
          filter: `user_id=eq.${user.id}` // ← Filtrar cambios por usuario
        },
        () => fetchTareas()
      )
      .subscribe()
  }

  const handleCreateTarea = async (e) => {
    e.preventDefault()

    const formData = new FormData(e.target)
    const titulo = formData.get('titulo')
    const descripcion = formData.get('descripcion')

    try {
      const { error } = await supabase.from('tasks').insert([
        {
          titulo,
          descripcion,
          estado: 'pendiente',
          prioridad: 'media',
          user_id: user.id, // ← Guardar automáticamente
        },
      ])

      if (error) throw error
      e.target.reset()
      fetchTareas()
    } catch (err) {
      alert(`Error: ${err.message}`)
    }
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

  if (loading) return <div className="loading">⏳ Cargando...</div>
  if (error) return <div className="error">❌ {error}</div>

  return (
    <div>
      <div className="tab-header">
        <h2>✅ Tareas ({tareas.length})</h2>
        <form onSubmit={handleCreateTarea} className="quick-form">
          <input
            type="text"
            name="titulo"
            placeholder="Título de tarea"
            required
            style={{ flex: 1 }}
          />
          <input
            type="text"
            name="descripcion"
            placeholder="Descripción"
            style={{ flex: 1 }}
          />
          <button type="submit">+ Agregar</button>
        </form>
      </div>

      <div className="filters">
        {['todos', 'pendiente', 'en_progreso', 'completada'].map(f => (
          <button
            key={f}
            className={`${filter === f ? 'active' : ''}`}
            onClick={() => {
              setFilter(f)
              fetchTareas()
            }}
          >
            {f.replace('_', ' ').charAt(0).toUpperCase() + f.replace('_', ' ').slice(1)}
          </button>
        ))}
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Título</th>
              <th>Descripción</th>
              <th>Estado</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {tareas.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center' }}>
                  No hay tareas
                </td>
              </tr>
            ) : (
              tareas.map(tarea => (
                <tr key={tarea.id}>
                  <td className="title">{tarea.titulo}</td>
                  <td className="desc">{tarea.descripcion}</td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        backgroundColor: getEstadoColor(tarea.estado),
                      }}
                    >
                      {tarea.estado}
                    </span>
                  </td>
                  <td>
                    {new Date(tarea.created_at).toLocaleDateString('es-CO')}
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
