import { useState, useEffect, useRef, useCallback } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../hooks/useAuth'
import '../styles/Chat.css'

export default function Chat() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchMessages = useCallback(async () => {
    if (!user?.id) return

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('user_id', user.id) // Filtro de seguridad obligatorio
        .limit(100)
        .order('created_at', { ascending: true })

      if (error) throw error
      setMessages(data || [])
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  useEffect(() => {
    if (!user?.id) return

    const channel = supabase
      .channel(`chat_${user.id}`)
      .on(
        'postgres_changes',
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'messages',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user?.id]) // Eliminada dependencia de fetchMessages para evitar re-suscripciones

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!text.trim()) return

    const optimisticText = text.trim()
    const tempId = Date.now()
    const optimisticMessage = {
      id: tempId,
      text: optimisticText,
      from_id: user.id,
      to_id: 'group',
      user_id: user.id,
      usuario: user.email,
      created_at: new Date().toISOString()
    }

    // Actualización inmediata del estado local
    setMessages((prev) => [...prev, optimisticMessage])
    setText('')

    try {
      const { error } = await supabase.from('messages').insert([
        {
          text: optimisticText,
          from_id: user.id,
          to_id: 'group',
          user_id: user.id,
          usuario: user.email,
          created_at: optimisticMessage.created_at
        }
      ])

      if (error) throw error
    } catch (err) {
      setError(err.message)
      // Rollback en caso de error: filtramos el mensaje temporal y restauramos el texto
      setMessages((prev) => prev.filter((m) => m.id !== tempId))
      setText(optimisticText)
    }
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>💬 Chat</h2>
      </div>

      {error && (
        <div className="error-message">
          ❌ Error: {error}
        </div>
      )}

      {loading && messages.length === 0 ? (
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
                  msg.user_id === user.id ? 'sent' : 'received'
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
              <div className="message-content">{msg.text || msg.contenido}</div>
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
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !text.trim()}>
          Enviar
        </button>
      </form>
    </div>
  )
}
