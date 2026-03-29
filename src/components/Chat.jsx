import { useState, useEffect, useRef } from 'react'
import { supabase } from '../supabaseClient'
import '../styles/Chat.css'

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [username, setUsername] = useState('')
  const [usernameSet, setUsernameSet] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (!usernameSet) return

    fetchMessages()
    subscribeToMessages()

    return () => {
      supabase.channel('messages').unsubscribe()
    }
  }, [usernameSet])

  const fetchMessages = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true })

      if (error) throw error
      setMessages(data || [])
    } catch (err) {
      setError(err.message)
      console.error('Error cargando mensajes:', err)
    } finally {
      setLoading(false)
    }
  }

  const subscribeToMessages = () => {
    supabase
      .channel('messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          setMessages((prev) => [...prev, payload.new])
        }
      )
      .subscribe()
  }

  const sendMessage = async (e) => {
    e.preventDefault()

    if (!inputValue.trim()) return

    try {
      const { error } = await supabase.from('messages').insert([
        {
          usuario: username,
          contenido: inputValue.trim(),
          created_at: new Date().toISOString(),
        },
      ])

      if (error) throw error

      setInputValue('')
    } catch (err) {
      setError(err.message)
      console.error('Error enviando mensaje:', err)
    }
  }

  const handleSetUsername = (e) => {
    e.preventDefault()
    if (username.trim()) {
      setUsernameSet(true)
    }
  }

  if (!usernameSet) {
    return (
      <div className="chat-container">
        <div className="username-form">
          <h2>Bienvenido al Chat</h2>
          <form onSubmit={handleSetUsername}>
            <input
              type="text"
              placeholder="Ingresa tu nombre"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              maxLength={30}
            />
            <button type="submit">Entrar</button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>💬 Chat</h2>
        <div className="user-info">
          <span className="username-badge">{username}</span>
          <button
            className="btn-logout"
            onClick={() => setUsernameSet(false)}
          >
            Salir
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          ❌ Error: {error}
        </div>
      )}

      {loading ? (
        <div className="messages-container loading">
          <p>Cargando mensajes...</p>
        </div>
      ) : (
        <div className="messages-container">
          {messages.length === 0 ? (
            <div className="no-messages">
              <p>No hay mensajes aún. ¡Sé el primero en escribir!</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`message ${
                  msg.usuario === username ? 'sent' : 'received'
                }`}
              >
                <div className="message-header">
                  <strong>{msg.usuario}</strong>
                  <span className="time">
                    {new Date(msg.created_at).toLocaleTimeString('es-CO', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="message-content">{msg.contenido}</div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      <form onSubmit={sendMessage} className="message-form">
        <input
          type="text"
          placeholder="Escribe tu mensaje..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !inputValue.trim()}>
          Enviar
        </button>
      </form>
    </div>
  )
}
