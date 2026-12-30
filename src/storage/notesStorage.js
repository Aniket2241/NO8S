const NOTES_STORAGE_KEY = 'noteform.notes.v1'
const REDUCE_EFFECTS_STORAGE_KEY = 'noteform.reduce-effects.v1'
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export class NoteValidationError extends Error {
  constructor(errors) {
    super('Check the note title and content.')
    this.name = 'NoteValidationError'
    this.errors = errors
  }
}

export class NotesStorageError extends Error {
  constructor(message, cause) {
    super(message, { cause })
    this.name = 'NotesStorageError'
  }
}

export function validateNoteDraft(draft) {
  const errors = {}
  const title = typeof draft?.title === 'string' ? draft.title.trim() : ''
  const content = typeof draft?.content === 'string' ? draft.content : ''

  if (!title) {
    errors.title = 'Enter a title.'
  } else if (title.length > 100) {
    errors.title = 'Title must be 100 characters or fewer.'
  }

  if (typeof draft?.content !== 'undefined' && typeof draft.content !== 'string') {
    errors.content = 'Content must be text.'
  } else if (content.length > 10000) {
    errors.content = 'Content must be 10,000 characters or fewer.'
  }

  return {
    value: { title, content },
    errors,
    isValid: Object.keys(errors).length === 0,
  }
}

export function createNote(draft, { position = 0, now = new Date(), id = globalThis.crypto.randomUUID() } = {}) {
  const validated = validateNoteDraft(draft)
  if (!validated.isValid) throw new NoteValidationError(validated.errors)
  if (!Number.isInteger(position) || position < 0) {
    throw new RangeError('Note position must be a non-negative integer.')
  }

  const timestamp = toIsoTimestamp(now)
  return {
    id,
    ...validated.value,
    createdAt: timestamp,
    updatedAt: timestamp,
    position,
  }
}

export function updateNote(note, draft, now = new Date()) {
  if (!isValidStoredNote(note)) throw new NoteValidationError({ note: 'This note is invalid.' })
  const validated = validateNoteDraft(draft)
  if (!validated.isValid) throw new NoteValidationError(validated.errors)

  return {
    ...note,
    ...validated.value,
    updatedAt: toIsoTimestamp(now),
  }
}

export async function loadNotes() {
  let storedValue
  try {
    storedValue = getStorage().getItem(NOTES_STORAGE_KEY)
  } catch (cause) {
    throw new NotesStorageError('Saved notes could not be read. Your saved data was left untouched.', cause)
  }

  if (storedValue === null) return []

  let notes
  try {
    notes = JSON.parse(storedValue)
  } catch (cause) {
    throw new NotesStorageError('Saved notes could not be read. Your saved data was left untouched.', cause)
  }

  if (!isValidStoredNotes(notes)) {
    throw new NotesStorageError('Saved notes have an invalid format. Your saved data was left untouched.')
  }

  return [...notes].sort((first, second) => first.position - second.position)
}

export async function saveNotes(notes) {
  if (!isValidStoredNotes(notes)) {
    throw new NotesStorageError('Notes could not be saved because the note data is invalid.')
  }

  let serializedNotes
  try {
    serializedNotes = JSON.stringify(notes)
  } catch (cause) {
    throw new NotesStorageError('Notes could not be prepared for saving.', cause)
  }

  try {
    getStorage().setItem(NOTES_STORAGE_KEY, serializedNotes)
  } catch (cause) {
    throw new NotesStorageError('Notes could not be saved. Your previous saved data was kept.', cause)
  }
}

export async function loadReduceEffectsPreference() {
  let storedValue
  try {
    storedValue = getStorage().getItem(REDUCE_EFFECTS_STORAGE_KEY)
  } catch (cause) {
    throw new NotesStorageError('The reduce-effects setting could not be read. Your saved setting was left untouched.', cause)
  }

  if (storedValue === null) return false
  if (storedValue !== 'true' && storedValue !== 'false') {
    throw new NotesStorageError('The reduce-effects setting has an invalid format. Your saved setting was left untouched.')
  }
  return storedValue === 'true'
}

export async function saveReduceEffectsPreference(enabled) {
  if (typeof enabled !== 'boolean') {
    throw new NotesStorageError('The reduce-effects setting must be on or off.')
  }

  try {
    getStorage().setItem(REDUCE_EFFECTS_STORAGE_KEY, String(enabled))
  } catch (cause) {
    throw new NotesStorageError('The reduce-effects setting could not be saved. Your previous setting was kept.', cause)
  }
}

function getStorage() {
  if (typeof window === 'undefined' || !window.localStorage) {
    throw new Error('Browser storage is unavailable.')
  }
  return window.localStorage
}

function toIsoTimestamp(value) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) throw new RangeError('A valid timestamp is required.')
  return date.toISOString()
}

function isIsoDateString(value) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function isValidStoredNote(note) {
  return Boolean(
    note &&
    typeof note === 'object' &&
    !Array.isArray(note) &&
    UUID_PATTERN.test(note.id) &&
    typeof note.title === 'string' &&
    note.title.length > 0 &&
    note.title === note.title.trim() &&
    note.title.length <= 100 &&
    typeof note.content === 'string' &&
    note.content.length <= 10000 &&
    isIsoDateString(note.createdAt) &&
    isIsoDateString(note.updatedAt) &&
    Number.isInteger(note.position) &&
    note.position >= 0
  )
}

function isValidStoredNotes(notes) {
  if (!Array.isArray(notes) || !notes.every(isValidStoredNote)) return false
  return new Set(notes.map((note) => note.position)).size === notes.length
}
