import { useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import PrototypeDialog from './PrototypeDialog.jsx'

function ConfirmDialog({ cancelLabel, confirmLabel, error, isBusy = false, isDestructive = false, onCancel, onConfirm, title, message }) {
  const cancelButtonRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const titleId = 'confirmation-dialog-title'

  return (
    <motion.div
      className="confirm-dialog-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0.08 : 0.16 }}
    >
      <PrototypeDialog
        className="confirm-dialog"
        role="alertdialog"
        labelledBy={titleId}
        initialFocusRef={cancelButtonRef}
        onClose={() => { if (!isBusy) onCancel() }}
      >
        <p className="eyebrow panel-eyebrow">A quick check</p>
        <h2 id={titleId}>{title}</h2>
        <p className="confirm-dialog-copy">{message}</p>
        {error && <p className="confirm-dialog-error" role="alert">{error}</p>}
        <div className="confirm-dialog-actions">
          <button ref={cancelButtonRef} className="confirm-cancel-button" type="button" disabled={isBusy} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            className={isDestructive ? 'confirm-destructive-button' : 'confirm-action-button'}
            type="button"
            disabled={isBusy}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </PrototypeDialog>
    </motion.div>
  )
}

export default ConfirmDialog
