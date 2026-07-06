import { useState } from 'react'

/**
 * Formulario reutilizable para crear y editar rutinas.
 *
 * @param {{ initial?: {nombre:string, descripcion:string}, onSubmit: Function, onCancel?: Function }} props
 */
export default function RutinaForm({ initial = { nombre: '', descripcion: '' }, onSubmit, onCancel }) {
  const [nombre,      setNombre]      = useState(initial.nombre)
  const [descripcion, setDescripcion] = useState(initial.descripcion)
  const [error,       setError]       = useState(null)
  const [loading,     setLoading]     = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (!nombre.trim()) {
      setError('El nombre no puede estar vacío.')
      return
    }

    setLoading(true)
    try {
      await onSubmit({ nombre: nombre.trim(), descripcion: descripcion.trim() })
    } catch (err) {
      setError(`No se pudo guardar la rutina. ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ marginBottom: '1.5rem' }}>
      <div style={{ marginBottom: '0.75rem' }}>
        <label htmlFor="rutina-nombre">Nombre *</label><br />
        <input
          id="rutina-nombre"
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          style={{ width: '100%', padding: '0.4rem', marginTop: '0.25rem' }}
          required
        />
      </div>
      <div style={{ marginBottom: '0.75rem' }}>
        <label htmlFor="rutina-desc">Descripción</label><br />
        <textarea
          id="rutina-desc"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          rows={3}
          style={{ width: '100%', padding: '0.4rem', marginTop: '0.25rem' }}
        />
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button type="submit" disabled={loading}>
          {loading ? 'Guardando…' : 'Guardar'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={loading}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
