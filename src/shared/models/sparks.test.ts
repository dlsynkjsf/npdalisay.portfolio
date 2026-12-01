import { expect, test, vi } from 'vitest'
import {
  addBurst,
  createBurst,
  NO_SPARK_SELECTOR,
  shouldSpark,
  SPARK_COLORS,
  stepFlashes,
  stepParticles,
  type Particle,
} from './sparks'

test('burst makes 12 pixels at the pointer', () => {
  for (const random of [() => 0, () => 0.99]) {
    const burst = createBurst(40, 70, random)

    expect(burst).toHaveLength(12)
    for (const { x, y, size, color, lifeMs, ageMs } of burst) {
      expect({ x, y, ageMs }).toEqual({ x: 40, y: 70, ageMs: 0 })
      expect(SPARK_COLORS).toContain(color)
      expect([2, 3]).toContain(size)
      expect(lifeMs).toBeGreaterThanOrEqual(480)
      expect(lifeMs).toBeLessThanOrEqual(780)
    }
  }
})

test('stepParticles moves, ages, applies gravity, and drops dead particles', () => {
  const particle: Particle = {
    x: 3, y: 5, vx: 0.02, vy: -0.03, size: 2, color: '#171817', lifeMs: 480, ageMs: 0,
  }
  const [moved, ...rest] = stepParticles([particle, { ...particle, ageMs: 470 }], 10)

  expect(rest).toHaveLength(0)
  expect(moved.ageMs).toBe(10)
  expect(moved.x).toBeCloseTo(3.2)
  expect(moved.y).toBeCloseTo(4.79)
  expect(moved.vy).toBeCloseTo(-0.021)
  expect(particle.ageMs).toBe(0)
})

test('addBurst keeps the newest 60 particles', () => {
  const current = Array.from({ length: 5 }, (_, i) => createBurst(i, 0, () => 0)).flat()
  const newest = createBurst(5, 0, () => 0)

  expect(addBurst(current, newest)).toEqual([...current.slice(12), ...newest])
  expect(current).toHaveLength(60)
})

test('flashes expire after 160ms', () => {
  const flash = { x: 40, y: 70, ageMs: 0 }

  expect(stepFlashes([flash, { ...flash, ageMs: 1 }], 159)).toEqual([
    { ...flash, ageMs: 159 },
  ])
})

test('shouldSpark skips fields and opted-out regions', () => {
  const closest = vi.fn<(_selector: string) => object | null>().mockReturnValueOnce({})
    .mockReturnValue(null)
  const target = { closest }

  expect(shouldSpark(null)).toBe(false)
  expect(shouldSpark(target)).toBe(false)
  expect(shouldSpark(target)).toBe(true)
  expect(closest).toHaveBeenNthCalledWith(1, NO_SPARK_SELECTOR)
  expect(closest).toHaveBeenNthCalledWith(2, NO_SPARK_SELECTOR)
})
