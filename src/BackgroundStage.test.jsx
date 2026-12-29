import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import BackgroundStage from './components/BackgroundStage.jsx'

vi.mock('./3d/InteractiveScene.jsx', () => ({
  default: function FailingScene() {
    throw new Error('Simulated 3D scene failure')
  },
}))

describe('BackgroundStage', () => {
  it('shows its static fallback when the 3D scene fails to load', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    try {
      render(<BackgroundStage />)

      expect(await screen.findByTestId('scene-fallback')).toBeInTheDocument()
    } finally {
      consoleError.mockRestore()
    }
  })
})
