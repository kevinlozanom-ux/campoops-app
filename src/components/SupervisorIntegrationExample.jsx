import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from '../hooks/useAuth';

/**
 * ============================================
 * INTEGRACIÓN COMPLETA: USUARIO ↔ SUPERVISOR
 * ============================================
 * 
 * Ejemplo real que muestra:
 * 1. Obtener datos del usuario + supervisor
 * 2. Actualizar información sincronizada
 * 3. Manejo de real-time updates
 * 4. Patrones de seguridad RLS
 */

export default function SupervisorIntegrationExample() {
  const { user, loading: authLoading } = useAuth();
  const [supervisor, setSupervisor] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});

  // ============================================
  // 1️⃣ OBTENER DATOS DEL USUARIO AUTENTICADO
  // ============================================
  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const fetchAuthUser = async () => {
      try {
        const { data, error: err } = await supabase.auth.getUser();
        if (err) throw err;
        setAuthUser(data.user);
      } catch (err) {
        console.error('Error fetching auth user:', err);
      }
    };

    fetchAuthUser();
  }, [user?.id]);

  // ============================================
  // 2️⃣ OBTENER SUPERVISOR CON SUSCRIPCIÓN
  // ============================================
  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const fetchSupervisor = async () => {
      try {
        setLoading(true);
        setError(null);

        // Obtener supervisor actual
        const { data, error: err } = await supabase
          .from('supervisors')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (err && err.code !== 'PGRST116') {
          throw err;
        }

        setSupervisor(data);
        setFormData(data || {});
      } catch (err) {
        console.error('Error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSupervisor();

    // ============================================
    // 3️⃣ SUSCRIPCIÓN EN TIEMPO REAL
    // ============================================
    const channel = supabase
      .channel(`supervisor_updates:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'supervisors',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('Cambio en supervisor:', payload);
          if (payload.eventType === 'DELETE') {
            setSupervisor(null);
          } else {
            setSupervisor(payload.new);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  // ============================================
  // 4️⃣ CREAR SUPERVISOR
  // ============================================
  const handleCreateSupervisor = async (e) => {
    e.preventDefault();
    try {
      const { data, error: err } = await supabase
        .from('supervisors')
        .insert([
          {
            user_id: user.id,
            nombre: formData.nombre || 'Mi Supervisor',
            email: formData.email || authUser?.email,
            sector: formData.sector || '',
            telefono: formData.telefono || '',
            estado: 'activo',
          },
        ])
        .select()
        .single();

      if (err) throw err;
      setSupervisor(data);
      setEditMode(false);
    } catch (err) {
      setError(err.message);
    }
  };

  // ============================================
  // 5️⃣ ACTUALIZAR SUPERVISOR
  // ============================================
  const handleUpdateSupervisor = async (e) => {
    e.preventDefault();
    if (!supervisor?.id) return;

    try {
      const { data, error: err } = await supabase
        .from('supervisors')
        .update({
          nombre: formData.nombre,
          email: formData.email,
          sector: formData.sector,
          telefono: formData.telefono,
          estado: formData.estado,
        })
        .eq('id', supervisor.id)
        .select()
        .single();

      if (err) throw err;
      setSupervisor(data);
      setEditMode(false);
    } catch (err) {
      setError(err.message);
    }
  };

  // ============================================
  // 6️⃣ ACTUALIZAR UBICACIÓN
  // ============================================
  const handleGetLocation = async () => {
    if (!supervisor?.id) {
      setError('Primero crea tu perfil de supervisor');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { error: err } = await supabase
            .from('supervisors')
            .update({
              ubicacion: {
                lat: coords.latitude,
                lng: coords.longitude,
              },
            })
            .eq('id', supervisor.id);

          if (err) throw err;
          setError(null); // Limpia error anterior
        } catch (err) {
          setError(err.message);
        }
      },
      (err) => {
        setError(`Geolocalización: ${err.message}`);
      }
    );
  };

  // ============================================
  // 7️⃣ INTERFAZ
  // ============================================

  if (authLoading) {
    return <div className="integration-container">Autenticando...</div>;
  }

  if (!user) {
    return <div className="integration-container">No autenticado</div>;
  }

  return (
    <div className="integration-container">
      <div className="integration-header">
        <h1>Integración Usuario ↔ Supervisor</h1>
        <div className="user-info">
          <p>
            <strong>Usuario:</strong> {authUser?.email}
          </p>
          <p>
            <strong>ID:</strong> {user.id}
          </p>
        </div>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
          <button onClick={() => setError(null)} className="close-error">
            ✕
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading">Cargando supervisor...</div>
      ) : supervisor && !editMode ? (
        <div className="supervisor-display">
          <h2>{supervisor.nombre}</h2>

          <div className="info-grid">
            <div className="info-item">
              <label>Email</label>
              <p>{supervisor.email}</p>
            </div>
            <div className="info-item">
              <label>Sector</label>
              <p>{supervisor.sector || '—'}</p>
            </div>
            <div className="info-item">
              <label>Teléfono</label>
              <p>{supervisor.telefono || '—'}</p>
            </div>
            <div className="info-item">
              <label>Estado</label>
              <p className={`status-${supervisor.estado}`}>{supervisor.estado}</p>
            </div>
            <div className="info-item">
              <label>Ubicación</label>
              {supervisor.ubicacion ? (
                <p>
                  {supervisor.ubicacion.lat.toFixed(4)}, {supervisor.ubicacion.lng.toFixed(4)}
                </p>
              ) : (
                <p>—</p>
              )}
            </div>
            <div className="info-item">
              <label>Creado</label>
              <p>{new Date(supervisor.created_at).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="actions">
            <button onClick={() => setEditMode(true)} className="btn-primary">
              ✏️ Editar
            </button>
            <button onClick={handleGetLocation} className="btn-secondary">
              📍 Actualizar Ubicación
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={supervisor?.id ? handleUpdateSupervisor : handleCreateSupervisor}
          className="supervisor-form"
        >
          <h2>{supervisor?.id ? 'Editar' : 'Crear'} Supervisor</h2>

          <div className="form-group">
            <label>Nombre *</label>
            <input
              type="text"
              value={formData.nombre || ''}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              placeholder="Tu nombre completo"
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email || authUser?.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Sector</label>
            <input
              type="text"
              value={formData.sector || ''}
              onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
              placeholder="Ej: Sector A, Zona Norte"
            />
          </div>

          <div className="form-group">
            <label>Teléfono</label>
            <input
              type="tel"
              value={formData.telefono || ''}
              onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
              placeholder="3201234567"
            />
          </div>

          {supervisor?.id && (
            <div className="form-group">
              <label>Estado</label>
              <select
                value={formData.estado || 'activo'}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
                <option value="disponible">Disponible</option>
                <option value="en_campo">En Campo</option>
              </select>
            </div>
          )}

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {supervisor?.id ? 'Guardar Cambios' : 'Crear Supervisor'}
            </button>
            {supervisor?.id && (
              <button
                type="button"
                onClick={() => {
                  setEditMode(false);
                  setFormData(supervisor);
                }}
                className="btn-secondary"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      )}

      {/* ============================================
          TABLA DE REFERENCIA: RELACIÓN USUARIO ↔ SUPERVISOR
          ============================================ */}
      <div className="reference-section">
        <h3>📊 Relación en Supabase</h3>
        <table className="reference-table">
          <thead>
            <tr>
              <th>Campo</th>
              <th>Tipo</th>
              <th>Descripción</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>id</td>
              <td>UUID</td>
              <td>Identificador único del supervisor</td>
            </tr>
            <tr>
              <td>user_id</td>
              <td>UUID FK</td>
              <td>Referencia a auth.users (UNIQUE = 1:1)</td>
            </tr>
            <tr>
              <td>nombre</td>
              <td>VARCHAR</td>
              <td>Nombre del supervisor</td>
            </tr>
            <tr>
              <td>email</td>
              <td>VARCHAR</td>
              <td>Email (sincronizado con auth)</td>
            </tr>
            <tr>
              <td>sector</td>
              <td>VARCHAR</td>
              <td>Sector asignado</td>
            </tr>
            <tr>
              <td>estado</td>
              <td>VARCHAR</td>
              <td>activo | inactivo | disponible | en_campo</td>
            </tr>
            <tr>
              <td>ubicacion</td>
              <td>JSONB</td>
              <td>{'{"lat": 4.44, "lng": -75.23}'}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ============================================
          ESTADO RLS
          ============================================ */}
      <div className="rls-section">
        <h3>🔒 Seguridad RLS Activa</h3>
        <ul>
          <li>✅ supervisors_read_own - Ver solo tu supervisor</li>
          <li>✅ supervisors_insert_own - Insertar solo con tu user_id</li>
          <li>✅ supervisors_update_own - Editar solo tu supervisor</li>
          <li>✅ supervisors_delete_own - Eliminar solo tu supervisor</li>
        </ul>
        <p className="rls-note">
          Cada usuario solo puede ver/editar su propio supervisor. Está garantizado a nivel de base de
          datos.
        </p>
      </div>
    </div>
  );
}
