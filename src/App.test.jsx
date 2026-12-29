import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App.jsx'

vi.mock('./3d/InteractiveScene.jsx', () => ({
  default: () => <div data-testid="mock-interactive-scene" />,
}))

describe('App', () => {
  it('renders the visual direction, palette, and sample card', async () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: /make room for brilliant thinking/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Color with a pulse.' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'One thought, caught in glass.' })).toBeInTheDocument()
    const scene = await screen.findByTestId('mock-interactive-scene')
    expect(scene).toBeInTheDocument()
    expect(scene.parentElement).toHaveStyle({ pointerEvents: 'none' })
  })

  it('keeps the delete X from opening the sample card', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Delete sample note' }))

    expect(screen.getByRole('alertdialog')).toHaveTextContent('Delete this note?')
    expect(screen.queryByTestId('particle-dissolve')).not.toBeInTheDocument()
    expect(screen.queryByText(/Sample card selected/)).not.toBeInTheDocument()
  })

  it('pauses tilt while dragging and suppresses the click after a drag', async () => {
    render(<App />)
    const card = screen.getByTestId('prototype-card')
    const openButton = screen.getByRole('button', { name: /Open sample note/ })

    fireEvent.pointerDown(openButton, { clientX: 10, clientY: 10, button: 0, pointerId: 1 })
    fireEvent.pointerMove(openButton, { clientX: 30, clientY: 15, pointerId: 1 })
    await waitFor(() => expect(card).toHaveClass('is-dragging'))
    fireEvent.pointerUp(openButton, { clientX: 30, clientY: 15, pointerId: 1 })
    await waitFor(() => expect(card).not.toHaveClass('is-dragging'))
    fireEvent.click(openButton)

    expect(screen.queryByText(/Sample card selected/)).not.toBeInTheDocument()
  })
})
