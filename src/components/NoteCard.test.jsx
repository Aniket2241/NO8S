import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import NoteCard from './NoteCard.jsx'

const note = {
  id: '11111111-1111-4111-8111-111111111111',
  title: 'Pointer test',
  content: 'A test note.',
  updatedAt: '2026-12-30T00:00:00.000Z',
}

describe('NoteCard', () => {
  it('resets pointer lighting after the pointer leaves', () => {
    render(
      <NoteCard
        note={note}
        canMoveUp={false}
        canMoveDown={false}
        isDragging={false}
        onDelete={vi.fn()}
        onDragHandlePointerCancel={vi.fn()}
        onDragHandlePointerDown={vi.fn()}
        onDragHandlePointerMove={vi.fn()}
        onDragHandlePointerUp={vi.fn()}
        onMoveDown={vi.fn()}
        onMoveUp={vi.fn()}
        onOpen={vi.fn()}
        reorderDisabled={false}
      />,
    )
    const card = screen.getByRole('article')
    card.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 200 })

    fireEvent.pointerMove(card, { pointerType: 'mouse', clientX: 150, clientY: 50 })
    expect(card.style.getPropertyValue('--pointer-x')).toBe('75%')
    expect(card.style.getPropertyValue('--pointer-y')).toBe('25%')

    fireEvent.pointerLeave(card)
    expect(card.style.getPropertyValue('--pointer-x')).toBe('50%')
    expect(card.style.getPropertyValue('--pointer-y')).toBe('50%')
  })
})
