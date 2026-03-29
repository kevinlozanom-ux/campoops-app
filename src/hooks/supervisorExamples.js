// ============================================
// EJEMPLOS: USO DE LA RELACIÓN user_id ↔ supervisor
// ============================================

import { supabase } from '../supabaseClient';
import { useAuth } from '../hooks/useAuth';

// ============================================
// 1️⃣ HOOK REUTILIZABLE: useSupervisor()
// ============================================

export function useSupervisor() {
  const { user } = useAuth();
  const [supervisor, setSupervisor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    // Obtener supervisor del usuario actual
    supabase
      .from('supervisors')
      .select('*')
      .eq('user_id', user.id)
      .single()
      .then(({ data, error }) => {
        if (!error) setSupervisor(data);
        setLoading(false);
      });

    // Suscribirse a cambios en tiempo real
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
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  return { supervisor, loading };
}

// USO:
// const { supervisor, loading } = useSupervisor();
// if (loading) return <p>Cargando...</p>;
// return <p>{supervisor?.nombre}</p>;

// ============================================
// 2️⃣ CREAR SUPERVISOR AL REGISTRARSE
// ============================================

export async function createUserWithSupervisor(email, password, supervisorData) {
  try {
    // 1. Registrar usuario
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;

    const userId = authData.user.id;

    // 2. Crear perfil de supervisor automáticamente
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

// USO:
// const { user, supervisor } = await createUserWithSupervisor(
//   'nuevo@example.com',
//   'password123',
//   { nombre: 'Carlos', sector: 'Noreste', telefono: '3101234567' }
// );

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
  // Retorna: { id, nombre, email, sector, auth_email, auth_created_at, ... }
}

// ============================================
// 4️⃣ ACTUALIZAR UBICACIÓN EN TIEMPO REAL
// ============================================

export async function updateSupervisorLocation(lat, lng) {
  const { data: { user } } = await supabase.auth.getUser();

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

// USO (en componente Mapa):
// navigator.geolocation.watchPosition(({ coords }) => {
//   updateSupervisorLocation(coords.latitude, coords.longitude);
// });

// ============================================
// 5️⃣ CAMBIAR ESTADO DEL SUPERVISOR
// ============================================

export async function updateSupervisorStatus(newStatus) {
  const { data: { user } } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('supervisors')
    .update({ estado: newStatus })
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// USO:
// await updateSupervisorStatus('en_campo');
// await updateSupervisorStatus('disponible');

// ============================================
// 6️⃣ OBTENER SUPERVISOR ACTUAL EN COMPONENTE
// ============================================

import { useState, useEffect } from 'react';

export function MiPerfilSupervisor() {
  const { user } = useAuth();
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
  const { data: { user } } = await supabase.auth.getUser();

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

// USO (en rutas protegidas):
// <ProtectedRoute requiredCheck={requireSupervisor} component={Mapa} />

// ============================================
// 8️⃣ LISTAR TODOS MIS SUPERVISORES (ADMIN)
// ============================================

export async function getAllSupervisorsForAdmin() {
  // Solo funciona con service_role (desde backend)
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
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Usuario no autenticado');

  try {
    // El DELETE CASCADE en la FK elimina automáticamente el supervisor
    // Pero podemos hacerlo explícitamente primero:
    await supabase
      .from('supervisors')
      .delete()
      .eq('user_id', user.id);

    // Luego eliminar cuenta de auth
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
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Usuario no autenticado');

  // Actualizar email en supervisor también
  const { data, error } = await supabase
    .from('supervisors')
    .update({ email: newEmail })
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// USO:
// await syncAuthChangesToSupervisor('newemail@example.com');
