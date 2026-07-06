import { useState } from 'react'

const EMPTY = { nombre: '', peso: '', repeticiones: '', series: '', orden: '' }

function validate({ nombre, peso, repeticiones, series, orden }) {
  if (!nombre.trim())                         return 'El nombre no puede estar vacío.'
  if (peso === '' || isNaN(Number(peso)) || Number(peso) < 0)
                                              return 'El peso debe ser un número mayor o igual a 0.'
  if (!Number.isInteger(Number(repeticiones)) || Number(repeticiones) <= 0)
                                              return 'Las repeticiones deben ser un número entero mayor a 0.'
  if (series !== '' && (!Number.isInteger(Number(series)) || Number(series) <= 0))
                                              return 'Las series deben ser un entero mayor a 0.'
  if (orden  !== '' && (!Number.isInteger(Number(orden))  || Number(orden)  <= 0))
                                              return 'El orden debe ser un entero positivo.'
  return null
}

/**
 * @param {{ initial?: object, onSubmit: Function, onCancel?: Function }} props
 */
export default function EjercicioForm({ initial = EMPTY, onSubmit, onCancel }) {
  const [fields,  setFields]  = useState({
    nombre:       initial.nombre       ?? '',
    peso:         initial.peso         ?? '',
    repeticiones: initial.repeticiones ?? '',
    series:       initial.series       ?? '',
    orden:        initial.orden        ?? '',
  })
  const [error,   setError]   = useState(null)
  const [loading, setLoading] = useState(false)

  function set(key) {
    return (e) => setFields((f) => ({ ...f, [key]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    const err = validate(fields)
    if (err) { setError(err); return }

    const data = {
      nombre:       fields.nombre.trim(),
      peso:         Number(fields.peso),
      repeticiones: Number(fields.repeticiones),
      ...(fields.series !== '' ? { series: Number(fields.series) } : {}),
      ...(fields.orden  !== '' ? { orden:  Number(fields.orden)  } : { orden: null }),
    }

    setLoading(true)
    try {
      await onSubmit(data)
    } catch (err) {
      setError(`No se pudo guardar el ejercicio. ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ marginBottom: '1rem' }}>
      {[
        { key: 'nombre',       label: 'Nombre *',       type: 'text',   placeholder: '' },
        { key: 'peso',         label: 'Peso (kg) *',    type: 'number', placeholder: '0' },
        { key: 'repeticiones', label: 'Repeticiones *', type: 'number', placeholder: '10' },
        { key: 'series',       label: 'Series',         type: 'number', placeholder: '' },
        { key: 'orden',        label: 'Orden',          type: 'number', placeholder: '' },
      ].map(({ key, label, type, placeholder }) => (
        <div key={key} style={{ marginBottom: '0.6rem' }}>
          <label htmlFor={`ej-${key}`}>{label}</label><br />
          <input
            id={`ej-${key}`}
            type={type}
            value={fields[key]}
            onChange={set(key)}
            placeholder={placeholder}
            style={{ width: '100%', padding: '0.35rem', marginTop: '0.2rem' }}
          />
        </div>
      ))}

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
        <button type="submit" disabled={loading}>
          {loading ? 'Guardando…' : 'Guardar'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={loading}>Cancelar</button>
        )}
      </div>
    </form>
  )
}
