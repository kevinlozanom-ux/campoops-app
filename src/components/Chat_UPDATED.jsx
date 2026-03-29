import { useState, useEffect, useRef } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../hooks/useAuth'
import '../styles/Chat.css'

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)
  const { user } = useAuth()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (user?.id) {
      fetchMessages()
      subscribeToMessages()
    }

    return () => {
      supabase.channel('messages').unsubscribe()
    }
  }, [user?.id])

  const fetchMessages = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('user_id', user.id) // ← Filtrar por usuario autenticado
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
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'messages',
          filter: `user_id=eq.${user.id}` // ← Filtrar por usuario
        },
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
          contenido: inputValue.trim(),
          usuario: user.email,
          user_id: user.id, // ← Guardar automáticamente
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

  if (loading) {
    return (
      <div className="chat-container">
        <div className="loading-state">
          <p>⏳ Cargando mensajes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {error && (
          <div className="error-banner">
            ❌ Error: {error}
          </div>
        )}

        {messages.length === 0 ? (
          <div className="empty-state">
            <p>📭 No hay mensajes aún</p>
            <p>Escribe tu primer mensaje abajo</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`message ${
                msg.user_id === user.id ? 'sent' : 'received'
              }`}
            >
              <div className="message-header">
                <strong>{msg.usuario}</strong>
                <small>
                  {new Date(msg.created_at).toLocaleTimeString('es-CO', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </small>
              </div>
              <div className="message-content">{msg.contenido}</div>
            </div>
          ))
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} className="chat-form">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Escribe tu mensaje..."
          disabled={loading}
        />
        <button type="submit" disabled={loading}>
          Enviar
        </button>
      </form>
    </div>
  )
}
