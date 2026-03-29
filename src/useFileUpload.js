import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from './useAuth'

export const useFileUpload = () => {
  const { user } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)

  const uploadFile = async (file, tabla, recordId) => {
    if (!user) return null
    setUploading(true)
    setError(null)

    // Validaciones de cliente
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setError('Tipo de archivo no permitido (solo JPG, PNG, WEBP)')
      setUploading(false)
      return null
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('El archivo excede los 5MB permitidos')
      setUploading(false)
      return null
    }

    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
    const path = `${user.id}/${tabla}/${recordId}/${fileName}`

    try {
      const { error: uploadError } = await supabase.storage
        .from('evidencias')
        .upload(path, file)

      if (uploadError) throw uploadError

      // Retornar el path para guardarlo o usarlo
      return path
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setUploading(false)
    }
  }

  const getFiles = async (tabla, recordId, ownerId) => {
    // ownerId es necesario para que el Admin pueda ver carpetas de otros
    const targetUserId = ownerId || user?.id
    if (!targetUserId) return []
    
    const folderPath = `${targetUserId}/${tabla}/${recordId}`
    
    try {
      const { data, error: listError } = await supabase.storage
        .from('evidencias')
        .list(folderPath)

      if (listError) throw listError
      if (!data || data.length === 0) return []

      const paths = data.map(f => `${folderPath}/${f.name}`)
      const { data: urls, error: urlError } = await supabase.storage
        .from('evidencias')
        .createSignedUrls(paths, 3600) // URL válida por 1 hora

      if (urlError) throw urlError

      return urls.map((u, i) => ({
        name: data[i].name,
        path: paths[i],
        url: u.signedUrl
      }))
    } catch (err) {
      console.error('Error obteniendo archivos:', err)
      return []
    }
  }

  const deleteFile = async (path) => {
    const { error } = await supabase.storage.from('evidencias').remove([path])
    return !error
  }

  return { uploadFile, getFiles, deleteFile, uploading, error }
}