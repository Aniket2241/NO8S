import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createNote,
  loadReduceEffectsPreference,
  loadNotes,
  NotesStorageError,
  saveReduceEffectsPreference,
  saveNotes,
  updateNote,
  validateNoteDraft,
} from './notesStorage.js'

const FIRST_ID = '11111111-1111-4111-8111-111111111111'
const SECOND_ID = '22222222-2222-4222-8222-222222222222'

function makeNote(id = FIRST_ID, position = 0) {
  return createNote(
    { title: 'Example note', content: '' },
    { id, position, now: new Date('2026-12-30T00:00:00.000Z') },
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('note validation', () => {
  it('trims surrounding title whitespace and permits empty content', () => {
    expect(validateNoteDraft({ title: '  A thought  ', content: '' })).toEqual({
      value: { title: 'A thought', content: '' },
      errors: {},
      isValid: true,
    })
  })

  it('rejects blank titles and values beyond the length limits', () => {
    expect(validateNoteDraft({ title: '  ', content: '' }).errors.title).toBe('Enter a title.')
    expect(validateNoteDraft({ title: 't'.repeat(101), content: '' }).errors.title)
      .toBe('Title must be 100 characters or fewer.')
    expect(validateNoteDraft({ title: 'Valid', content: 'c'.repeat(10001) }).errors.content)
      .toBe('Content must be 10,000 characters or fewer.')
  })

  it('creates UUID notes with ISO timestamps and updates without changing position', () => {
    const note = makeNote(FIRST_ID, 3)
    const updated = updateNote(note, { title: ' Revised ', content: 'Updated text' }, new Date('2026-12-31T01:02:03.000Z'))

    expect(note).toMatchObject({
      id: FIRST_ID,
      title: 'Example note',
      createdAt: '2026-12-30T00:00:00.000Z',
      updatedAt: '2026-12-30T00:00:00.000Z',
      position: 3,
    })
    expect(updated).toMatchObject({
      id: FIRST_ID,
      title: 'Revised',
      content: 'Updated text',
      createdAt: note.createdAt,
      updatedAt: '2026-12-31T01:02:03.000Z',
      position: 3,
    })
  })
})

describe('async note storage', () => {
  it('loads an empty list when no notes have been saved', async () => {
    await expect(loadNotes()).resolves.toEqual([])
  })

  it('loads valid notes in saved position order', async () => {
    const later = makeNote(SECOND_ID, 1)
    const earlier = makeNote(FIRST_ID, 0)
    localStorage.setItem('noteform.notes.v1', JSON.stringify([later, earlier]))

    await expect(loadNotes()).resolves.toEqual([earlier, later])
  })

  it.each([
    ['malformed JSON', '{'],
    ['invalid position', JSON.stringify([{ ...makeNote(), position: -1 }])],
    ['duplicate positions', JSON.stringify([makeNote(FIRST_ID, 0), makeNote(SECOND_ID, 0)])],
  ])('rejects %s and leaves the saved value untouched', async (_description, value) => {
    localStorage.setItem('noteform.notes.v1', value)

    await expect(loadNotes()).rejects.toBeInstanceOf(NotesStorageError)
    expect(localStorage.getItem('noteform.notes.v1')).toBe(value)
  })

  it('reports read failures with a user-facing message', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    await expect(loadNotes()).rejects.toMatchObject({
      name: 'NotesStorageError',
      message: expect.stringContaining('Saved notes could not be read'),
    })
  })

  it('does not replace previously saved data when a write fails', async () => {
    const savedValue = JSON.stringify([makeNote()])
    localStorage.setItem('noteform.notes.v1', savedValue)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota exceeded', 'QuotaExceededError')
    })

    await expect(saveNotes([makeNote(SECOND_ID)])).rejects.toMatchObject({
      name: 'NotesStorageError',
      message: expect.stringContaining('previous saved data was kept'),
    })
    expect(localStorage.getItem('noteform.notes.v1')).toBe(savedValue)
  })
})

describe('reduce-effects preference storage', () => {
  it('defaults to off and persists both preference values', async () => {
    await expect(loadReduceEffectsPreference()).resolves.toBe(false)

    await saveReduceEffectsPreference(true)
    await expect(loadReduceEffectsPreference()).resolves.toBe(true)

    await saveReduceEffectsPreference(false)
    await expect(loadReduceEffectsPreference()).resolves.toBe(false)
  })

  it('rejects an invalid saved preference without replacing it', async () => {
    localStorage.setItem('noteform.reduce-effects.v1', 'sometimes')

    await expect(loadReduceEffectsPreference()).rejects.toBeInstanceOf(NotesStorageError)
    await expect(saveReduceEffectsPreference('true')).rejects.toBeInstanceOf(NotesStorageError)
    expect(localStorage.getItem('noteform.reduce-effects.v1')).toBe('sometimes')
  })

  it('keeps the previous preference when writing fails', async () => {
    localStorage.setItem('noteform.reduce-effects.v1', 'false')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota exceeded', 'QuotaExceededError')
    })

    await expect(saveReduceEffectsPreference(true)).rejects.toMatchObject({
      name: 'NotesStorageError',
      message: expect.stringContaining('previous setting was kept'),
    })
    expect(localStorage.getItem('noteform.reduce-effects.v1')).toBe('false')
  })
})
