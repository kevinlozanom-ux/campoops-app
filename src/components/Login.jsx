import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import '../styles/Login.css'

export default function Login() {
  const { login, signup, loading, error } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('login') // 'login' o 'signup'
  const [message, setMessage] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!email || !password) {
      setMessage('Por favor completa todos los campos')
      return
    }

    const result = await login(email, password)
    if (!result.success) {
      setMessage(result.error)
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!email || !password) {
      setMessage('Por favor completa todos los campos')
      return
    }

    if (password.length < 6) {
      setMessage('La contraseña debe tener al menos 6 caracteres')
      return
    }

    const result = await signup(email, password)
    if (result.success) {
      setMessage('¡Registrado! Verifica tu email para confirmar')
      setEmail('')
      setPassword('')
      setMode('login')
    } else {
      setMessage(result.error)
    }
  }

  const handleSubmit = (e) => {
    if (mode === 'login') {
      handleLogin(e)
    } else {
      handleSignup(e)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>📱 Campoops</h1>
          <p>Plataforma de Gestión de Supervisores</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}
          {message && <div className="info-message">{message}</div>}

          <button
            type="submit"
            disabled={loading}
            className="submit-btn"
          >
            {loading ? 'Cargando...' : mode === 'login' ? 'Iniciar Sesión' : 'Registrarse'}
          </button>
        </form>

        <div className="login-footer">
          <p>
            {mode === 'login' ? (
              <>
                ¿No tienes cuenta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup')
                    setMessage('')
                    setError('')
                  }}
                  className="toggle-mode"
                >
                  Registrate aquí
                </button>
              </>
            ) : (
              <>
                ¿Ya tienes cuenta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setMessage('')
                    setError('')
                  }}
                  className="toggle-mode"
                >
                  Inicia sesión aquí
                </button>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="login-info">
        <h3>Demo</h3>
        <p>Email: <code>demo@example.com</code></p>
        <p>Contraseña: <code>demo123456</code></p>
      </div>
    </div>
  )
}
