import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MotionConfig } from 'motion/react'
import PrototypeCard from './components/PrototypeCard.jsx'

function renderReducedMotionPrototype() {
  return render(
    <MotionConfig reducedMotion="always">
      <PrototypeCard />
    </MotionConfig>,
  )
}

describe('PrototypeCard editor and delete preview', () => {
  it('opens the editor, traps Tab, closes with Escape, and restores focus', async () => {
    renderReducedMotionPrototype()
    const openButton = screen.getByRole('button', { name: /Open sample note/ })

    fireEvent.click(openButton)

    const dialog = await screen.findByRole('dialog', { name: 'Small moments, big ideas.' })
    const closeButton = screen.getByRole('button', { name: 'Close sample editor' })
    const contentField = screen.getByRole('textbox', { name: 'Note' })
    await waitFor(() => expect(closeButton).toHaveFocus())

    fireEvent.keyDown(closeButton, { key: 'Tab', shiftKey: true })
    expect(contentField).toHaveFocus()
    fireEvent.keyDown(contentField, { key: 'Tab' })
    expect(closeButton).toHaveFocus()

    fireEvent.keyDown(dialog, { key: 'Escape' })
    await waitFor(() => expect(screen.getByRole('button', { name: /Open sample note/ })).toHaveFocus(), { timeout: 1000 })
  })

  it('starts the dissolve only after delete confirmation', async () => {
    render(<PrototypeCard />)

    fireEvent.click(screen.getByRole('button', { name: 'Delete sample note' }))
    expect(await screen.findByRole('alertdialog', { name: 'Delete this note?' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Keep note' })).toHaveFocus())
    expect(screen.queryByTestId('particle-dissolve')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Keep note' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    await waitFor(() => expect(screen.getByRole('button', { name: 'Delete sample note' })).toHaveFocus())
    expect(screen.queryByTestId('particle-dissolve')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Delete sample note' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Delete note' }))

    expect(await screen.findByTestId('particle-dissolve')).toBeInTheDocument()
  })

  it('uses a short non-particle exit when reduced motion is requested', async () => {
    renderReducedMotionPrototype()
    fireEvent.click(screen.getByRole('button', { name: 'Delete sample note' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Delete note' }))

    expect(screen.queryByTestId('particle-dissolve')).not.toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Restore sample card' })).toBeInTheDocument()
  })
})
