import { useState } from 'react'
import EjercicioForm  from './EjercicioForm.jsx'
import ConfirmDialog  from './ConfirmDialog.jsx'

/**
 * @param {{
 *   ejercicio: object,
 *   ownerUid: string,
 *   currentUid: string,
 *   currentRole: string,
 *   onUpdate: Function,
 *   onDelete: Function,
 * }} props
 */
export default function EjercicioCard({ ejercicio, ownerUid, currentUid, currentRole, onUpdate, onDelete }) {
  const [editing,    setEditing]    = useState(false)
  const [confirming, setConfirming] = useState(false)

  const isOwner = currentUid === ownerUid
  // Admin solo lee ejercicios ajenos; puede editar/eliminar los propios
  const canEdit   = isOwner
  const canDelete = isOwner

  return (
    <div style={{
      border: '1px solid #e0e0e0', borderRadius: '6px',
      padding: '0.75rem', marginBottom: '0.5rem',
    }}>
      {editing ? (
        <EjercicioForm
          initial={ejercicio}
          onSubmit={async (data) => { await onUpdate(ejercicio.id, data); setEditing(false) }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          <strong>{ejercicio.nombre}</strong>
          <span style={{ marginLeft: '0.75rem', color: '#555' }}>
            {ejercicio.peso} kg &times; {ejercicio.repeticiones} reps
            {ejercicio.series ? ` × ${ejercicio.series} series` : ''}
            {ejercicio.orden != null ? ` | #${ejercicio.orden}` : ''}
          </span>

          <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
            {canEdit   && <button onClick={() => setEditing(true)}>Editar</button>}
            {canDelete && <button onClick={() => setConfirming(true)} style={{ color: '#c0392b' }}>Eliminar</button>}
          </div>
        </>
      )}

      {confirming && (
        <ConfirmDialog
          message={`¿Eliminar el ejercicio "${ejercicio.nombre}"?`}
          onConfirm={() => { setConfirming(false); onDelete(ejercicio.id) }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  )
}
