import { useState } from 'react'
import EjercicioForm  from './EjercicioForm.jsx'
import ConfirmDialog  from './ConfirmDialog.jsx'

export default function EjercicioCard({ ejercicio, ownerUid, currentUid, currentRole, onUpdate, onDelete }) {
  const [editing,    setEditing]    = useState(false)
  const [confirming, setConfirming] = useState(false)
  const isOwner = currentUid === ownerUid

  if (editing) return (
    <EjercicioForm initial={ejercicio}
      onSubmit={async data => { await onUpdate(ejercicio.id, data); setEditing(false) }}
      onCancel={() => setEditing(false)} />
  )

  return (
    <div className="card" style={{ marginBottom: '.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <span style={{ fontWeight: 600 }}>{ejercicio.nombre}</span>
          <span style={{ fontSize: '.875rem', color: 'var(--text-3)', marginLeft: '.75rem' }}>
            {ejercicio.peso} kg × {ejercicio.repeticiones} reps
            {ejercicio.series ? ` × ${ejercicio.series} series` : ''}
            {ejercicio.orden != null ? <span className="badge badge-purple" style={{ marginLeft: '.5rem' }}>#{ejercicio.orden}</span> : null}
          </span>
        </div>
        {isOwner && (
          <div className="action-row" style={{ flexShrink: 0 }}>
            <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>Editar</button>
            <button className="btn-danger-ghost btn btn-sm" onClick={() => setConfirming(true)}>Eliminar</button>
          </div>
        )}
      </div>
      {confirming && (
        <ConfirmDialog message={`¿Eliminar el ejercicio "${ejercicio.nombre}"?`}
          onConfirm={() => { setConfirming(false); onDelete(ejercicio.id) }}
          onCancel={() => setConfirming(false)} />
      )}
    </div>
  )
}
