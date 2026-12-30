import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { FiChevronDown, FiChevronUp, FiMove, FiX } from 'react-icons/fi'
import ParticleDissolve from './ParticleDissolve.jsx'

function NoteCard({
  canMoveDown,
  canMoveUp,
  isDragging,
  isDeleting = false,
  reduceEffects = false,
  note,
  onDelete,
  onDragHandlePointerCancel,
  onDragHandlePointerDown,
  onDragHandlePointerMove,
  onDragHandlePointerUp,
  onMoveDown,
  onMoveUp,
  onOpen,
  reorderDisabled,
}) {
  const reduceMotion = useReducedMotion()
  const tiltEnabled = !reduceEffects && !reduceMotion
  const rawRotateX = useMotionValue(0)
  const rawRotateY = useMotionValue(0)
  const rotateX = useSpring(rawRotateX, { stiffness: 180, damping: 22 })
  const rotateY = useSpring(rawRotateY, { stiffness: 180, damping: 22 })

  function trackPointer(event) {
    if (!tiltEnabled || isDragging || event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width
    const y = (event.clientY - bounds.top) / bounds.height
    rawRotateX.set((0.5 - y) * 5)
    rawRotateY.set((x - 0.5) * 5)
    event.currentTarget.style.setProperty('--pointer-x', `${x * 100}%`)
    event.currentTarget.style.setProperty('--pointer-y', `${y * 100}%`)
  }

  function resetPointer(event) {
    rawRotateX.set(0)
    rawRotateY.set(0)
    event.currentTarget.style.setProperty('--pointer-x', '50%')
    event.currentTarget.style.setProperty('--pointer-y', '50%')
  }

  return (
    <motion.article
      className={`note-card${isDragging ? ' is-reordering' : ''}${isDeleting ? ' is-deleting' : ''}`}
      data-note-card-id={note.id}
      layoutId={`note-window-${note.id}`}
      layout
      initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: isDeleting ? 0.18 : 1, y: 0, scale: isDeleting ? 0.94 : 1, rotateX: isDragging ? 0 : rotateX, rotateY: isDragging ? 0 : rotateY }}
      exit={{ opacity: 0, scale: reduceEffects ? 0.98 : 0.86, transition: { duration: reduceEffects ? 0.12 : 0.24 } }}
      transition={reduceMotion ? { duration: 0.12 } : { type: 'spring', stiffness: 280, damping: 28 }}
      style={{ transformPerspective: 900, transformStyle: 'preserve-3d' }}
      onPointerMove={trackPointer}
      onPointerLeave={resetPointer}
    >
      <button className="note-card-open" type="button" onClick={onOpen} aria-label={`Open note: ${note.title}`}>
        <span className="note-card-title">{note.title}</span>
        <span className="note-card-content">{note.content || 'No additional text.'}</span>
        <span className="note-card-date">Updated {new Date(note.updatedAt).toLocaleDateString()}</span>
      </button>
      <button className="note-card-delete" type="button" onClick={onDelete} aria-label={`Delete note: ${note.title}`}>
        <FiX aria-hidden="true" focusable="false" />
      </button>
      <div className="note-order-controls" role="group" aria-label={`Reorder ${note.title}`}>
        <button
          className="note-move-button"
          type="button"
          aria-label={`Move ${note.title} up`}
          disabled={reorderDisabled || !canMoveUp}
          onClick={onMoveUp}
        >
          <FiChevronUp aria-hidden="true" focusable="false" />
        </button>
        <button
          className="note-drag-handle"
          type="button"
          aria-label={`Drag to reorder ${note.title}`}
          title="Drag to reorder"
          disabled={reorderDisabled}
          onPointerDown={onDragHandlePointerDown}
          onPointerMove={onDragHandlePointerMove}
          onPointerUp={onDragHandlePointerUp}
          onPointerCancel={onDragHandlePointerCancel}
        >
          <FiMove aria-hidden="true" focusable="false" />
        </button>
        <button
          className="note-move-button"
          type="button"
          aria-label={`Move ${note.title} down`}
          disabled={reorderDisabled || !canMoveDown}
          onClick={onMoveDown}
        >
          <FiChevronDown aria-hidden="true" focusable="false" />
        </button>
      </div>
      {isDeleting && !reduceEffects && <ParticleDissolve />}
    </motion.article>
  )
}

export default NoteCard
