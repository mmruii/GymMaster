import { useState } from 'react'
import { Link }      from 'react-router-dom'
import RutinaForm    from './RutinaForm.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'

export default function RutinaCard({ rutina, ownerUid, currentUid, currentRole, onUpdate, onDelete }) {
  const [editing,    setEditing]    = useState(false)
  const [confirming, setConfirming] = useState(false)
  const isOwner = currentUid === ownerUid
  const isAdmin = currentRole === 'admin'

  function fmtDate(ts) {
    if (!ts) return '—'
    const d = ts.toDate ? ts.toDate() : new Date(ts)
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  if (editing) return (
    <RutinaForm
      initial={{ nombre: rutina.nombre, descripcion: rutina.descripcion || '' }}
      onSubmit={async data => { await onUpdate(rutina.id, data); setEditing(false) }}
      onCancel={() => setEditing(false)}
    />
  )

  return (
    <div className="card" style={{ marginBottom: '.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Link to={`/rutinas/${rutina.id}`} style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)', textDecoration: 'none' }}
            onMouseOver={e => e.target.style.color = 'var(--accent)'}
            onMouseOut={e => e.target.style.color = 'var(--text)'}>
            {rutina.nombre}
          </Link>
          {rutina.descripcion && (
            <p style={{ fontSize: '.875rem', margin: '.25rem 0 0', color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {rutina.descripcion}
            </p>
          )}
          <p style={{ fontSize: '.75rem', color: 'var(--text-3)', margin: '.375rem 0 0' }}>
            Creada {fmtDate(rutina.fechaCreacion)} · Modificada {fmtDate(rutina.fechaModificacion)}
          </p>
        </div>
        <div className="action-row" style={{ flexShrink: 0 }}>
          {isOwner && <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>Editar</button>}
          {(isOwner || isAdmin) && <button className="btn-danger-ghost btn btn-sm" onClick={() => setConfirming(true)}>Eliminar</button>}
        </div>
      </div>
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
