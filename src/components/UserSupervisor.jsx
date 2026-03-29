import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from '../hooks/useAuth';

export default function UserSupervisor() {
  const { user } = useAuth();
  const [supervisor, setSupervisor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const fetchSupervisor = async () => {
      try {
        setLoading(true);
        setError(null);

        // ✅ OPCIÓN 1: Obtener directamente por user_id
        const { data, error: err } = await supabase
          .from('supervisors')
          .select('*')
          .eq('user_id', user.id)
          .single(); // Espera exactamente 1 resultado

        if (err) {
          if (err.code === 'PGRST116') {
            // No existe supervisor aún
            setError('Sin supervisor asignado');
            setSupervisor(null);
          } else {
            throw err;
          }
        } else {
          setSupervisor(data);
        }
      } catch (err) {
        console.error('Error fetching supervisor:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSupervisor();
  }, [user?.id]);

  // ============================================
  // CREAR SUPERVISOR PARA EL USUARIO ACTUAL
  // ============================================
  const createSupervisor = async (supervisorData) => {
    try {
      const { data, error: err } = await supabase
        .from('supervisors')
        .insert([
          {
            user_id: user.id,
            nombre: supervisorData.nombre,
            email: supervisorData.email || user.email,
            sector: supervisorData.sector,
            telefono: supervisorData.telefono,
            estado: supervisorData.estado || 'activo',
            ubicacion: supervisorData.ubicacion || null,
          },
        ])
        .select()
        .single();

      if (err) throw err;
      setSupervisor(data);
      return data;
    } catch (err) {
      console.error('Error creating supervisor:', err);
      setError(err.message);
      throw err;
    }
  };

  // ============================================
  // ACTUALIZAR DATOS DEL SUPERVISOR
  // ============================================
  const updateSupervisor = async (updates) => {
    if (!supervisor?.id) {
      setError('No hay supervisor para actualizar');
      return;
    }

    try {
      const { data, error: err } = await supabase
        .from('supervisors')
        .update(updates)
        .eq('id', supervisor.id)
        .select()
        .single();

      if (err) throw err;
      setSupervisor(data);
      return data;
    } catch (err) {
      console.error('Error updating supervisor:', err);
      setError(err.message);
      throw err;
    }
  };

  // ============================================
  // ELIMINAR SUPERVISOR
  // ============================================
  const deleteSupervisor = async () => {
    if (!supervisor?.id) {
      setError('No hay supervisor para eliminar');
      return;
    }

    try {
      const { error: err } = await supabase
        .from('supervisors')
        .delete()
        .eq('id', supervisor.id);

      if (err) throw err;
      setSupervisor(null);
    } catch (err) {
      console.error('Error deleting supervisor:', err);
      setError(err.message);
      throw err;
    }
  };

  // ============================================
  // INTERFAZ
  // ============================================

  if (loading) {
    return <div className="supervisor-container">Cargando información...</div>;
  }

  return (
    <div className="supervisor-container">
      <h2>Mi Perfil de Supervisor</h2>

      {error && <div className="supervisor-error">{error}</div>}

      {supervisor ? (
        <div className="supervisor-card">
          <div className="supervisor-info">
            <h3>{supervisor.nombre}</h3>
            <p>
              <strong>Email:</strong> {supervisor.email}
            </p>
            <p>
              <strong>Sector:</strong> {supervisor.sector}
            </p>
            <p>
              <strong>Teléfono:</strong> {supervisor.telefono}
            </p>
            <p>
              <strong>Estado:</strong> {supervisor.estado}
            </p>
            {supervisor.ubicacion && (
              <p>
                <strong>Ubicación:</strong> {supervisor.ubicacion.lat.toFixed(4)}, {supervisor.ubicacion.lng.toFixed(4)}
              </p>
            )}
            <p className="supervisor-date">
              <small>Creado: {new Date(supervisor.created_at).toLocaleDateString()}</small>
            </p>
          </div>

          <div className="supervisor-actions">
            <button
              onClick={() => {
                const newNombre = prompt('Nuevo nombre:', supervisor.nombre);
                if (newNombre) updateSupervisor({ nombre: newNombre });
              }}
              className="btn-edit"
            >
              ✏️ Editar
            </button>
            <button
              onClick={deleteSupervisor}
              className="btn-delete"
              style={{ color: 'red' }}
            >
              🗑️ Eliminar
            </button>
          </div>
        </div>
      ) : (
        <CreateSupervisorForm onCreate={createSupervisor} />
      )}
    </div>
  );
}

// ============================================
// FORMULARIO CREAR SUPERVISOR
// ============================================

function CreateSupervisorForm({ onCreate }) {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    sector: '',
    telefono: '',
    estado: 'activo',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await onCreate(formData);
      setMessage('✅ Supervisor creado exitosamente');
      setFormData({ nombre: '', email: '', sector: '', telefono: '', estado: 'activo' });
    } catch (err) {
      setMessage(`❌ Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="supervisor-form">
      <h3>Crear Mi Perfil de Supervisor</h3>

      <div className="form-group">
        <label>Nombre *</label>
        <input
          type="text"
          name="nombre"
          value={formData.nombre}
          onChange={handleChange}
          placeholder="Tu nombre completo"
          required
        />
      </div>

      <div className="form-group">
        <label>Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="tu@email.com"
        />
      </div>

      <div className="form-group">
        <label>Sector</label>
        <input
          type="text"
          name="sector"
          value={formData.sector}
          onChange={handleChange}
          placeholder="Ej: Sector A, Zona Centro"
        />
      </div>

      <div className="form-group">
        <label>Teléfono</label>
        <input
          type="tel"
          name="telefono"
          value={formData.telefono}
          onChange={handleChange}
          placeholder="3201234567"
        />
      </div>

      <div className="form-group">
        <label>Estado</label>
        <select name="estado" value={formData.estado} onChange={handleChange}>
          <option value="activo">Activo</option>
          <option value="inactivo">Inactivo</option>
          <option value="disponible">Disponible</option>
          <option value="en_campo">En Campo</option>
        </select>
      </div>

      {message && <p className="form-message">{message}</p>}

      <button type="submit" disabled={loading}>
        {loading ? 'Creando...' : 'Crear Supervisor'}
      </button>
    </form>
  );
}
