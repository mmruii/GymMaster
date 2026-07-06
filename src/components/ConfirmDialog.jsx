export default function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Confirmar acción</h3>
        <p>{message}</p>
        <div className="action-row-end">
          <button className="btn btn-outline btn-sm" onClick={onCancel}>Cancelar</button>
          <button className="btn btn-danger btn-sm" onClick={onConfirm}>Confirmar</button>
        </div>
      </div>
    </div>
  )
}
