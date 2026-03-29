import { createContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../supabaseClient'

export const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Verificar sesión al cargar
  useEffect(() => {
    checkUser()
    
    // Escuchar cambios de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth event:', event)
        if (session?.user) {
          setUser(session.user)
          setError(null)
        } else {
          setUser(null)
        }
        setLoading(false)
      }
    )

    return () => {
      subscription?.unsubscribe()
    }
  }, [])

  const checkUser = async () => {
    try {
      setLoading(true)
      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error) throw error
      
      if (session?.user) {
        setUser(session.user)
        setError(null)
      } else {
        setUser(null)
      }
    } catch (err) {
      console.error('Error checking user:', err)
      setError(err.message)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = useCallback(async (email, password) => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      setUser(data.user)
      return { success: true, user: data.user }
    } catch (err) {
      const message = err.message || 'Error al iniciar sesión'
      setError(message)
      console.error('Login error:', err)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }, [])

  const signup = useCallback(async (email, password) => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) throw error

      return {
        success: true,
        message: 'Verificación enviada a tu email',
        user: data.user,
      }
    } catch (err) {
      const message = err.message || 'Error al registrarse'
      setError(message)
      console.error('Signup error:', err)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      setLoading(true)
      const { error } = await supabase.auth.signOut()

      if (error) throw error

      setUser(null)
      setError(null)
      return { success: true }
    } catch (err) {
      const message = err.message || 'Error al cerrar sesión'
      setError(message)
      console.error('Logout error:', err)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }, [])

  const value = {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
