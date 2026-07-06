import { useState } from 'react'
import { useNavigate }  from 'react-router-dom'
import ConfirmDialog    from './ConfirmDialog.jsx'

/**
 * @param {{
 *   usuario: { uid, email, rol, fechaAlta },
 *   currentUid: string,
 *   onRoleChange: (uid: string, newRole: string) => Promise<void>
 * }} props
 */
export default function UserRow({ usuario, currentUid, onRoleChange }) {
  const navigate  = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const [loading,    setLoading]    = useState(false)

  const isSelf    = usuario.uid === currentUid
  const newRole   = usuario.rol === 'admin' ? 'usuario' : 'admin'
  const roleLabel = usuario.rol === 'admin' ? 'admin' : 'usuario'

  function formatDate(ts) {
    if (!ts) return '—'
    const d = ts.toDate ? ts.toDate() : new Date(ts)
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  async function handleConfirm() {
    setConfirming(false)
    setLoading(true)
    try {
      await onRoleChange(usuario.uid, newRole)
    } finally {
      setLoading(false)
    }
  }

  return (
    <tr>
      <td style={{ padding: '0.5rem' }}>{usuario.email}</td>
      <td style={{ padding: '0.5rem' }}>{roleLabel}</td>
      <td style={{ padding: '0.5rem' }}>{formatDate(usuario.fechaAlta)}</td>
      <td style={{ padding: '0.5rem', display: 'flex', gap: '0.5rem' }}>
        {/* T013 — deshabilitado si es el propio admin */}
        <button
          onClick={() => setConfirming(true)}
          disabled={isSelf || loading}
          title={isSelf ? 'No podés cambiar tu propio rol' : ''}
        >
          {loading ? '…' : `→ ${newRole}`}
        </button>

        <button onClick={() => navigate('/rutinas', { state: { selectedUserId: usuario.uid } })}>
          Ver rutinas
        </button>
      </td>

      {confirming && (
        <td style={{ position: 'static' }}>
          <ConfirmDialog
            message={`¿Cambiar el rol de ${usuario.email} a "${newRole}"? El cambio tomará efecto en su próximo inicio de sesión.`}
            onConfirm={handleConfirm}
            onCancel={() => setConfirming(false)}
          />
        </td>
      )}
    </tr>
  )
}
