import { Component, Suspense, lazy } from 'react'

const InteractiveScene = lazy(() => import('../3d/InteractiveScene.jsx'))

function StaticBackground() {
  return <div className="scene-static-fallback" data-testid="scene-fallback" aria-hidden="true" />
}

class SceneBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return <StaticBackground />
    return this.props.children
  }
}

function BackgroundStage() {
  return (
    <div className="interactive-background" aria-hidden="true" style={{ pointerEvents: 'none' }}>
      <SceneBoundary>
        <Suspense fallback={<StaticBackground />}>
          <InteractiveScene />
        </Suspense>
      </SceneBoundary>
    </div>
  )
}

export default BackgroundStage
