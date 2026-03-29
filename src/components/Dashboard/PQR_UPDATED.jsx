import { useState, useEffect } from 'react'
import { supabase } from '../../supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import '../../styles/DashboardTabs.css'

export default function PQR() {
  const [pqrs, setPQRs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('todos')
  const { user } = useAuth()

  useEffect(() => {
    if (user?.id) {
      fetchPQRs()
      subscribePQRs()
    }

    return () => {
      supabase.channel('pqr').unsubscribe()
    }
  }, [user?.id])

  const fetchPQRs = async () => {
    try {
      setLoading(true)
      let query = supabase
        .from('pqr')
        .select('*')
        .eq('user_id', user.id) // ← Filtrar por usuario autenticado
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
        { 
          event: '*', 
          schema: 'public', 
          table: 'pqr',
          filter: `user_id=eq.${user.id}` // ← Filtrar cambios por usuario
        },
        () => fetchPQRs()
      )
      .subscribe()
  }

  const handleCreatePQR = async (e) => {
    e.preventDefault()

    const formData = new FormData(e.target)
    const tipo = formData.get('tipo')
    const descripcion = formData.get('descripcion')

    try {
      const { error } = await supabase.from('pqr').insert([
        {
          tipo,
          descripcion,
          estado: 'abierto',
          user_id: user.id, // ← Guardar automáticamente
        },
      ])

      if (error) throw error
      e.target.reset()
      fetchPQRs()
    } catch (err) {
      alert(`Error: ${err.message}`)
    }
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

  if (loading) return <div className="loading">⏳ Cargando...</div>
  if (error) return <div className="error">❌ {error}</div>

  return (
    <div>
      <div className="tab-header">
        <h2>📝 PQR ({pqrs.length})</h2>
        <form onSubmit={handleCreatePQR} className="quick-form">
          <select name="tipo" required style={{ flex: 1 }}>
            <option value="">Selecciona tipo</option>
            <option value="peticion">Petición</option>
            <option value="queja">Queja</option>
            <option value="reclamo">Reclamo</option>
          </select>
          <input
            type="text"
            name="descripcion"
            placeholder="Descripción"
            required
            style={{ flex: 1 }}
          />
          <button type="submit">+ Agregar</button>
        </form>
      </div>

      <div className="filters">
        {['todos', 'peticion', 'queja', 'reclamo'].map(f => (
          <button
            key={f}
            className={`${filter === f ? 'active' : ''}`}
            onClick={() => {
              setFilter(f)
              fetchPQRs()
            }}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="cards-grid">
        {pqrs.length === 0 ? (
          <p className="empty-state">No hay PQR</p>
        ) : (
          pqrs.map(pqr => (
            <div key={pqr.id} className="pqr-card">
              <div className="pqr-header">
                <div>
                  <span
                    className="badge"
                    style={{ backgroundColor: getTipoColor(pqr.tipo) }}
                  >
                    {pqr.tipo}
                  </span>
                  <span
                    className="badge"
                    style={{ backgroundColor: getEstadoColor(pqr.estado) }}
                  >
                    {pqr.estado}
                  </span>
                </div>
                <span className="date">
                  {new Date(pqr.created_at).toLocaleDateString('es-CO')}
                </span>
              </div>
              <div className="pqr-content">
                <p className="description">{pqr.descripcion}</p>
                <p><small>Usuario: {pqr.user_id}</small></p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
