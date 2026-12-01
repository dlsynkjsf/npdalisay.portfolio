export type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  lifeMs: number
  ageMs: number
}

export type Flash = { x: number; y: number; ageMs: number }

export const SPARK_COLORS = ['#8b342f', '#171817', '#9dadb3', '#d5a49a', '#632521'] as const
export const PARTICLES_PER_BURST = 12
export const MAX_PARTICLES = 60
export const FLASH_MS = 160
export const NO_SPARK_SELECTOR = 'input, textarea, select, [contenteditable], [data-no-sparks]'

export function createBurst(x: number, y: number, random = Math.random): Particle[] {
  return Array.from({ length: PARTICLES_PER_BURST }, (_, i) => {
    const angle = (i / PARTICLES_PER_BURST) * Math.PI * 2 + random() * 0.4
    const speed = 0.022 + random() * 0.03
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.03,
      size: random() < 0.35 ? 3 : 2,
      color: SPARK_COLORS[i % SPARK_COLORS.length],
      lifeMs: 480 + random() * 300,
      ageMs: 0,
    }
  })
}

export function stepParticles(particles: readonly Particle[], dtMs: number): Particle[] {
  const next: Particle[] = []
  for (const particle of particles) {
    const ageMs = particle.ageMs + dtMs
    if (ageMs >= particle.lifeMs) continue

    const vy = particle.vy + 0.0009 * dtMs
    next.push({
      ...particle,
      x: particle.x + particle.vx * dtMs,
      y: particle.y + vy * dtMs,
      vy,
      ageMs,
    })
  }
  return next
}

export function addBurst(current: readonly Particle[], burst: readonly Particle[]): Particle[] {
  return [...current, ...burst].slice(-MAX_PARTICLES)
}

export function stepFlashes(flashes: readonly Flash[], dtMs: number): Flash[] {
  const next: Flash[] = []
  for (const flash of flashes) {
    const ageMs = flash.ageMs + dtMs
    if (ageMs < FLASH_MS) next.push({ ...flash, ageMs })
  }
  return next
}

export function shouldSpark(target: { closest(sel: string): unknown } | null): boolean {
  return target !== null && !target.closest(NO_SPARK_SELECTOR)
}
