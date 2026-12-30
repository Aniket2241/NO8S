import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, MotionConfig } from 'motion/react'
import { FiPlus, FiSearch, FiX } from 'react-icons/fi'
import './App.css'
import BackgroundStage from './components/BackgroundStage.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import NoteCard from './components/NoteCard.jsx'
import NoteEditor from './components/NoteEditor.jsx'
import {
  createNote,
  loadNotes,
  loadReduceEffectsPreference,
  saveNotes,
  saveReduceEffectsPreference,
  updateNote,
  validateNoteDraft,
} from './storage/notesStorage.js'

const EMPTY_DRAFT = { title: '', content: '' }

function getSystemReducedMotion() {
  if (typeof window === 'undefined') return false
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
}

function getWeakDeviceReason() {
  if (typeof navigator === 'undefined') return ''
  const { deviceMemory, hardwareConcurrency } = navigator
  if (typeof deviceMemory === 'number' && deviceMemory <= 4) return 'Reduced effects are on because this device reports 4 GB of memory or less.'
  if (typeof hardwareConcurrency === 'number' && hardwareConcurrency <= 4) return 'Reduced effects are on because this device reports 4 processor cores or fewer.'
  return ''
}

function App() {
  const [notes, setNotes] = useState([])
  const [loadState, setLoadState] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [formError, setFormError] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [dialogError, setDialogError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [deletingNoteId, setDeletingNoteId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [orderError, setOrderError] = useState('')
  const [orderStatus, setOrderStatus] = useState('')
  const [isSavingOrder, setIsSavingOrder] = useState(false)
  const [draggingNoteId, setDraggingNoteId] = useState(null)
  const [systemReducedMotion, setSystemReducedMotion] = useState(getSystemReducedMotion)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [weakDeviceDismissed, setWeakDeviceDismissed] = useState(false)
  const [reduceEffectsPreference, setReduceEffectsPreference] = useState(false)
  const [isLoadingPreference, setIsLoadingPreference] = useState(true)
  const [isSavingPreference, setIsSavingPreference] = useState(false)
  const [preferenceLoadFailed, setPreferenceLoadFailed] = useState(false)
  const [preferenceError, setPreferenceError] = useState('')
  const createButtonRef = useRef(null)
  const returnFocusRef = useRef(null)
  const reorderPointerRef = useRef(null)
  const handleWebGLUnavailable = useCallback(() => setWebglUnavailable(true), [])
  const weakDeviceReason = getWeakDeviceReason()
  const automaticWeakEffects = Boolean(weakDeviceReason) && !weakDeviceDismissed && !reduceEffectsPreference
  const reduceEffects = systemReducedMotion || webglUnavailable || automaticWeakEffects || reduceEffectsPreference

  const refreshNotes = useCallback(async () => {
    setLoadState('loading')
    setLoadError('')
    try {
      const savedNotes = await loadNotes()
      setNotes(savedNotes)
      setLoadState('ready')
    } catch (error) {
      setLoadError(error.message || 'Saved notes could not be read.')
      setLoadState('error')
    }
  }, [])

  useEffect(() => {
    let isActive = true
    loadNotes()
      .then((savedNotes) => {
        if (!isActive) return
        setNotes(savedNotes)
        setLoadState('ready')
      })
      .catch((error) => {
        if (!isActive) return
        setLoadError(error.message || 'Saved notes could not be read.')
        setLoadState('error')
      })
    return () => { isActive = false }
  }, [])

  useEffect(() => {
    let isActive = true
    const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!motionPreference) return undefined

    function handleMotionPreferenceChange(event) {
      if (isActive) setSystemReducedMotion(event.matches)
    }

    if (motionPreference.addEventListener) motionPreference.addEventListener('change', handleMotionPreferenceChange)
    else motionPreference.addListener?.(handleMotionPreferenceChange)

    return () => {
      isActive = false
      if (motionPreference.removeEventListener) motionPreference.removeEventListener('change', handleMotionPreferenceChange)
      else motionPreference.removeListener?.(handleMotionPreferenceChange)
    }
  }, [])

  useEffect(() => {
    let isActive = true
    loadReduceEffectsPreference()
      .then((preference) => {
        if (isActive) setReduceEffectsPreference(preference)
      })
      .catch((error) => {
        if (!isActive) return
        setPreferenceLoadFailed(true)
        setPreferenceError(error.message || 'The reduce-effects setting could not be read.')
      })
      .finally(() => {
        if (isActive) setIsLoadingPreference(false)
      })
    return () => { isActive = false }
  }, [])

  async function retryReduceEffectsPreference() {
    setIsLoadingPreference(true)
    setPreferenceLoadFailed(false)
    setPreferenceError('')
    try {
      setReduceEffectsPreference(await loadReduceEffectsPreference())
    } catch (error) {
      setPreferenceLoadFailed(true)
      setPreferenceError(error.message || 'The reduce-effects setting could not be read.')
    } finally {
      setIsLoadingPreference(false)
    }
  }

  function openCreateEditor() {
    returnFocusRef.current = createButtonRef.current
    setEditingNote(null)
    setDraft(EMPTY_DRAFT)
    setFormError(null)
    setEditorOpen(true)
  }

  function openNoteEditor(note, event) {
    returnFocusRef.current = event.currentTarget
    setEditingNote(note)
    setDraft({ title: note.title, content: note.content })
    setFormError(null)
    setEditorOpen(true)
  }

  function focusReturnTarget() {
    queueMicrotask(() => (returnFocusRef.current ?? createButtonRef.current)?.focus())
  }

  function requestCloseEditor() {
    const isDirty = editingNote
      ? draft.title !== editingNote.title || draft.content !== editingNote.content
      : Boolean(draft.title || draft.content)

    if (isDirty) {
      setDialogError('')
      setDialog('discard')
      return
    }

    closeEditor()
  }

  function closeEditor() {
    setEditorOpen(false)
    setEditingNote(null)
    setDraft(EMPTY_DRAFT)
    setFormError(null)
    focusReturnTarget()
  }

  async function saveDraft() {
    const validation = validateNoteDraft(draft)
    if (!validation.isValid) {
      setFormError(validation.errors)
      return
    }

    const nextNotes = editingNote
      ? notes.map((note) => note.id === editingNote.id ? updateNote(note, draft) : note)
      : [createNote(draft), ...notes].map((note, position) => ({ ...note, position }))

    setFormError(null)
    setIsSaving(true)
    try {
      await saveNotes(nextNotes)
      setNotes(nextNotes)
      closeEditor()
    } catch (error) {
      setFormError({ storage: error.message || 'Your note could not be saved. Please try again.' })
    } finally {
      setIsSaving(false)
    }
  }

  function requestDelete(note, event) {
    returnFocusRef.current = event.currentTarget
    setPendingDelete(note)
    setDialogError('')
    setDialog('delete')
  }

  function cancelDelete() {
    setDialog(null)
    setPendingDelete(null)
    setDialogError('')
    focusReturnTarget()
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    const nextNotes = notes
      .filter((note) => note.id !== pendingDelete.id)
      .map((note, position) => ({ ...note, position }))

    setIsDeleting(true)
    setDeletingNoteId(pendingDelete.id)
    setDialogError('')
    try {
      await saveNotes(nextNotes)
      setNotes(nextNotes)
      setDialog(null)
      setPendingDelete(null)
      queueMicrotask(() => createButtonRef.current?.focus())
    } catch (error) {
      setDeletingNoteId(null)
      setDialogError(error.message || 'Your note could not be deleted. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  async function persistOrder(nextNotes, previousNotes) {
    setIsSavingOrder(true)
    setOrderError('')
    setOrderStatus('')
    setNotes(nextNotes)
    try {
      await saveNotes(nextNotes)
      setOrderStatus('Note order saved.')
    } catch (error) {
      setNotes(previousNotes)
      setOrderError(error.message || 'The new note order could not be saved. Your previous order was kept.')
    } finally {
      setIsSavingOrder(false)
    }
  }

  async function toggleReduceEffectsPreference() {
    if (systemReducedMotion || webglUnavailable || preferenceLoadFailed || isLoadingPreference || isSavingPreference) return
    const nextPreference = automaticWeakEffects ? false : !reduceEffectsPreference
    setIsSavingPreference(true)
    setPreferenceError('')
    try {
      await saveReduceEffectsPreference(nextPreference)
      setReduceEffectsPreference(nextPreference)
      if (weakDeviceReason && !nextPreference) setWeakDeviceDismissed(true)
    } catch (error) {
      setPreferenceError(error.message || 'The reduce-effects setting could not be saved.')
    } finally {
      setIsSavingPreference(false)
    }
  }

  function moveNoteTo(notesToMove, noteId, targetId) {
    const sourceIndex = notesToMove.findIndex((note) => note.id === noteId)
    const targetIndex = notesToMove.findIndex((note) => note.id === targetId)
    if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return notesToMove

    const reordered = [...notesToMove]
    const [movedNote] = reordered.splice(sourceIndex, 1)
    reordered.splice(targetIndex, 0, movedNote)
    return reordered.map((note, position) => ({ ...note, position }))
  }

  function moveNoteBy(noteId, offset) {
    if (searchQuery.trim() || isSavingOrder) return
    const sourceIndex = notes.findIndex((note) => note.id === noteId)
    const targetNote = notes[sourceIndex + offset]
    if (!targetNote) return
    const nextNotes = moveNoteTo(notes, noteId, targetNote.id)
    void persistOrder(nextNotes, notes)
  }

  function startReorderPointer(noteId, event) {
    if (searchQuery.trim() || isSavingOrder || event.button > 0) return
    event.preventDefault()
    if (event.nativeEvent.isTrusted) event.currentTarget.setPointerCapture?.(event.pointerId)
    reorderPointerRef.current = {
      noteId,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      initialNotes: notes,
      orderedNotes: notes,
      didMove: false,
    }
  }

  function moveReorderPointer(event) {
    const drag = reorderPointerRef.current
    if (!drag || event.pointerId !== drag.pointerId || searchQuery.trim() || isSavingOrder) return
    const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY)
    if (distance < 7) return

    drag.didMove = true
    setDraggingNoteId(drag.noteId)
    event.preventDefault()
    const targetCard = document.elementFromPoint?.(event.clientX, event.clientY)?.closest('[data-note-card-id]')
    const targetId = targetCard?.getAttribute('data-note-card-id')
    if (!targetId || targetId === drag.noteId) return

    const nextNotes = moveNoteTo(drag.orderedNotes, drag.noteId, targetId)
    if (nextNotes === drag.orderedNotes) return
    drag.orderedNotes = nextNotes
    setNotes(nextNotes)
  }

  function finishReorderPointer(event, wasCanceled = false) {
    const drag = reorderPointerRef.current
    if (!drag || event.pointerId !== drag.pointerId) return
    reorderPointerRef.current = null
    setDraggingNoteId(null)
    if (event.nativeEvent.isTrusted && event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture?.(event.pointerId)
    }

    if (!drag.didMove) return
    if (wasCanceled) {
      setNotes(drag.initialNotes)
      return
    }
    if (drag.orderedNotes !== drag.initialNotes) {
      void persistOrder(drag.orderedNotes, drag.initialNotes)
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const visibleNotes = normalizedQuery
    ? notes.filter((note) => note.title.toLowerCase().includes(normalizedQuery) || note.content.toLowerCase().includes(normalizedQuery))
    : notes

  const editorDialog = editorOpen && dialog !== 'discard' ? (
    <NoteEditor
      draft={draft}
      error={formError}
      isSaving={isSaving}
      note={editingNote}
      onChange={(nextDraft) => {
        setDraft(nextDraft)
        setFormError(null)
      }}
      onClose={requestCloseEditor}
      onSave={saveDraft}
    />
  ) : null

  return (
    <MotionConfig reducedMotion={reduceEffects ? 'always' : 'user'}>
    <LayoutGroup id="notes-app">
    <main className={`design-page notes-page${reduceEffects ? ' reduce-effects' : ''}`}>
      <BackgroundStage reduceMotion={reduceEffects} onUnavailable={handleWebGLUnavailable} />
      <div className="design-orb design-orb-one" aria-hidden="true" />
      <div className="design-orb design-orb-two" aria-hidden="true" />

      <header className="design-topbar">
        <a className="wordmark" href="#notes-home" aria-label="Noteform home">
          <span className="wordmark-mark" aria-hidden="true">n.</span>
          <span>noteform</span>
        </a>
        <span className="topbar-label">A little space for big thoughts</span>
        <button
          className={`effects-switch${reduceEffects ? ' is-on' : ''}`}
          type="button"
          role="switch"
          aria-checked={reduceEffects}
          aria-label="Reduce effects"
          disabled={systemReducedMotion || webglUnavailable || preferenceLoadFailed || isLoadingPreference || isSavingPreference}
          onClick={toggleReduceEffectsPreference}
        >
          <span>Reduce effects</span>
          <span className="effects-switch-track" aria-hidden="true"><span /></span>
        </button>
      </header>

      {(systemReducedMotion || webglUnavailable || automaticWeakEffects || preferenceError) && (
        <div className="effects-setting-message">
          {systemReducedMotion && <p role="status">Reduced effects are on because your system requests reduced motion.</p>}
          {webglUnavailable && <p role="status">Reduced effects are on because the 3D background is unavailable on this browser.</p>}
          {automaticWeakEffects && <p role="status">{weakDeviceReason} You can turn effects back on with the switch.</p>}
          {preferenceError && (
            <p className="preference-error" role="alert">
              {preferenceError}
              {preferenceLoadFailed && <button type="button" onClick={retryReduceEffectsPreference}>Retry</button>}
            </p>
          )}
        </div>
      )}

      <section className="notes-intro" id="notes-home" aria-labelledby="notes-title">
        <p className="eyebrow"><span className="eyebrow-dot" /> Your thoughts, in one place</p>
        <h1 id="notes-title">Make room for<br /><span>brilliant</span> thinking.</h1>
        <p className="intro-copy">Catch the small moments and big ideas, then find your way back to them whenever you need.</p>
      </section>

      <section className="notes-workspace" aria-labelledby="notes-list-title" aria-busy={loadState === 'loading'}>
        <div className="notes-heading">
          <div>
            <p className="eyebrow panel-eyebrow">Your collection</p>
            <h2 id="notes-list-title">Notes{loadState === 'ready' ? <span className="notes-count">{notes.length}</span> : null}</h2>
          </div>
          {loadState === 'ready' && (
            <button ref={createButtonRef} className="create-note-button" type="button" onClick={openCreateEditor}>
              <FiPlus aria-hidden="true" focusable="false" />
              <span>New note</span>
            </button>
          )}
        </div>

        {loadState === 'ready' && notes.length > 0 && (
          <div className="notes-search-row">
            <label className="notes-search-field">
              <FiSearch aria-hidden="true" focusable="false" />
              <span className="visually-hidden">Search notes by title or content</span>
              <input
                type="search"
                aria-label="Search notes by title or content"
                placeholder="Search your notes…"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value)
                  setOrderStatus('')
                }}
              />
              {searchQuery && (
                <button type="button" className="clear-search-button" aria-label="Clear search" onClick={() => setSearchQuery('')}>
                  <FiX aria-hidden="true" focusable="false" />
                </button>
              )}
            </label>
            {normalizedQuery && <p className="reorder-search-hint">Clear search to reorder notes.</p>}
          </div>
        )}

        {loadState === 'loading' && <p className="notes-status" role="status">Loading your notes…</p>}
        {loadState === 'error' && (
          <div className="notes-error-state" role="alert">
            <h3>Your notes couldn’t be loaded.</h3>
            <p>{loadError}</p>
            <button className="retry-notes-button" type="button" onClick={refreshNotes}>Try again</button>
          </div>
        )}
        {loadState === 'ready' && notes.length === 0 && (
          <div className="notes-empty-state">
            <span className="empty-mark" aria-hidden="true">✳</span>
            <h3>Start with a thought.</h3>
            <p>Your notes will find a home here.</p>
            <button className="empty-create-button" type="button" onClick={openCreateEditor}>Write your first note</button>
          </div>
        )}
        {loadState === 'ready' && normalizedQuery && visibleNotes.length === 0 && (
          <div className="notes-no-results" role="status">
            <h3>No notes found.</h3>
            <p>Try another title or phrase.</p>
            <button className="retry-notes-button" type="button" onClick={() => setSearchQuery('')}>Clear search</button>
          </div>
        )}
        {loadState === 'ready' && visibleNotes.length > 0 && (
          <div className="notes-grid">
              <AnimatePresence initial={false} mode="popLayout">
                {visibleNotes.map((note) => {
              const noteIndex = notes.findIndex((savedNote) => savedNote.id === note.id)
              return (
              <NoteCard
                key={note.id}
                note={note}
                reduceEffects={reduceEffects}
                isDeleting={deletingNoteId === note.id}
                canMoveUp={noteIndex > 0}
                canMoveDown={noteIndex < notes.length - 1}
                isDragging={draggingNoteId === note.id}
                reorderDisabled={Boolean(normalizedQuery) || isSavingOrder}
                onDelete={(event) => requestDelete(note, event)}
                onDragHandlePointerDown={(event) => startReorderPointer(note.id, event)}
                onDragHandlePointerMove={moveReorderPointer}
                onDragHandlePointerUp={(event) => finishReorderPointer(event)}
                onDragHandlePointerCancel={(event) => finishReorderPointer(event, true)}
                onMoveUp={() => moveNoteBy(note.id, -1)}
                onMoveDown={() => moveNoteBy(note.id, 1)}
                onOpen={(event) => openNoteEditor(note, event)}
              />
              )
                })}
              </AnimatePresence>
          </div>
        )}
        {orderError && <p className="order-save-error" role="alert">{orderError}</p>}
        {orderStatus && <p className="order-save-status" role="status">{orderStatus}</p>}
      </section>

      <footer className="design-footer">Built for the spark, designed for the everyday.</footer>

      {editorDialog}
      {dialog === 'discard' && (
        <ConfirmDialog
          cancelLabel="Keep editing"
          confirmLabel="Discard changes"
          title="Discard your changes?"
          message="Your unsaved edits will be lost."
          onCancel={() => setDialog('editor')}
          onConfirm={() => {
            setDialog(null)
            closeEditor()
          }}
        />
      )}
      {dialog === 'delete' && pendingDelete && (
        <ConfirmDialog
          cancelLabel="Keep note"
          confirmLabel={isDeleting ? 'Deleting…' : 'Delete note'}
          isDestructive
          isBusy={isDeleting}
          error={dialogError}
          title="Delete this note?"
          message={`“${pendingDelete.title}” will be permanently deleted.`}
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
        />
      )}
    </main>
    </LayoutGroup>
    </MotionConfig>
  )
}

export default App
