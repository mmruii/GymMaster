import { useState } from 'react'

const EMPTY = { nombre: '', peso: '', repeticiones: '', series: '', orden: '' }

function validate({ nombre, peso, repeticiones, series, orden }) {
  if (!nombre.trim())                                            return 'El nombre no puede estar vacío.'
  if (peso === '' || isNaN(Number(peso)) || Number(peso) < 0)   return 'El peso debe ser un número ≥ 0.'
  if (!Number.isInteger(Number(repeticiones)) || Number(repeticiones) <= 0) return 'Las repeticiones deben ser un entero > 0.'
  if (series !== '' && (!Number.isInteger(Number(series)) || Number(series) <= 0)) return 'Las series deben ser un entero > 0.'
  if (orden  !== '' && (!Number.isInteger(Number(orden))  || Number(orden)  <= 0)) return 'El orden debe ser un entero positivo.'
  return null
}

export default function EjercicioForm({ initial = EMPTY, onSubmit, onCancel }) {
  const [f, setF] = useState({
    nombre: initial.nombre ?? '', peso: initial.peso ?? '',
    repeticiones: initial.repeticiones ?? '', series: initial.series ?? '', orden: initial.orden ?? '',
  })
  const [error,   setError]   = useState(null)
  const [loading, setLoading] = useState(false)

  const set = k => e => setF(prev => ({ ...prev, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault(); setError(null)
    const err = validate(f)
    if (err) { setError(err); return }
    const data = {
      nombre: f.nombre.trim(), peso: Number(f.peso), repeticiones: Number(f.repeticiones),
      ...(f.series !== '' ? { series: Number(f.series) } : {}),
      ...(f.orden  !== '' ? { orden:  Number(f.orden)  } : { orden: null }),
    }
    setLoading(true)
    try { await onSubmit(data) }
    catch (err) { setError(`No se pudo guardar. ${err.message}`) }
    finally { setLoading(false) }
  }

  const fields = [
    { k: 'nombre',       label: 'Nombre *',       type: 'text',   ph: 'Ej: Sentadilla' },
    { k: 'peso',         label: 'Peso (kg) *',    type: 'number', ph: '0' },
    { k: 'repeticiones', label: 'Repeticiones *', type: 'number', ph: '10' },
    { k: 'series',       label: 'Series',         type: 'number', ph: 'Opcional' },
    { k: 'orden',        label: 'Orden',          type: 'number', ph: 'Opcional' },
  ]

  return (
    <form onSubmit={handleSubmit} noValidate className="card" style={{ marginBottom: '1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
        {fields.map(({ k, label, type, ph }) => (
          <div key={k} className="form-group" style={k === 'nombre' ? { gridColumn: '1 / -1' } : {}}>
            <label className="form-label" htmlFor={`ej-${k}`}>{label}</label>
            <input id={`ej-${k}`} type={type} className="form-input" value={f[k]} onChange={set(k)} placeholder={ph} />
          </div>
        ))}
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="action-row">
        <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>{loading ? 'Guardando…' : 'Guardar'}</button>
        {onCancel && <button type="button" className="btn btn-outline btn-sm" onClick={onCancel} disabled={loading}>Cancelar</button>}
      </div>
    </form>
  )
}
