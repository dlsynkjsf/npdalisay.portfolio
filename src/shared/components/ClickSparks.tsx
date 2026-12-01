import { useEffect, useRef, useSyncExternalStore } from 'react'
import {
  addBurst,
  createBurst,
  shouldSpark,
  stepFlashes,
  stepParticles,
  type Flash,
  type Particle,
} from '../models/sparks'
import { useSound } from '../viewModels/sound'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function subscribeToReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function getReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

export function ClickSparks() {
  const reduceMotion = useSyncExternalStore(subscribeToReducedMotion, getReducedMotion, () => true)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { play } = useSound()

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (reduceMotion || !canvas || !context) return

    let particles: Particle[] = []
    let flashes: Flash[] = []
    let scale = 4
    let frame: number | null = null
    let previousTime = 0

    function pause() {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
    }

    function resume() {
      if (frame !== null || document.hidden || (!particles.length && !flashes.length)) return
      previousTime = performance.now()
      frame = requestAnimationFrame(draw)
    }

    const draw = (time: number) => {
      const dt = Math.min(48, Math.max(0, time - previousTime))
      previousTime = time
      frame = null
      if (document.hidden) return

      particles = stepParticles(particles, dt)
      flashes = stepFlashes(flashes, dt)
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.globalAlpha = 1
      for (const { x, y, ageMs } of flashes) {
        const radius = ageMs < 80 ? 3 : 2
        context.fillStyle = '#171817'
        context.fillRect(x - radius, y, radius * 2 + 1, 1)
        context.fillRect(x, y - radius, 1, radius * 2 + 1)
        context.fillStyle = '#f7f1e3'
        context.fillRect(x, y, 1, 1)
      }
      for (const { x, y, size, color, ageMs, lifeMs } of particles) {
        context.globalAlpha = 1 - ageMs / lifeMs
        context.fillStyle = color
        context.fillRect(Math.round(x), Math.round(y), size, size)
      }

      if (particles.length || flashes.length) frame = requestAnimationFrame(draw)
    }

    const resize = () => {
      const { innerWidth, innerHeight } = window
      scale = innerWidth >= 2000 ? 6 : innerWidth >= 1000 ? 4 : 3
      canvas.width = Math.ceil(innerWidth / scale)
      canvas.height = Math.ceil(innerHeight / scale)
      canvas.style.width = `${canvas.width * scale}px`
      canvas.style.height = `${canvas.height * scale}px`
    }

    function onPointerDown(event: PointerEvent) {
      if (document.hidden || !(event.target instanceof Element) || !shouldSpark(event.target)) return

      const x = event.clientX / scale
      const y = event.clientY / scale
      particles = addBurst(particles, createBurst(x, y))
      flashes.push({ x: Math.round(x), y: Math.round(y), ageMs: 0 })
      play('spark')
      resume()
    }

    function onVisibilityChange() {
      if (document.hidden) pause()
      else resume()
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      pause()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [play, reduceMotion])

  if (reduceMotion) return null
  return <canvas ref={canvasRef} className="click-sparks" aria-hidden="true" />
}
