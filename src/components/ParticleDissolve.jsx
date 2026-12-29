import { motion } from 'motion/react'

const PARTICLES = Array.from({ length: 22 }, (_, index) => ({
  id: index,
  left: `${8 + ((index * 37) % 84)}%`,
  top: `${10 + ((index * 53) % 76)}%`,
  x: ((index * 41) % 180) - 90,
  y: ((index * 67) % 190) - 95,
  size: 5 + ((index * 7) % 9),
  delay: (index % 8) * 0.025,
  color: index % 3 === 0 ? 'var(--color-coral)' : index % 3 === 1 ? 'var(--color-lime)' : '#fff8ff',
}))

function ParticleDissolve() {
  return (
    <div className="particle-dissolve" aria-hidden="true" data-testid="particle-dissolve">
      {PARTICLES.map((particle) => (
        <motion.span
          className="dissolve-particle"
          key={particle.id}
          style={{ left: particle.left, top: particle.top, width: particle.size, height: particle.size, backgroundColor: particle.color }}
          initial={{ opacity: 0.9, scale: 1, x: 0, y: 0, rotate: 0 }}
          animate={{ opacity: 0, scale: 0, x: particle.x, y: particle.y, rotate: particle.id * 23 }}
          transition={{ duration: 0.68, delay: particle.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

export default ParticleDissolve
