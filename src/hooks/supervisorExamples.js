import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from './useAuth';

// ============================================
// EJEMPLOS: USO DE LA RELACIÓN user_id ↔ supervisor
// ============================================

// ============================================
// 1️⃣ HOOK REUTILIZABLE: useSupervisor()
// ============================================

export function useSupervisor() {
  const { user } = useAuth();
  const [supervisor, setSupervisor] = useState(null);
  const [loading, setLoading] = useState(Boolean(user?.id));

  useEffect(() => {
    let isMounted = true;

    if (!user?.id) {
      setSupervisor(null);
      setLoading(false);
      return undefined;
    }

    setLoading(true);

    const fetchSupervisor = async () => {
      const { data, error } = await supabase
        .from('supervisors')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!isMounted) return;

      if (!error) {
        setSupervisor(data);
      }

      setLoading(false);
    };

    fetchSupervisor();

    const channel = supabase
      .channel(`supervisor:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'supervisors',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            setSupervisor(payload.new);
          } else if (payload.eventType === 'DELETE') {
            setSupervisor(null);
          }
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  return { supervisor, loading };
}

// ============================================
// 2️⃣ CREAR SUPERVISOR AL REGISTRARSE
// ============================================

export async function createUserWithSupervisor(email, password, supervisorData) {
  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;

    const userId = authData.user.id;

    const { data, error: supervisorError } = await supabase
      .from('supervisors')
      .insert([
        {
          user_id: userId,
          nombre: supervisorData.nombre,
          email: supervisorData.email || email,
          sector: supervisorData.sector,
          telefono: supervisorData.telefono,
          estado: supervisorData.estado || 'activo',
        },
      ])
      .select()
      .single();

    if (supervisorError) throw supervisorError;

    return { user: authData.user, supervisor: data };
  } catch (err) {
    console.error('Error:', err);
    throw err;
  }
}

// ============================================
// 3️⃣ OBTENER SUPERVISOR CON DATOS DE AUTH
// ============================================

export async function getSupervisorWithAuth(userId) {
  const { data, error } = await supabase
    .from('supervisors_with_user')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) throw error;
  return data;
}

// ============================================
// 4️⃣ ACTUALIZAR UBICACIÓN EN TIEMPO REAL
// ============================================

export async function updateSupervisorLocation(lat, lng) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error('Usuario no autenticado');

  const { data, error } = await supabase
    .from('supervisors')
    .update({ ubicacion: { lat, lng } })
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================
// 5️⃣ CAMBIAR ESTADO DEL SUPERVISOR
// ============================================

export async function updateSupervisorStatus(newStatus) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('supervisors')
    .update({ estado: newStatus })
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================
// 6️⃣ OBTENER SUPERVISOR ACTUAL EN COMPONENTE
// ============================================

export function MiPerfilSupervisor() {
  const { supervisor, loading } = useSupervisor();

  if (loading) return <p>Cargando perfil...</p>;

  if (!supervisor) {
    return <p>No tienes perfil de supervisor creado</p>;
  }

  return (
    <div>
      <h2>{supervisor.nombre}</h2>
      <p>Estado: {supervisor.estado}</p>
      <p>Sector: {supervisor.sector}</p>
      {supervisor.ubicacion && (
        <p>
          Ubicación: {supervisor.ubicacion.lat}, {supervisor.ubicacion.lng}
        </p>
      )}
    </div>
  );
}

// ============================================
// 7️⃣ VALIDAR QUE USUARIO TENGA SUPERVISOR
// ============================================

export async function requireSupervisor() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error('Usuario no autenticado');

  const { data, error } = await supabase
    .from('supervisors')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (error || !data) {
    throw new Error('Debes crear tu perfil de supervisor antes');
  }

  return true;
}

// ============================================
// 8️⃣ LISTAR TODOS MIS SUPERVISORES (ADMIN)
// ============================================

export async function getAllSupervisorsForAdmin() {
  const { data, error } = await supabase
    .from('supervisors_with_user')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

// ============================================
// 9️⃣ ELIMINAR USUARIO Y SUPERVISOR (CASCADE)
// ============================================

export async function deleteUserAndSupervisor() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error('Usuario no autenticado');

  try {
    await supabase.from('supervisors').delete().eq('user_id', user.id);

    const { error } = await supabase.auth.admin.deleteUser(user.id);

    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Error:', err);
    throw err;
  }
}

// ============================================
// 🔟 SINCRONIZAR CAMBIOS DE AUTH A SUPERVISOR
// ============================================

export async function syncAuthChangesToSupervisor(newEmail) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error('Usuario no autenticado');

  const { data, error } = await supabase
    .from('supervisors')
    .update({ email: newEmail })
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}
