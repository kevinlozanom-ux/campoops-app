import { useState, useEffect } from 'react'
import { useFileUpload } from '../hooks/useFileUpload'

export default function FileUpload({ tabla, recordId, ownerId }) {
  const { uploadFile, getFiles, deleteFile, uploading, error: uploadError } = useFileUpload()
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)

  const loadFiles = async () => {
    setLoading(true)
    const data = await getFiles(tabla, recordId, ownerId)
    setFiles(data)
    setLoading(false)
  }

  useEffect(() => { loadFiles() }, [recordId])

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const path = await uploadFile(file, tabla, recordId)
    if (path) loadFiles()
  }

  const handleDelete = async (path) => {
    if (!confirm('¿Eliminar esta evidencia?')) return
    const success = await deleteFile(path)
    if (success) loadFiles()
  }

  return (
    <div className="file-upload-section" style={{ marginTop: '15px', padding: '15px', background: '#f9f9f9', borderRadius: '8px', border: '1px dashed #ccc' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <h5 style={{ margin: 0 }}>📸 Evidencias Fotográficas</h5>
        <label className="action-btn" style={{ cursor: 'pointer', fontSize: '12px' }}>
          {uploading ? '⌛ Subiendo...' : '📎 Adjuntar Foto'}
          <input type="file" onChange={handleUpload} hidden accept="image/*" disabled={uploading} />
        </label>
      </div>

      {uploadError && <p style={{ color: 'red', fontSize: '12px' }}>{uploadError}</p>}
      {uploading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', fontSize: '12px', color: '#667eea' }}>
          <div className="spinner-small"></div>
          <span>⌛ Subiendo imagen...</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '10px' }}>
        {loading ? <p style={{ fontSize: '12px', color: '#666' }}>Cargando...</p> : 
         files.length === 0 ? <p style={{ fontSize: '11px', color: '#999' }}>Sin fotos adjuntas</p> : 
         files.map(file => (
          <div key={file.path} style={{ position: 'relative', width: '80px', height: '80px' }}>
            <img 
              src={file.url} 
              alt="Evidencia" 
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px', cursor: 'zoom-in' }} 
              onClick={() => window.open(file.url, '_blank')}
            />
            <button 
              onClick={() => handleDelete(file.path)}
              style={{ 
                position: 'absolute', top: '-5px', right: '-5px', background: '#dc3545', 
                color: 'white', border: 'none', borderRadius: '50%', width: '20px', 
                height: '20px', fontSize: '10px', cursor: 'pointer' 
              }}
            >✕</button>
          </div>
        ))}
      </div>

      <style>{`
        .spinner-small {
          width: 14px;
          height: 14px;
          border: 2px solid #eee;
          border-top: 2px solid #667eea;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}