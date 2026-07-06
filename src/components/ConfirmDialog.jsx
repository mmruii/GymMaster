/**
 * Modal de confirmación reutilizable.
 *
 * @param {{ message: string, onConfirm: Function, onCancel: Function }} props
 */
export default function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        background: '#fff', padding: '2rem', borderRadius: '8px',
        maxWidth: '380px', width: '90%',
      }}>
        <p style={{ marginBottom: '1.5rem' }}>{message}</p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button onClick={onCancel}>Cancelar</button>
          <button
            onClick={onConfirm}
            style={{ background: '#c0392b', color: '#fff', border: 'none', padding: '0.4rem 1rem', borderRadius: '4px', cursor: 'pointer' }}
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  )
}
