import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'

vi.mock('./3d/InteractiveScene.jsx', () => ({
  default: () => <div data-testid="mock-interactive-scene" />,
}))

vi.mock('./components/BackgroundStage.jsx', () => ({
  default: () => <div data-testid="mock-background-stage" aria-hidden="true" />,
}))

vi.mock('./storage/notesStorage.js', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    loadNotes: vi.fn(),
    loadReduceEffectsPreference: vi.fn(),
    saveNotes: vi.fn(),
    saveReduceEffectsPreference: vi.fn(),
  }
})

import * as storage from './storage/notesStorage.js'

const NOTE = {
  id: '11111111-1111-4111-8111-111111111111',
  title: 'Small moments',
  content: 'A note worth keeping.',
  createdAt: '2026-12-30T00:00:00.000Z',
  updatedAt: '2026-12-30T00:00:00.000Z',
  position: 0,
}
const NOTE_TWO = {
  id: '22222222-2222-4222-8222-222222222222',
  title: 'Launch planning',
  content: 'Call Alice about the schedule.',
  createdAt: '2026-12-30T00:00:00.000Z',
  updatedAt: '2026-12-30T00:00:00.000Z',
  position: 1,
}

beforeEach(() => {
  vi.clearAllMocks()
  storage.loadNotes.mockResolvedValue([])
  storage.loadReduceEffectsPreference.mockResolvedValue(false)
  storage.saveNotes.mockResolvedValue(undefined)
  storage.saveReduceEffectsPreference.mockResolvedValue(undefined)
})

describe('notes app', () => {
  it('loads and shows the empty state', async () => {
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Start with a thought.' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Write your first note' })).toBeInTheDocument()
  })

  it('shows a storage read error and lets the user retry', async () => {
    storage.loadNotes.mockRejectedValueOnce(new Error('Saved notes could not be read.'))
      .mockResolvedValueOnce([NOTE])
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Saved notes could not be read.')
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('button', { name: 'Open note: Small moments' })).toBeInTheDocument()
  })

  it('creates a note and persists its validated fields', async () => {
    render(<App />)
    fireEvent.click(await screen.findByRole('button', { name: 'Write your first note' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), { target: { value: '  First thought  ' } })
    fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), { target: { value: 'A beginning.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save note' }))

    const savedNotes = storage.saveNotes.mock.calls[0][0]
    expect(savedNotes).toHaveLength(1)
    expect(savedNotes[0]).toMatchObject({ title: 'First thought', content: 'A beginning.', position: 0 })
    expect(savedNotes[0].id).toMatch(/^[0-9a-f-]{36}$/i)
    expect(await screen.findByRole('button', { name: 'Open note: First thought' })).toBeInTheDocument()
  })

  it('shows validation errors and keeps the editor open', async () => {
    render(<App />)
    fireEvent.click(await screen.findByRole('button', { name: 'New note' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save note' }))

    expect(await screen.findByText('Enter a title.')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Catch a new thought.' })).toBeInTheDocument()
    expect(storage.saveNotes).not.toHaveBeenCalled()
  })

  it('edits a note while keeping its position and showing save errors with the draft intact', async () => {
    storage.loadNotes.mockResolvedValue([NOTE])
    storage.saveNotes.mockRejectedValueOnce(new Error('Notes could not be saved.'))
    render(<App />)

    fireEvent.click(await screen.findByRole('button', { name: 'Open note: Small moments' }))
    const titleField = screen.getByRole('textbox', { name: 'Title' })
    fireEvent.change(titleField, { target: { value: 'A revised thought' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save note' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Notes could not be saved.')
    expect(titleField).toHaveValue('A revised thought')
    expect(storage.saveNotes.mock.calls[0][0][0]).toMatchObject({
      id: NOTE.id,
      title: 'A revised thought',
      position: NOTE.position,
    })
    expect(screen.getByRole('dialog', { name: 'Edit this thought.' })).toBeInTheDocument()
  })

  it('asks before discarding changes and keeps the draft when the user cancels', async () => {
    render(<App />)
    fireEvent.click(await screen.findByRole('button', { name: 'New note' }))
    const titleField = screen.getByRole('textbox', { name: 'Title' })
    fireEvent.change(titleField, { target: { value: 'Unsaved idea' } })
    fireEvent.click(screen.getByRole('button', { name: 'Close editor' }))

    const discardDialog = await screen.findByRole('alertdialog', { name: 'Discard your changes?' })
    fireEvent.click(within(discardDialog).getByRole('button', { name: 'Keep editing' }))
    expect(await screen.findByRole('textbox', { name: 'Title' })).toHaveValue('Unsaved idea')

    fireEvent.click(screen.getByRole('button', { name: 'Close editor' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Discard changes' }))
    expect(screen.queryByRole('dialog', { name: 'Catch a new thought.' })).not.toBeInTheDocument()
  })

  it('deletes only after confirmation and preserves the note when canceled', async () => {
    storage.loadNotes.mockResolvedValue([NOTE])
    render(<App />)

    fireEvent.click(await screen.findByRole('button', { name: 'Delete note: Small moments' }))
    const deleteDialog = await screen.findByRole('alertdialog', { name: 'Delete this note?' })
    fireEvent.click(within(deleteDialog).getByRole('button', { name: 'Keep note' }))
    expect(await screen.findByRole('button', { name: 'Open note: Small moments' })).toBeInTheDocument()
    expect(storage.saveNotes).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Delete note: Small moments' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Delete note' }))
    await waitFor(() => expect(storage.saveNotes).toHaveBeenCalledWith([]))
    expect(await screen.findByRole('heading', { name: 'Start with a thought.' })).toBeInTheDocument()
  })

  it('shows the particle dissolve while a confirmed deletion is being saved', async () => {
    storage.loadNotes.mockResolvedValue([NOTE])
    let finishSave
    storage.saveNotes.mockReturnValueOnce(new Promise((resolve) => { finishSave = resolve }))
    render(<App />)

    fireEvent.click(await screen.findByRole('button', { name: 'Delete note: Small moments' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Delete note' }))
    expect(await screen.findByTestId('particle-dissolve')).toBeInTheDocument()
    finishSave()
    expect(await screen.findByRole('heading', { name: 'Start with a thought.' })).toBeInTheDocument()
  })

  it('closes the delete dialog with Escape and restores focus to its opener', async () => {
    storage.loadNotes.mockResolvedValue([NOTE])
    render(<App />)

    const deleteButton = await screen.findByRole('button', { name: 'Delete note: Small moments' })
    fireEvent.click(deleteButton)
    const deleteDialog = await screen.findByRole('alertdialog', { name: 'Delete this note?' })
    fireEvent.keyDown(deleteDialog, { key: 'Escape' })

    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(deleteButton).toHaveFocus()
  })

  it('keeps a delete dialog open and reports a failed delete', async () => {
    storage.loadNotes.mockResolvedValue([NOTE])
    storage.saveNotes.mockRejectedValueOnce(new Error('Your previous saved data was kept.'))
    render(<App />)

    fireEvent.click(await screen.findByRole('button', { name: 'Delete note: Small moments' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Delete note' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Your previous saved data was kept.')
    expect(screen.getByRole('alertdialog', { name: 'Delete this note?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open note: Small moments' })).toBeInTheDocument()
  })

  it('searches note titles and content without regard to case and can clear the query', async () => {
    storage.loadNotes.mockResolvedValue([NOTE, NOTE_TWO])
    render(<App />)
    const search = await screen.findByRole('searchbox', { name: 'Search notes by title or content' })

    fireEvent.change(search, { target: { value: 'LAUNCH' } })
    expect(screen.getByRole('button', { name: 'Open note: Launch planning' })).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Open note: Small moments' })).not.toBeInTheDocument())

    fireEvent.change(search, { target: { value: 'ALICE' } })
    expect(screen.getByRole('button', { name: 'Open note: Launch planning' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByRole('button', { name: 'Open note: Small moments' })).toBeInTheDocument()
  })

  it('shows a distinct no-results state for a non-empty query', async () => {
    storage.loadNotes.mockResolvedValue([NOTE])
    render(<App />)
    const search = await screen.findByRole('searchbox', { name: 'Search notes by title or content' })
    fireEvent.change(search, { target: { value: 'not here' } })

    expect(await screen.findByRole('status')).toHaveTextContent('No notes found.')
    expect(screen.getAllByRole('button', { name: 'Clear search' })).toHaveLength(2)
  })

  it('persists keyboard reordering and saves normalized positions', async () => {
    storage.loadNotes.mockResolvedValue([NOTE, NOTE_TWO])
    render(<App />)
    fireEvent.click(await screen.findByRole('button', { name: 'Move Small moments down' }))

    await waitFor(() => expect(storage.saveNotes).toHaveBeenCalled())
    expect(storage.saveNotes.mock.calls[0][0].map(({ id, position }) => ({ id, position }))).toEqual([
      { id: NOTE_TWO.id, position: 0 },
      { id: NOTE.id, position: 1 },
    ])
  })

  it('restores the previous order and reports a failed reorder save', async () => {
    storage.loadNotes.mockResolvedValue([NOTE, NOTE_TWO])
    storage.saveNotes.mockRejectedValueOnce(new Error('The previous order was kept.'))
    render(<App />)
    fireEvent.click(await screen.findByRole('button', { name: 'Move Small moments down' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('The previous order was kept.')
    expect(screen.getAllByRole('button', { name: /^Open note:/ }).map((button) => button.getAttribute('aria-label'))).toEqual([
      'Open note: Small moments',
      'Open note: Launch planning',
    ])
  })

  it('disables all reorder controls while a search query is active', async () => {
    storage.loadNotes.mockResolvedValue([NOTE, NOTE_TWO])
    render(<App />)
    const search = await screen.findByRole('searchbox', { name: 'Search notes by title or content' })
    fireEvent.change(search, { target: { value: 'small' } })

    expect(screen.getByRole('button', { name: 'Drag to reorder Small moments' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Move Small moments down' })).toBeDisabled()
    expect(screen.getByText('Clear search to reorder notes.')).toBeInTheDocument()
  })

  it('supports pointer dragging between cards and persists the resulting order', async () => {
    storage.loadNotes.mockResolvedValue([NOTE, NOTE_TWO])
    render(<App />)
    const handle = await screen.findByRole('button', { name: 'Drag to reorder Small moments' })
    const originalElementFromPoint = document.elementFromPoint
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: () => document.querySelector(`[data-note-card-id="${NOTE_TWO.id}"]`),
    })

    try {
      fireEvent.pointerDown(handle, { pointerId: 4, pointerType: 'touch', button: 0, clientX: 5, clientY: 5 })
      fireEvent.pointerMove(handle, { pointerId: 4, pointerType: 'touch', clientX: 70, clientY: 80 })
      fireEvent.pointerUp(handle, { pointerId: 4, pointerType: 'touch', clientX: 70, clientY: 80 })

      await waitFor(() => expect(storage.saveNotes).toHaveBeenCalled())
      expect(storage.saveNotes.mock.calls[0][0].map((note) => note.id)).toEqual([NOTE_TWO.id, NOTE.id])
    } finally {
      if (originalElementFromPoint) {
        Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: originalElementFromPoint })
      } else {
        delete document.elementFromPoint
      }
    }
  })

  it('loads and saves the reduce-effects preference', async () => {
    storage.loadReduceEffectsPreference.mockResolvedValue(false)
    render(<App />)
    const toggle = await screen.findByRole('switch', { name: 'Reduce effects' })
    expect(toggle).not.toBeChecked()

    fireEvent.click(toggle)

    await waitFor(() => expect(storage.saveReduceEffectsPreference).toHaveBeenCalledWith(true))
    expect(await screen.findByRole('switch', { name: 'Reduce effects', checked: true })).toBeInTheDocument()
    expect(document.querySelector('.notes-page')).toHaveClass('reduce-effects')
  })

  it('shows preference load failures and allows retry without overwriting the saved value', async () => {
    storage.loadReduceEffectsPreference.mockRejectedValueOnce(new Error('The setting is unreadable.'))
      .mockResolvedValueOnce(true)
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('The setting is unreadable.')
    expect(screen.getByRole('switch', { name: 'Reduce effects' })).toBeDisabled()
    expect(storage.saveReduceEffectsPreference).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findByRole('switch', { name: 'Reduce effects', checked: true })).toBeInTheDocument()
  })

  it('keeps the effects switch unchanged and reports a failed preference save', async () => {
    storage.saveReduceEffectsPreference.mockRejectedValueOnce(new Error('The setting could not be saved.'))
    render(<App />)
    const toggle = await screen.findByRole('switch', { name: 'Reduce effects' })
    fireEvent.click(toggle)

    expect(await screen.findByRole('alert')).toHaveTextContent('The setting could not be saved.')
    expect(screen.getByRole('switch', { name: 'Reduce effects' })).not.toBeChecked()
    expect(document.querySelector('.notes-page')).not.toHaveClass('reduce-effects')
  })

  it('keeps reduced effects enabled when the system requests reduced motion', async () => {
    const originalMatchMedia = window.matchMedia
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    })
    try {
      render(<App />)
      const toggle = await screen.findByRole('switch', { name: 'Reduce effects', checked: true })

      expect(toggle).toBeDisabled()
      expect(await screen.findByRole('status')).toHaveTextContent('your system requests reduced motion')
      expect(document.querySelector('.notes-page')).toHaveClass('reduce-effects')
      expect(storage.saveReduceEffectsPreference).not.toHaveBeenCalled()
    } finally {
      if (originalMatchMedia) {
        Object.defineProperty(window, 'matchMedia', { configurable: true, value: originalMatchMedia })
      } else {
        delete window.matchMedia
      }
    }
  })

  it('automatically reduces effects on weak hardware and lets the user turn them back on', async () => {
    const originalMemory = Object.getOwnPropertyDescriptor(navigator, 'deviceMemory')
    const originalCores = Object.getOwnPropertyDescriptor(navigator, 'hardwareConcurrency')
    Object.defineProperty(navigator, 'deviceMemory', { configurable: true, value: 4 })
    Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, value: 8 })
    try {
      render(<App />)
      const toggle = await screen.findByRole('switch', { name: 'Reduce effects', checked: true })
      expect(await screen.findByRole('status')).toHaveTextContent('4 GB of memory or less')

      fireEvent.click(toggle)

      await waitFor(() => expect(storage.saveReduceEffectsPreference).toHaveBeenCalledWith(false))
      expect(screen.getByRole('switch', { name: 'Reduce effects' })).not.toBeChecked()
      expect(document.querySelector('.notes-page')).not.toHaveClass('reduce-effects')
    } finally {
      if (originalMemory) Object.defineProperty(navigator, 'deviceMemory', originalMemory)
      else delete navigator.deviceMemory
      if (originalCores) Object.defineProperty(navigator, 'hardwareConcurrency', originalCores)
      else delete navigator.hardwareConcurrency
    }
  })
})
