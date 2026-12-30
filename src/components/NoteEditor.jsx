import { useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { FiX } from 'react-icons/fi'
import PrototypeDialog from './PrototypeDialog.jsx'

function NoteEditor({ draft, error, isSaving, note, onChange, onClose, onSave }) {
  const closeButtonRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const titleId = 'note-editor-title'
  const titleErrorId = 'note-title-error'
  const contentErrorId = 'note-content-error'

  function handleSubmit(event) {
    event.preventDefault()
    onSave()
  }

  return (
    <motion.div
      className="note-dialog-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0.08 : 0.18 }}
    >
      <PrototypeDialog
        className="note-editor-dialog"
        labelledBy={titleId}
        initialFocusRef={closeButtonRef}
        onClose={() => { if (!isSaving) onClose() }}
      >
        <motion.section
          className="note-editor-window"
          layoutId={note ? `note-window-${note.id}` : 'new-note-window'}
          transition={reduceMotion ? { duration: 0.12 } : { type: 'spring', stiffness: 270, damping: 30 }}
        >
          <header className="note-editor-titlebar">
            <button
              ref={closeButtonRef}
              className="note-window-close"
              type="button"
              aria-label="Close editor"
              disabled={isSaving}
              onClick={onClose}
            >
              <FiX aria-hidden="true" focusable="false" />
            </button>
            <span className="editor-window-label">{note ? 'EDIT NOTE' : 'NEW NOTE'}</span>
            <span className="titlebar-spacer" aria-hidden="true" />
          </header>
          <form className="note-editor-body" onSubmit={handleSubmit} noValidate>
            <p className="eyebrow panel-eyebrow">Your thought, opened up</p>
            <h2 id={titleId}>{note ? 'Edit this thought.' : 'Catch a new thought.'}</h2>

            <label className="note-field-label" htmlFor="note-title-field">Title</label>
            <input
              id="note-title-field"
              className="note-title-field"
              value={draft.title}
              maxLength={101}
              aria-invalid={Boolean(error?.title)}
              aria-describedby={error?.title ? titleErrorId : undefined}
              onChange={(event) => onChange({ ...draft, title: event.target.value })}
            />
            {error?.title && <p className="field-error" id={titleErrorId}>{error.title}</p>}

            <label className="note-field-label" htmlFor="note-content-field">Note</label>
            <textarea
              id="note-content-field"
              className="note-content-field"
              value={draft.content}
              maxLength={10001}
              aria-invalid={Boolean(error?.content)}
              aria-describedby={error?.content ? contentErrorId : undefined}
              onChange={(event) => onChange({ ...draft, content: event.target.value })}
            />
            {error?.content && <p className="field-error" id={contentErrorId}>{error.content}</p>}

            {error?.storage && <p className="editor-storage-error" role="alert">{error.storage}</p>}
            <div className="note-editor-actions">
              <span className="character-count">{draft.content.length.toLocaleString()} / 10,000</span>
              <button className="note-save-button" type="submit" disabled={isSaving}>
                {isSaving ? 'Saving…' : 'Save note'}
              </button>
            </div>
          </form>
        </motion.section>
      </PrototypeDialog>
    </motion.div>
  )
}

export default NoteEditor
