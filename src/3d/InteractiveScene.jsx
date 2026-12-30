import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'

function FloatingShape({ reduceMotion }) {
  const groupRef = useRef(null)
  const pointerRef = useRef({ x: 0, y: 0 })
  const motionEnabledRef = useRef(true)

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    motionEnabledRef.current = !reduceMotion && !motionPreference.matches

    function handleMotionChange(event) {
      motionEnabledRef.current = !reduceMotion && !event.matches
    }

    function handlePointerMove(event) {
      pointerRef.current.x = (event.clientX / window.innerWidth - 0.5) * 2
      pointerRef.current.y = (event.clientY / window.innerHeight - 0.5) * 2
    }

    if (motionPreference.addEventListener) motionPreference.addEventListener('change', handleMotionChange)
    else motionPreference.addListener(handleMotionChange)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    return () => {
      if (motionPreference.removeEventListener) motionPreference.removeEventListener('change', handleMotionChange)
      else motionPreference.removeListener(handleMotionChange)
      window.removeEventListener('pointermove', handlePointerMove)
    }
  }, [reduceMotion])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const group = groupRef.current
    if (!motionEnabledRef.current) return
    group.rotation.y += delta * 0.035
    group.rotation.x += (pointerRef.current.y * 0.12 - group.rotation.x) * 0.025
    group.rotation.z += (pointerRef.current.x * 0.16 - group.rotation.z) * 0.025
    group.position.y = Math.sin(state.clock.elapsedTime * 0.22) * 0.1
  })

  return (
    <group ref={groupRef} position={[3.25, 0.15, -0.2]}>
      <mesh>
        <icosahedronGeometry args={[2.35, 1]} />
        <meshStandardMaterial color="#d9ff67" wireframe transparent opacity={0.23} />
      </mesh>
      <mesh rotation={[0.45, 0.2, 0.4]}>
        <torusGeometry args={[2.85, 0.012, 8, 96]} />
        <meshBasicMaterial color="#ff715f" transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[1.1, -0.4, 0.2]}>
        <torusGeometry args={[3.1, 0.008, 8, 96]} />
        <meshBasicMaterial color="#d9ff67" transparent opacity={0.28} />
      </mesh>
    </group>
  )
}

function InteractiveScene({ reduceMotion = false, onCanvasCreated }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 9], fov: 46 }}
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      data-testid="scene-canvas"
      aria-hidden="true"
      onCreated={(state) => onCanvasCreated?.(state.gl.domElement)}
    >
      <ambientLight intensity={0.8} />
      <FloatingShape reduceMotion={reduceMotion} />
    </Canvas>
  )
}

export default InteractiveScene
