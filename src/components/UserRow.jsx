import { useState }  from 'react'
import { useNavigate } from 'react-router-dom'
import ConfirmDialog   from './ConfirmDialog.jsx'

function fmtDate(ts) {
  if (!ts) return '—'
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export default function UserRow({ usuario, currentUid, onRoleChange }) {
  const navigate   = useNavigate()
  const [conf, setConf] = useState(false)
  const [load, setLoad] = useState(false)
  const isSelf   = usuario.uid === currentUid
  const newRole  = usuario.rol === 'admin' ? 'usuario' : 'admin'

  async function handleConfirm() {
    setConf(false); setLoad(true)
    try { await onRoleChange(usuario.uid, newRole) }
    finally { setLoad(false) }
  }

  return (
    <tr>
      <td>{usuario.email}</td>
      <td>
        <span className={`badge ${usuario.rol === 'admin' ? 'badge-red' : 'badge-purple'}`}>
          {usuario.rol}
        </span>
      </td>
      <td>{fmtDate(usuario.fechaAlta)}</td>
      <td>
        <div className="action-row">
          <button className="btn btn-outline btn-sm" disabled={isSelf || load} title={isSelf ? 'No podés cambiar tu propio rol' : ''}
            onClick={() => setConf(true)}>
            {load ? '…' : `→ ${newRole}`}
          </button>
          <button className="btn btn-outline btn-sm"
            onClick={() => navigate('/rutinas', { state: { selectedUserId: usuario.uid } })}>
            Ver rutinas
          </button>
        </div>
        {conf && (
          <ConfirmDialog
            message={`¿Cambiar el rol de ${usuario.email} a "${newRole}"?`}
            onConfirm={handleConfirm}
            onCancel={() => setConf(false)} />
        )}
      </td>
    </tr>
  )
}
