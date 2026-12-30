import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import BackgroundStage from './BackgroundStage.jsx'

vi.mock('../3d/InteractiveScene.jsx', () => ({
  default: () => {
    throw new Error('WebGL is unavailable')
  },
}))

describe('BackgroundStage', () => {
  function mockWebGLContext(getContext) {
    const originalDescriptor = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'getContext')
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { configurable: true, value: getContext })
    return () => {
      if (originalDescriptor) Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', originalDescriptor)
      else delete HTMLCanvasElement.prototype.getContext
    }
  }

  it('uses the static fallback when the browser cannot create a WebGL context', async () => {
    const restoreGetContext = mockWebGLContext(() => null)
    const onUnavailable = vi.fn()
    try {
      render(<BackgroundStage onUnavailable={onUnavailable} />)

      expect(await screen.findByTestId('scene-fallback')).toBeInTheDocument()
      await waitFor(() => expect(onUnavailable).toHaveBeenCalledOnce())
      expect(screen.queryByTestId('scene-canvas')).not.toBeInTheDocument()
    } finally {
      restoreGetContext()
    }
  })

  it('shows a static fallback and reports an unavailable 3D scene', async () => {
    const restoreGetContext = mockWebGLContext(() => ({}))
    const onUnavailable = vi.fn()
    try {
      render(<BackgroundStage onUnavailable={onUnavailable} />)

      expect(await screen.findByTestId('scene-fallback')).toBeInTheDocument()
      await waitFor(() => expect(onUnavailable).toHaveBeenCalledOnce())
    } finally {
      restoreGetContext()
    }
  })
})
