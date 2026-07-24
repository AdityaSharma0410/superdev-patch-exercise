import RippleSurface from './RippleSurface';

export default function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel} role="presentation">
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-handle" aria-hidden="true" />
        <h3 id="modal-title">{title}</h3>
        <p>{message}</p>
        <div className="modal-actions">
          <RippleSurface as="button" type="button" className="btn-secondary btn-block" onClick={onCancel}>
            Cancel
          </RippleSurface>
          <RippleSurface as="button" type="button" className="btn-danger btn-block" onClick={onConfirm}>
            {confirmLabel}
          </RippleSurface>
        </div>
      </div>
    </div>
  );
}
