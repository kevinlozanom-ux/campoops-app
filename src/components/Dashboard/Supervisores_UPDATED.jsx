import { useState, useEffect } from 'react'
import { supabase } from '../../supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import '../../styles/DashboardTabs.css'

export default function Supervisores() {
  const [supervisores, setSupervisores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('todos')
  const { user } = useAuth()

  useEffect(() => {
    if (user?.id) {
      fetchSupervisores()
      subscribeSupervisores()
    }

    return () => {
      supabase.channel('supervisores').unsubscribe()
    }
  }, [user?.id])

  const fetchSupervisores = async () => {
    try {
      setLoading(true)
      let query = supabase
        .from('supervisors')
        .select('*')
        .eq('user_id', user.id) // ← Filtrar por usuario autenticado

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
        { 
          event: '*', 
          schema: 'public', 
          table: 'supervisors',
          filter: `user_id=eq.${user.id}` // ← Filtrar cambios por usuario
        },
        () => fetchSupervisores()
      )
      .subscribe()
  }

  const handleCreateSupervisor = async (e) => {
    e.preventDefault()
    
    const formData = new FormData(e.target)
    const nombre = formData.get('nombre')
    const sector = formData.get('sector')

    try {
      const { error } = await supabase.from('supervisors').insert([
        {
          nombre,
          sector,
          status: 'disponible',
          user_id: user.id, // ← Guardar automáticamente
        },
      ])

      if (error) throw error
      e.target.reset()
      fetchSupervisores()
    } catch (err) {
      alert(`Error: ${err.message}`)
    }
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

  if (loading) return <div className="loading">⏳ Cargando...</div>
  if (error) return <div className="error">❌ {error}</div>

  return (
    <div>
      <div className="tab-header">
        <h2>👥 Supervisores ({supervisores.length})</h2>
        <form onSubmit={handleCreateSupervisor} className="quick-form">
          <input
            type="text"
            name="nombre"
            placeholder="Nombre"
            required
            style={{ flex: 1 }}
          />
          <input
            type="text"
            name="sector"
            placeholder="Sector"
            required
            style={{ flex: 1 }}
          />
          <button type="submit">+ Agregar</button>
        </form>
      </div>

      <div className="filters">
        {['todos', 'activo', 'disponible', 'ocupado', 'inactivo'].map(f => (
          <button
            key={f}
            className={`${filter === f ? 'active' : ''}`}
            onClick={() => {
              setFilter(f)
              fetchSupervisores()
            }}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="cards-grid">
        {supervisores.length === 0 ? (
          <p className="empty-state">No hay supervisores</p>
        ) : (
          supervisores.map(sup => (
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
                <p><strong>Sector:</strong> {sup.sector}</p>
                <p><small>ID Usuario: {sup.user_id}</small></p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
