import { useLayoutEffect, useRef } from 'react'

const FOCUSABLE_SELECTOR = 'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'

function PrototypeDialog({ children, className, initialFocusRef, labelledBy, onClose, role = 'dialog' }) {
  const dialogRef = useRef(null)

  useLayoutEffect(() => {
    const initialTarget = initialFocusRef?.current ?? dialogRef.current?.querySelector(FOCUSABLE_SELECTOR)
    initialTarget?.focus()

    function handleKeyDown(event) {
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusableElements = Array.from(dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR))

      if (focusableElements.length === 0) {
        event.preventDefault()
        dialogRef.current.focus()
        return
      }

      const first = focusableElements[0]
      const last = focusableElements.at(-1)
      if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [initialFocusRef])

  function handleDialogKeyDown(event) {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    onClose()
  }

  return (
    <div
      ref={dialogRef}
      className={className}
      role={role}
      aria-modal="true"
      aria-labelledby={labelledBy}
      tabIndex={-1}
      onKeyDown={handleDialogKeyDown}
    >
      {children}
    </div>
  )
}

export default PrototypeDialog
