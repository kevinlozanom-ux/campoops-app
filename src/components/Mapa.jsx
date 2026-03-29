import { useState, useEffect, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { supabase } from '../supabaseClient'
import { useAuth } from '../hooks/useAuth'
import '../styles/Mapa.css'

// Fix para iconos de leaflet en Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

export default function Mapa() {
  const { user } = useAuth()
  const [supervisores, setSupervisores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedStatus, setSelectedStatus] = useState('todos')

  // Centro en Ibagué, Colombia
  const IBAGE_COORDS = [4.4389, -75.2322]
  const ZOOM = 13

  const fetchSupervisores = useCallback(async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('supervisors')
        .select('id, nombre, sector, status, lat, lng')
        .eq('user_id', user.id)
        .limit(100)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setSupervisores(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    fetchSupervisores()
  }, [fetchSupervisores])

  useEffect(() => {
    if (!user?.id) return

    const channel = supabase
      .channel(`mapa-supervisores-${user.id}`)
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'supervisors',
          filter: `user_id=eq.${user.id}` 
        },
        () => fetchSupervisores()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchSupervisores, user?.id])

  const getMarkerColor = (status) => {
    const colors = {
      activo: '#28a745',
      inactivo: '#dc3545',
      disponible: '#007bff',
      ocupado: '#ffc107',
    }
    return colors[status] || '#6c757d'
  }

  const getMarkerIcon = (color) => {
    return L.divIcon({
      html: `
        <div style="
          background-color: ${color};
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 16px;
        ">👤</div>
      `,
      iconSize: [36, 36],
      className: 'custom-marker',
    })
  }

  const supervisoresFiltrados = supervisores.filter(sup =>
    selectedStatus === 'todos' || sup.status === selectedStatus
  )

  const supervisoresConCoordenadas = supervisoresFiltrados.filter(sup => sup.lat && sup.lng)

  const countByStatus = {
    activo: supervisores.filter(s => s.status === 'activo').length,
    inactivo: supervisores.filter(s => s.status === 'inactivo').length,
    disponible: supervisores.filter(s => s.status === 'disponible').length,
    ocupado: supervisores.filter(s => s.status === 'ocupado').length,
  }

  return (
    <div className="mapa-wrapper">
      <div className="mapa-sidebar">
        <div className="sidebar-header">
          <h2>🗺️ Mapa de Supervisores</h2>
          <p>Total: {supervisores.length}</p>
        </div>

        <div className="stats-container">
          <div className="stat-card">
            <span className="stat-icon">✓</span>
            <div>
              <p className="stat-label">Activos</p>
              <p className="stat-number" style={{ color: '#28a745' }}>
                {countByStatus.activo}
              </p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">✗</span>
            <div>
              <p className="stat-label">Inactivos</p>
              <p className="stat-number" style={{ color: '#dc3545' }}>
                {countByStatus.inactivo}
              </p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">✓</span>
            <div>
              <p className="stat-label">Disponibles</p>
              <p className="stat-number" style={{ color: '#007bff' }}>
                {countByStatus.disponible}
              </p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">●</span>
            <div>
              <p className="stat-label">Ocupados</p>
              <p className="stat-number" style={{ color: '#ffc107' }}>
                {countByStatus.ocupado}
              </p>
            </div>
          </div>
        </div>

        <div className="filters-container">
          <strong>Filtrar por estado:</strong>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${selectedStatus === 'todos' ? 'active' : ''}`}
              onClick={() => setSelectedStatus('todos')}
            >
              Todos
            </button>
            <button
              className={`filter-btn ${selectedStatus === 'activo' ? 'active' : ''}`}
              onClick={() => setSelectedStatus('activo')}
              style={{
                borderColor: selectedStatus === 'activo' ? '#28a745' : '#e0e0e0',
              }}
            >
              Activos
            </button>
            <button
              className={`filter-btn ${selectedStatus === 'disponible' ? 'active' : ''}`}
              onClick={() => setSelectedStatus('disponible')}
              style={{
                borderColor: selectedStatus === 'disponible' ? '#007bff' : '#e0e0e0',
              }}
            >
              Disponibles
            </button>
            <button
              className={`filter-btn ${selectedStatus === 'inactivo' ? 'active' : ''}`}
              onClick={() => setSelectedStatus('inactivo')}
              style={{
                borderColor: selectedStatus === 'inactivo' ? '#dc3545' : '#e0e0e0',
              }}
            >
              Inactivos
            </button>
          </div>
        </div>

        <div className="supervisores-list-container">
          <h3>Supervisores en Mapa ({supervisoresConCoordenadas.length})</h3>
          {error && (
            <div className="error-banner">
              ❌ Error: {error}
            </div>
          )}
          {loading ? (
            <div className="loading-state">
              <p>⏳ Cargando supervisores...</p>
            </div>
          ) : supervisoresConCoordenadas.length === 0 ? (
            <div className="empty-state">
              <p>📭 No hay supervisores con ubicación</p>
            </div>
          ) : (
            <div className="supervisores-list">
              {supervisoresConCoordenadas.map((sup) => (
                <div key={sup.id} className="supervisor-list-item">
                  <div className="item-header">
                    <strong>{sup.nombre}</strong>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getMarkerColor(sup.status) }}
                    >
                      {sup.status}
                    </span>
                  </div>
                  <p className="item-detail">📍 {sup.sector}</p>
                  <p className="item-detail">
                    🧭 {sup.lat.toFixed(4)}, {sup.lng.toFixed(4)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mapa-container">
        {loading && supervisores.length === 0 ? (
          <div className="loading-overlay">
            <h2>⏳ Cargando mapa...</h2>
          </div>
        ) : (
          <MapContainer
            center={IBAGE_COORDS}
            zoom={ZOOM}
            style={{ height: '100%', width: '100%' }}
            className="leaflet-map"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {supervisoresConCoordenadas.map((supervisor) => (
              <Marker
                key={supervisor.id}
                position={[supervisor.lat, supervisor.lng]}
                icon={getMarkerIcon(getMarkerColor(supervisor.status))}
              >
                <Popup className="supervisor-popup">
                  <div className="popup-inner">
                    <h4>{supervisor.nombre}</h4>
                    <div className="popup-info">
                      <p>
                        <strong>Sector:</strong> {supervisor.sector}
                      </p>
                      <p>
                        <strong>Estado:</strong>
                        <span
                          className="popup-status"
                          style={{ backgroundColor: getMarkerColor(supervisor.status) }}
                        >
                          {supervisor.status}
                        </span>
                      </p>
                      <p className="popup-coords">
                        {supervisor.lat.toFixed(6)}, {supervisor.lng.toFixed(6)}
                      </p>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}
      </div>
    </div>
  )
}
