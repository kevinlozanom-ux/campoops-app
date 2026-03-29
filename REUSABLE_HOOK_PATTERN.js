// ============================================
// PATRÓN REUTILIZABLE PARA TODOS LOS COMPONENTES
// ============================================

import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../hooks/useAuth'

/**
 * Hook reutilizable para cualquier tabla con user_id
 * 
 * Uso:
 * const { data, loading, error, create, subscribe } = useUserData('tabla_name')
 */
export function useUserData(tableName) {
  const { user } = useAuth()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Cargar datos del usuario
  const fetchData = async (filters = {}) => {
    if (!user?.id) return

    try {
      setLoading(true)
      let query = supabase
        .from(tableName)
        .select('*')
        .eq('user_id', user.id)

      // Aplicar filtros adicionales
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'todos') {
          query = query.eq(key, value)
        }
      })

      const { data: result, error } = await query

      if (error) throw error
      setData(result || [])
    } catch (err) {
      setError(err.message)
      console.error(`Error fetching ${tableName}:`, err)
    } finally {
      setLoading(false)
    }
  }

  // Suscribirse a cambios en tiempo real
  const subscribe = (channelName = tableName) => {
    if (!user?.id) return

    supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: tableName,
          filter: `user_id=eq.${user.id}` // Filtro importante
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setData(prev => [...prev, payload.new])
          } else if (payload.eventType === 'DELETE') {
            setData(prev => prev.filter(item => item.id !== payload.old.id))
          } else if (payload.eventType === 'UPDATE') {
            setData(prev => prev.map(item =>
              item.id === payload.new.id ? payload.new : item
            ))
          }
        }
      )
      .subscribe()

    return () => supabase.channel(channelName).unsubscribe()
  }

  // Crear nuevo registro
  const create = async (record) => {
    if (!user?.id) {
      throw new Error('Usuario no autenticado')
    }

    try {
      const { error } = await supabase
        .from(tableName)
        .insert([
          {
            ...record,
            user_id: user.id  // ✅ AUTOMÁTICO
          }
        ])

      if (error) throw error
      await fetchData()
      return { success: true }
    } catch (err) {
      console.error(`Error creating ${tableName}:`, err)
      return { success: false, error: err.message }
    }
  }

  // Actualizar registro
  const update = async (id, updates) => {
    try {
      const { error } = await supabase
        .from(tableName)
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)  // Asure que pertenece al usuario

      if (error) throw error
      await fetchData()
      return { success: true }
    } catch (err) {
      console.error(`Error updating ${tableName}:`, err)
      return { success: false, error: err.message }
    }
  }

  // Eliminar registro
  const delete_ = async (id) => {
    try {
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)  // Asegura que pertenece al usuario

      if (error) throw error
      await fetchData()
      return { success: true }
    } catch (err) {
      console.error(`Error deleting ${tableName}:`, err)
      return { success: false, error: err.message }
    }
  }

  // Cargar datos y suscribirse cuando user está disponible
  useEffect(() => {
    if (user?.id) {
      fetchData()
      const unsubscribe = subscribe()
      return unsubscribe
    }
  }, [user?.id])

  return {
    data,
    loading,
    error,
    fetchData,
    create,
    update,
    delete: delete_,
    subscribe,
  }
}

// ============================================
// EJEMPLO DE USO EN UN COMPONENTE
// ============================================

/**
 * Ejemplo: Crear un componente para cualquier tabla
 */

export default function GenericTable() {
  const { data: supervisores, loading, error, create, delete: deleteSup } = useUserData('supervisors')
  const [nombre, setNombre] = useState('')

  const handleCreate = async (e) => {
    e.preventDefault()
    const result = await create({ nombre, sector: 'Default' })
    if (result.success) {
      setNombre('')
    } else {
      alert(`Error: ${result.error}`)
    }
  }

  const handleDelete = async (id) => {
    if (confirm('¿Eliminar?')) {
      const result = await delete(id)
      if (!result.success) {
        alert(`Error: ${result.error}`)
      }
    }
  }

  if (loading) return <p>Cargando...</p>
  if (error) return <p>Error: {error}</p>

  return (
    <div>
      <h2>Supervisores ({supervisores.length})</h2>

      <form onSubmit={handleCreate}>
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Nombre"
          required
        />
        <button type="submit">Crear</button>
      </form>

      <ul>
        {supervisores.map(sup => (
          <li key={sup.id}>
            {sup.nombre}
            <button onClick={() => handleDelete(sup.id)}>Eliminar</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ============================================
// CASOS DE USO DEL HOOK
// ============================================

/*

1. SUPERVISORES:
   const { data: supervisores, create, update, delete: deleteSup } = useUserData('supervisors')

2. TAREAS:
   const { data: tareas, create, update, delete: deleteTarea } = useUserData('tasks')

3. PQR:
   const { data: pqrs, create, update, delete: deletePQR } = useUserData('pqr')

4. MENSAJES:
   const { data: messages, create, delete: deleteMsg } = useUserData('messages')

5. CON FILTROS:
   const { data, fetchData } = useUserData('supervisors')
   
   // Filtrar por status
   useEffect(() => {
     fetchData({ status: 'activo' })
   }, [])

*/
