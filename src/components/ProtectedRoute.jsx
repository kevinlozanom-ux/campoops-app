import { useAuth } from '../hooks/useAuth'
import Login from './Login'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Cargando...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Login />
  }

  return children
}
