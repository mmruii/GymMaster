import { useState, useEffect } from 'react'
import { Link }                from 'react-router-dom'
import RutinaForm              from './RutinaForm.jsx'
import ConfirmDialog           from './ConfirmDialog.jsx'
import { getEjercicios }       from '../services/ejercicios'

// ── Submodulo de ejercicio colapsable ─────────────────────────────────────────
function EjercicioItem({ ejercicio }) {
  const [open, setOpen] = useState(false)

  return (
    <div style={{
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-sm)',
      overflow: 'hidden',
      marginBottom: '.375rem',
    }}>
      {/* Cabecera colapsable */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', padding: '.5rem .875rem',
          background: 'var(--surface-2)', border: 'none', cursor: 'pointer',
          textAlign: 'left', gap: '.5rem',
        }}
      >
        <span style={{ fontWeight: 600, fontSize: '.875rem', color: 'var(--text)' }}>
          {ejercicio.nombre}
        </span>
        <span style={{ fontSize: '.75rem', color: 'var(--text-3)', flexShrink: 0 }}>
          {open ? '▲' : '▼'}
        </span>
      </button>

      {/* Detalle desplegable */}
      {open && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '.5rem', padding: '.75rem .875rem',
          background: 'var(--surface)',
          borderTop: '1px solid var(--border)',
        }}>
          <div>
            <div style={{ fontSize: '.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--text-3)', marginBottom: '.2rem' }}>Nombre</div>
            <div style={{ fontSize: '.9rem', color: 'var(--text)', fontWeight: 500 }}>{ejercicio.nombre}</div>
          </div>
          <div>
            <div style={{ fontSize: '.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--text-3)', marginBottom: '.2rem' }}>Peso</div>
            <div style={{ fontSize: '.9rem', color: 'var(--text)', fontWeight: 500 }}>{ejercicio.peso} kg</div>
          </div>
          <div>
            <div style={{ fontSize: '.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--text-3)', marginBottom: '.2rem' }}>Repeticiones</div>
            <div style={{ fontSize: '.9rem', color: 'var(--text)', fontWeight: 500 }}>{ejercicio.repeticiones}</div>
          </div>
          {ejercicio.series && (
            <div>
              <div style={{ fontSize: '.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--text-3)', marginBottom: '.2rem' }}>Series</div>
              <div style={{ fontSize: '.9rem', color: 'var(--text)', fontWeight: 500 }}>{ejercicio.series}</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Tarjeta de rutina colapsable ──────────────────────────────────────────────
export default function RutinaCard({ rutina, ownerUid, currentUid, currentRole, onUpdate, onDelete }) {
  const [open,       setOpen]       = useState(false)
  const [editing,    setEditing]    = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [ejercicios, setEjercicios] = useState([])
  const [loading,    setLoading]    = useState(false)
  const [loaded,     setLoaded]     = useState(false)

  const isOwner = currentUid === ownerUid
  const isAdmin = currentRole === 'admin'

  // Carga los ejercicios la primera vez que se expande
  useEffect(() => {
    if (!open || loaded) return
    setLoading(true)
    getEjercicios(ownerUid, rutina.id)
      .then(data => { setEjercicios(data); setLoaded(true) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [open, loaded, ownerUid, rutina.id])

  function fmtDate(ts) {
    if (!ts) return '—'
    const d = ts.toDate ? ts.toDate() : new Date(ts)
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  if (editing) return (
    <RutinaForm
      initial={{ nombre: rutina.nombre, descripcion: '' }}
      onSubmit={async data => { await onUpdate(rutina.id, data); setEditing(false) }}
      onCancel={() => setEditing(false)}
    />
  )

  return (
    <div className="card" style={{ marginBottom: '.75rem', padding: 0, overflow: 'hidden' }}>

      {/* ── Cabecera de la rutina ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '.75rem',
        padding: '1rem 1.25rem', cursor: 'pointer',
        background: open ? 'var(--surface-2)' : 'var(--surface)',
        borderBottom: open ? '1px solid var(--border)' : 'none',
        transition: 'background .15s',
      }}
        onClick={() => setOpen(o => !o)}
      >
        {/* Chevron */}
        <span style={{ fontSize: '.8rem', color: 'var(--text-3)', flexShrink: 0, transition: 'transform .2s', transform: open ? 'rotate(180deg)' : 'none' }}>▼</span>

        {/* Nombre */}
        <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)', flex: 1 }}
          onClick={e => e.stopPropagation()}>
          <Link to={`/rutinas/${rutina.id}`}
            style={{ color: 'inherit', textDecoration: 'none' }}
            onClick={e => e.stopPropagation()}
            onMouseOver={e => e.currentTarget.style.color = 'var(--accent)'}
            onMouseOut={e => e.currentTarget.style.color = 'var(--text)'}>
            {rutina.nombre}
          </Link>
        </span>

        {/* Meta + acciones */}
        <span style={{ fontSize: '.75rem', color: 'var(--text-3)', flexShrink: 0 }}>
          {fmtDate(rutina.fechaCreacion)}
        </span>
        <div className="action-row" style={{ flexShrink: 0 }} onClick={e => e.stopPropagation()}>
          {isOwner && <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>Editar</button>}
          {(isOwner || isAdmin) && (
            <button className="btn-danger-ghost btn btn-sm" onClick={() => setConfirming(true)}>Eliminar</button>
          )}
        </div>
      </div>

      {/* ── Cuerpo colapsable: ejercicios ── */}
      {open && (
        <div style={{ padding: '1rem 1.25rem' }}>
          {loading && <p className="loading" style={{ padding: '.5rem 0' }}>Cargando ejercicios…</p>}

          {!loading && ejercicios.length === 0 && (
            <p style={{ fontSize: '.875rem', color: 'var(--text-3)' }}>
              Sin ejercicios todavía.{' '}
              <Link to={`/rutinas/${rutina.id}`} style={{ color: 'var(--accent)', fontWeight: 500 }}>
                Agregar →
              </Link>
            </p>
          )}

          {ejercicios.map(ej => (
            <EjercicioItem key={ej.id} ejercicio={ej} />
          ))}

          {ejercicios.length > 0 && (
            <Link to={`/rutinas/${rutina.id}`}
              style={{ fontSize: '.8125rem', color: 'var(--accent)', fontWeight: 500, marginTop: '.5rem', display: 'inline-block' }}>
              Ver detalle completo →
            </Link>
          )}
        </div>
      )}

      {confirming && (
        <ConfirmDialog
          message={`¿Eliminar la rutina "${rutina.nombre}"? También se eliminarán sus ejercicios.`}
          onConfirm={() => { setConfirming(false); onDelete(rutina.id) }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  )
}
