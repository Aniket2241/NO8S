import { Component, Suspense, lazy, useCallback, useEffect, useState } from 'react'

const InteractiveScene = lazy(() => import('../3d/InteractiveScene.jsx'))

function StaticBackground() {
  return <div className="scene-static-fallback" data-testid="scene-fallback" aria-hidden="true" />
}

function hasWebGLSupport() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl'),
    )
  } catch {
    return false
  }
}

class SceneBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    this.props.onFailure?.(error)
  }

  render() {
    if (this.state.failed) return <StaticBackground />
    return this.props.children
  }
}

function BackgroundStage({ reduceMotion = false, onUnavailable }) {
  const [webglSupported] = useState(hasWebGLSupport)
  const [sceneFailed, setSceneFailed] = useState(false)
  const [canvas, setCanvas] = useState(null)

  useEffect(() => {
    if (!webglSupported) onUnavailable?.()
  }, [onUnavailable, webglSupported])

  const failScene = useCallback(() => {
    setSceneFailed(true)
    onUnavailable?.()
  }, [onUnavailable])

  useEffect(() => {
    if (!canvas) return undefined

    function handleContextLost(event) {
      event.preventDefault()
      failScene()
    }

    canvas.addEventListener('webglcontextlost', handleContextLost)
    return () => canvas.removeEventListener('webglcontextlost', handleContextLost)
  }, [canvas, failScene])

  function handleCanvasCreated(nextCanvas) {
    setCanvas(nextCanvas)
  }

  return (
    <div className="interactive-background" aria-hidden="true" style={{ pointerEvents: 'none' }}>
      {webglSupported !== true || sceneFailed ? <StaticBackground /> : (
        <SceneBoundary onFailure={failScene}>
          <Suspense fallback={<StaticBackground />}>
            <InteractiveScene reduceMotion={reduceMotion} onCanvasCreated={handleCanvasCreated} />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  )
}

export default BackgroundStage
