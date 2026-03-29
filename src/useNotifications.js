import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../supabaseClient';
import { useAuth } from './useAuth';

export const useNotifications = (activeTab) => {
  const { user, isAdmin } = useAuth();
  const activeTabRef = useRef(activeTab);

  // Sincronizar la referencia mutable con el estado actual del activeTab
  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`global-notifications-${user.id}`)
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'tasks',
          filter: isAdmin ? undefined : `user_id=eq.${user.id}`
        },
        (payload) => {
          if (activeTabRef.current === 'tareas') return;
          if (payload.eventType === 'INSERT') toast.success('📋 Nueva tarea asignada');
          if (payload.eventType === 'UPDATE') toast('✏️ Una tarea fue actualizada', { icon: '✏️' });
        }
      )
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'pqr',
          filter: isAdmin ? undefined : `user_id=eq.${user.id}`
        },
        (payload) => {
          if (activeTabRef.current === 'pqr') return;
          if (payload.eventType === 'INSERT') toast.success('📝 Nuevo PQR registrado');
          if (payload.eventType === 'UPDATE') toast('🔄 Un PQR cambió de estado', { icon: '🔄' });
        }
      )
      .on(
        'postgres_changes',
        { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'supervisors',
          filter: isAdmin ? undefined : `user_id=eq.${user.id}`
        },
        () => {
          if (activeTabRef.current === 'supervisores') return;
          toast('📍 Supervisor actualizó su ubicación', { icon: '📍' });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, isAdmin]);
};