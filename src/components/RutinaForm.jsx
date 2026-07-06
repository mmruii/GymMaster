import { useState } from 'react'

export default function RutinaForm({ initial = { nombre: '', descripcion: '' }, onSubmit, onCancel }) {
  const [nombre,      setNombre]      = useState(initial.nombre)
  const [descripcion, setDescripcion] = useState(initial.descripcion)
  const [error,       setError]       = useState(null)
  const [loading,     setLoading]     = useState(false)

  async function handleSubmit(e) {
    e.preventDefault(); setError(null)
    if (!nombre.trim()) { setError('El nombre no puede estar vacío.'); return }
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
    <form onSubmit={handleSubmit} noValidate className="card" style={{ marginBottom: '1rem' }}>
      <div className="form-group">
        <label className="form-label" htmlFor="r-nombre">Nombre *</label>
        <input id="r-nombre" type="text" className="form-input" value={nombre}
          onChange={e => setNombre(e.target.value)} placeholder="Ej: Día de piernas" />
      </div>
      <div className="form-group" style={{ marginBottom: '1rem' }}>
        <label className="form-label" htmlFor="r-desc">Descripción</label>
        <textarea id="r-desc" className="form-input" value={descripcion}
          onChange={e => setDescripcion(e.target.value)} placeholder="Descripción opcional…" />
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="action-row">
        <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
          {loading ? 'Guardando…' : 'Guardar'}
        </button>
        {onCancel && <button type="button" className="btn btn-outline btn-sm" onClick={onCancel} disabled={loading}>Cancelar</button>}
      </div>
    </form>
  )
}
