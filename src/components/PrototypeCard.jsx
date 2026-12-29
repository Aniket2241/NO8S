import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion, useReducedMotionConfig } from 'motion/react'
import { FiX } from 'react-icons/fi'
import ParticleDissolve from './ParticleDissolve.jsx'
import PrototypeDialog from './PrototypeDialog.jsx'

function PrototypeCard() {
  const [isDragging, setIsDragging] = useState(false)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isDeleted, setIsDeleted] = useState(false)
  const [notice, setNotice] = useState('')
  const reducedMotionConfig = useReducedMotionConfig()
  const shouldReduceMotion = useReducedMotion() || reducedMotionConfig
  const cardRef = useRef(null)
  const openButtonRef = useRef(null)
  const editorCloseRef = useRef(null)
  const deleteButtonRef = useRef(null)
  const cancelDeleteRef = useRef(null)
  const confirmDeleteRef = useRef(null)
  const restoreButtonRef = useRef(null)
  const suppressClickRef = useRef(false)
  const dragOriginRef = useRef(null)
  const editorWasOpenRef = useRef(false)
  const deleteDialogWasOpenRef = useRef(false)

  const layoutTransition = shouldReduceMotion
    ? { type: 'tween', duration: 0.12 }
    : { type: 'spring', stiffness: 270, damping: 30, mass: 0.82 }

  const closeEditor = useCallback(() => setIsEditorOpen(false), [])
  const cancelDelete = useCallback(() => setIsDeleteConfirmOpen(false), [])

  useEffect(() => {
    if (!isDeleting) return undefined

    const duration = shouldReduceMotion ? 180 : 1150
    const timeout = window.setTimeout(() => {
      setIsDeleting(false)
      setIsDeleted(true)
      setNotice('Sample note dissolved.')
    }, duration)

    return () => window.clearTimeout(timeout)
  }, [isDeleting, shouldReduceMotion])

  useEffect(() => {
    if (isDeleted) restoreButtonRef.current?.focus()
  }, [isDeleted])

  useLayoutEffect(() => {
    if (isDeleteConfirmOpen) cancelDeleteRef.current?.focus()
  }, [isDeleteConfirmOpen])

  useEffect(() => {
    if (editorWasOpenRef.current && !isEditorOpen) {
      queueMicrotask(() => openButtonRef.current?.focus())
    }
    editorWasOpenRef.current = isEditorOpen
  }, [isEditorOpen])

  useEffect(() => {
    if (deleteDialogWasOpenRef.current && !isDeleteConfirmOpen && !isDeleted) {
      queueMicrotask(() => deleteButtonRef.current?.focus())
    }
    deleteDialogWasOpenRef.current = isDeleteConfirmOpen
  }, [isDeleteConfirmOpen, isDeleted])

  function updatePointerLight(event) {
    const bounds = cardRef.current?.getBoundingClientRect()
    if (!bounds) return

    cardRef.current.style.setProperty('--light-x', `${event.clientX - bounds.left}px`)
    cardRef.current.style.setProperty('--light-y', `${event.clientY - bounds.top}px`)
    cardRef.current.style.setProperty('--tilt-x', `${((event.clientY - bounds.top) / bounds.height - 0.5) * -5}deg`)
    cardRef.current.style.setProperty('--tilt-y', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 7}deg`)
  }

  function resetPointerLight() {
    if (!cardRef.current) return
    cardRef.current.style.setProperty('--tilt-x', '0deg')
    cardRef.current.style.setProperty('--tilt-y', '0deg')
  }

  function startPointerTracking(event) {
    dragOriginRef.current = { x: event.clientX, y: event.clientY }
  }

  function trackPointerMovement(event) {
    updatePointerLight(event)
    const origin = dragOriginRef.current
    if (!origin || isDragging) return

    const distance = Math.hypot(event.clientX - origin.x, event.clientY - origin.y)
    if (distance >= 8) {
      suppressClickRef.current = true
      setIsDragging(true)
    }
  }

  function finishPointerTracking() {
    dragOriginRef.current = null
    setIsDragging(false)
    resetPointerLight()
  }

  function openSample() {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    setNotice('')
    setIsEditorOpen(true)
  }

  function startDrag(event) {
    suppressClickRef.current = true
    setIsDragging(true)
    event.dataTransfer?.setData('text/plain', 'sample-note')
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
  }

  function finishDrag() {
    setIsDragging(false)
    resetPointerLight()
  }

  function requestDelete(event) {
    event.stopPropagation()
    if (isDeleting) return
    setNotice('')
    setIsDeleteConfirmOpen(true)
  }

  function confirmDelete() {
    setIsDeleteConfirmOpen(false)
    setIsDeleting(true)
    setNotice('Deleting sample note.')
  }

  function restoreSample() {
    setIsDeleted(false)
    setNotice('')
  }

  return (
    <div className="prototype-card-wrap">
      <LayoutGroup id="phase-two-card-prototype">
        <AnimatePresence initial={false}>
          {!isDeleted && !isEditorOpen && (
            <motion.article
              ref={cardRef}
              key="sample-card"
              layoutId="sample-card-window"
              className={`prototype-card${isDragging ? ' is-dragging' : ''}${isDeleting ? ' is-deleting' : ''}`}
              onPointerDown={startPointerTracking}
              onPointerMove={trackPointerMovement}
              onPointerUp={finishPointerTracking}
              onPointerCancel={finishPointerTracking}
              onPointerLeave={resetPointerLight}
              onDragStartCapture={startDrag}
              onDragEndCapture={finishDrag}
              animate={{ opacity: isDeleting ? 0 : 1, scale: isDeleting ? 0.94 : 1 }}
              exit={{ opacity: 0, scale: 0.92, transition: { duration: shouldReduceMotion ? 0.1 : 0.2 } }}
              transition={{ layout: layoutTransition, opacity: { duration: shouldReduceMotion ? 0.1 : 0.62 }, scale: { duration: shouldReduceMotion ? 0.1 : 0.62 } }}
              data-testid="prototype-card"
            >
              <button
                ref={openButtonRef}
                className="prototype-card-open"
                type="button"
                aria-label="Open sample note: Small moments, big ideas"
                draggable="true"
                disabled={isDeleting}
                onClick={openSample}
              >
                <span className="prototype-card-kicker">MONDAY / 09:41</span>
                <span className="prototype-card-title">Small moments,<br />big ideas.</span>
                <span className="prototype-card-copy">A good thought can start anywhere. Catch it before the day rushes on.</span>
                <span className="prototype-card-foot"><span className="mini-spark" aria-hidden="true">✳</span> A note to self</span>
              </button>
              <button
                ref={deleteButtonRef}
                className="prototype-card-close"
                type="button"
                aria-label="Delete sample note"
                disabled={isDeleting}
                onClick={requestDelete}
              >
                <FiX aria-hidden="true" focusable="false" />
              </button>
              {isDeleting && !shouldReduceMotion && <ParticleDissolve />}
            </motion.article>
          )}

          {isEditorOpen && (
            <motion.div
              key="editor-backdrop"
              className="prototype-editor-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: shouldReduceMotion ? 0.08 : 0.16 } }}
              transition={{ duration: shouldReduceMotion ? 0.08 : 0.2 }}
            >
              <PrototypeDialog
                className="prototype-editor-dialog"
                labelledBy="prototype-editor-title"
                initialFocusRef={editorCloseRef}
                onClose={closeEditor}
              >
                <motion.section
                  className="prototype-editor-window"
                  layoutId="sample-card-window"
                  transition={{ layout: layoutTransition }}
                >
                  <header className="prototype-editor-titlebar">
                    <div className="mac-window-controls">
                      <button
                        ref={editorCloseRef}
                        className="prototype-window-close"
                        type="button"
                        aria-label="Close sample editor"
                        onClick={closeEditor}
                      >
                        <FiX aria-hidden="true" focusable="false" />
                      </button>
                      <span className="mac-window-dot dot-yellow" aria-hidden="true" />
                      <span className="mac-window-dot dot-green" aria-hidden="true" />
                    </div>
                    <span className="editor-window-label">NOTE / 01</span>
                    <span className="titlebar-spacer" aria-hidden="true" />
                  </header>
                  <div className="prototype-editor-body">
                    <p className="eyebrow panel-eyebrow">Your thought, opened up</p>
                    <h2 id="prototype-editor-title">Small moments, big ideas.</h2>
                    <label className="prototype-field-label" htmlFor="prototype-title-field">Title</label>
                    <input id="prototype-title-field" className="prototype-title-field" value="Small moments, big ideas." readOnly />
                    <label className="prototype-field-label" htmlFor="prototype-content-field">Note</label>
                    <textarea
                      id="prototype-content-field"
                      className="prototype-content-field"
                      value={'A good thought can start anywhere.\n\nCatch it before the day rushes on.'}
                      readOnly
                    />
                    <p className="prototype-editor-caption">This is a design preview. Note editing arrives after the prototype is approved.</p>
                  </div>
                </motion.section>
              </PrototypeDialog>
            </motion.div>
          )}

          {isDeleteConfirmOpen && (
            <motion.div
              key="delete-confirm-backdrop"
              className="prototype-delete-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: shouldReduceMotion ? 0.06 : 0.14 } }}
              transition={{ duration: shouldReduceMotion ? 0.06 : 0.16 }}
            >
              <PrototypeDialog
                className="prototype-delete-dialog"
                role="alertdialog"
                labelledBy="prototype-delete-title"
                initialFocusRef={cancelDeleteRef}
                onClose={cancelDelete}
              >
                <div className="delete-dialog-mark" aria-hidden="true"><FiX /></div>
                <p className="eyebrow panel-eyebrow">A quick check</p>
                <h2 id="prototype-delete-title">Delete this note?</h2>
                <p className="delete-dialog-copy">This sample will break into particles. You can restore it after the preview.</p>
                <div className="delete-dialog-actions">
                  <button ref={cancelDeleteRef} className="dialog-cancel-button" type="button" onClick={cancelDelete}>Keep note</button>
                  <button ref={confirmDeleteRef} className="dialog-delete-button" type="button" onClick={confirmDelete}>Delete note</button>
                </div>
              </PrototypeDialog>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>

      {!isDeleted && <p className="prototype-hint">Open the sample, press Escape to close, or use the red X to preview confirmed deletion.</p>}
      {isDeleted && (
        <div className="prototype-deleted-state">
          <p className="prototype-status" role="status">{notice}</p>
          <button ref={restoreButtonRef} className="restore-sample-button" type="button" onClick={restoreSample}>Restore sample card</button>
        </div>
      )}
      {!isDeleted && <p className="prototype-status" role="status" aria-live="polite">{notice}</p>}
    </div>
  )
}

export default PrototypeCard
