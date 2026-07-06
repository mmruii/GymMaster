import { useState } from 'react'
import { Link }       from 'react-router-dom'
import RutinaForm     from './RutinaForm.jsx'
import ConfirmDialog  from './ConfirmDialog.jsx'

/**
 * @param {{
 *   rutina: object,
 *   ownerUid: string,
 *   currentUid: string,
 *   currentRole: string,
 *   onUpdate: Function,
 *   onDelete: Function,
 * }} props
 */
export default function RutinaCard({ rutina, ownerUid, currentUid, currentRole, onUpdate, onDelete }) {
  const [editing,    setEditing]    = useState(false)
  const [confirming, setConfirming] = useState(false)

  const isOwner = currentUid === ownerUid
  const isAdmin = currentRole === 'admin'

  function formatDate(ts) {
    if (!ts) return '—'
    const d = ts.toDate ? ts.toDate() : new Date(ts)
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  return (
    <div style={{
      border: '1px solid #ddd', borderRadius: '8px', padding: '1rem',
      marginBottom: '0.75rem',
    }}>
      {editing ? (
        <RutinaForm
          initial={{ nombre: rutina.nombre, descripcion: rutina.descripcion || '' }}
          onSubmit={async (data) => { await onUpdate(rutina.id, data); setEditing(false) }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          <h3 style={{ margin: '0 0 0.25rem' }}>
            <Link to={`/rutinas/${rutina.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              {rutina.nombre}
            </Link>
          </h3>
          {rutina.descripcion && <p style={{ margin: '0 0 0.5rem', color: '#555' }}>{rutina.descripcion}</p>}
          <small style={{ color: '#888' }}>
            Creada: {formatDate(rutina.fechaCreacion)}
            {' · '}
            Modificada: {formatDate(rutina.fechaModificacion)}
          </small>

          <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
            {/* Botón Editar solo para el propietario */}
            {isOwner && (
              <button onClick={() => setEditing(true)}>Editar</button>
            )}
            {/* Botón Eliminar para propietario o admin */}
            {(isOwner || isAdmin) && (
              <button
                onClick={() => setConfirming(true)}
                style={{ color: '#c0392b' }}
              >
                Eliminar
              </button>
            )}
          </div>
        </>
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
