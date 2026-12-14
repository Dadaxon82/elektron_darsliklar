import { useEffect, useRef } from 'react'
import { useMotionPref } from '../hooks/motion'

/*
 * Orbital particle field: short coloured dashes on a soft elliptical ring around the
 * heading. Each dash orbits (Kepler-ish: outer ones slower), breathes, points along its
 * radius like a field line, drifts toward the cursor with depth parallax and is pushed
 * away from the cursor by a damped spring.
 */

type RGB = [number, number, number]
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
// Colour regions around the ring (angle 0 = right, clockwise in screen space)
const STOPS = ['#FABC28', '#FF8B32', '#FF4949', '#D94B91', '#8756E8', '#356BFF', '#356BFF', '#8756E8', '#D94B91', '#FF4949', '#FF8B32', '#FABC28'].map(hex)

function colorAt(u: number): RGB {
  const x = (((u % 1) + 1) % 1) * STOPS.length
  const i = Math.floor(x)
  const f = x - i
  const a = STOPS[i]
  const b = STOPS[(i + 1) % STOPS.length]
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
}

interface P {
  a: number // orbital angle
  r: number // radius in ring units (1 = ring)
  depth: number // 0 far … 1 near
  len: number
  w: number
  alpha: number
  speed: number
  phase: number
  tilt: number // dash orientation offset from radial
  color: string
  ox: number
  oy: number
  vx: number
  vy: number
}

function gauss() {
  return (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2 // ≈ N(0, 0.58)
}

function makeParticles(n: number): P[] {
  const ps: P[] = []
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2
    const band = Math.random()
    let r: number
    if (band < 0.62) r = 1 + gauss() * 0.22 // dense ring
    else if (band < 0.92) r = 1.15 + Math.pow(Math.random(), 1.6) * 0.95 // outer haze
    else r = 0.78 + Math.random() * 0.2 // a few inside, never near the centre
    r = Math.max(0.74, r)
    const depth = Math.random()
    const [cr, cg, cb] = colorAt(a / (Math.PI * 2) + gauss() * 0.05)
    const far = Math.min(1, Math.abs(r - 1) * 1.4)
    ps.push({
      a,
      r,
      depth,
      len: 1 + depth * depth * 8 * (1 - far * 0.5),
      w: 1.1 + depth * 1.3,
      alpha: (0.35 + depth * 0.65) * (1 - far * 0.55),
      speed: (0.018 + Math.random() * 0.03) / Math.pow(r, 1.5),
      phase: Math.random() * Math.PI * 2,
      tilt: gauss() * 0.25,
      color: `rgb(${cr | 0},${cg | 0},${cb | 0})`,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
    })
  }
  // Draw far particles first
  return ps.sort((p, q) => p.depth - q.depth)
}

/** clearRef: element (the heading block) the ring must stay clear of. */
export function ParticleBackground({ className = '', clearRef }: { className?: string; clearRef?: React.RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { paused } = useMotionPref()

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    let w = 0, h = 0, dpr = 1
    let clearW = 0, clearH = 0
    let ps: P[] = []
    let raf = 0
    let visible = true
    let last = performance.now()
    let t = Math.random() * 100
    let slowFrames = 0
    const mouse = { x: 0, y: 0, active: false }
    const center = { x: 0, y: 0 }
    const par = { x: 0, y: 0 }
    let scrollRot = 0
    let lastScroll = window.scrollY

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cr = clearRef?.current?.getBoundingClientRect()
      clearW = cr ? cr.width / 2 : 0
      clearH = cr ? cr.height / 2 : 0
      const n = Math.round(Math.min(1900, Math.max(520, (w * h) / 950)))
      ps = makeParticles(n)
      center.x = w / 2
      center.y = h / 2
      if (paused) frame(performance.now(), true)
    }

    const frame = (now: number, still = false) => {
      const dt = still ? 0 : Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt

      // Adaptive quality: drop 25% of particles if we keep missing ~45fps
      if (!still) {
        slowFrames = dt > 0.022 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
        if (slowFrames > 45 && ps.length > 360) {
          ps = ps.filter((_, i) => i % 4 !== 0)
          slowFrames = 0
        }
      }

      const mobile = w < 640
      // Ellipse wraps the wide heading; clean centre is guaranteed by r ≥ 0.74
      const R = Math.min(w, h) * (mobile ? 0.5 : 0.36)
      // inner edge of the field (r = 0.74) sits just outside the heading block
      const rx = Math.max(R * Math.min(mobile ? 1 : 1.75, Math.max(1, w / h)), (clearW * 1.2) / 0.74)
      const ry = Math.max(R, (clearH * 1.2) / 0.74)

      // Ring centre follows the cursor gently; parallax offset per depth
      const tx = w / 2 + (mouse.active ? (mouse.x - w / 2) * 0.12 : 0)
      const ty = h / 2 + (mouse.active ? (mouse.y - h / 2) * 0.12 : 0)
      const k = 1 - Math.exp(-dt * 2.2)
      center.x += (tx - center.x) * k
      center.y += (ty - center.y) * k
      const ptx = mouse.active ? (mouse.x - w / 2) / w : 0
      const pty = mouse.active ? (mouse.y - h / 2) / h : 0
      par.x += (ptx - par.x) * k
      par.y += (pty - par.y) * k

      const sy = window.scrollY
      scrollRot += (sy - lastScroll) * 0.0009
      lastScroll = sy

      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'
      const repel = mobile ? 90 : 140
      const spring = 1 - Math.exp(-dt * 2.6)

      for (const p of ps) {
        p.a += p.speed * dt * (0.6 + p.depth * 0.6)
        const ang = p.a + scrollRot * (0.4 + p.depth)
        const breathe = 1 + 0.04 * Math.sin(t * 0.55 + p.phase) + 0.025 * Math.sin(ang * 3 + t * 0.4)
        const rr = p.r * breathe
        const ca = Math.cos(ang)
        const sa = Math.sin(ang)
        let x = center.x + ca * rx * rr + par.x * 40 * p.depth
        let y = center.y + sa * ry * rr + par.y * 30 * p.depth - sy * 0.12 * p.depth

        // Cursor repulsion with damped return
        if (mouse.active && !still) {
          const dx = x + p.ox - mouse.x
          const dy = y + p.oy - mouse.y
          const d2 = dx * dx + dy * dy
          if (d2 < repel * repel && d2 > 0.01) {
            const d = Math.sqrt(d2)
            const f = (1 - d / repel) ** 2 * 900 * (0.5 + p.depth)
            p.vx += (dx / d) * f * dt
            p.vy += (dy / d) * f * dt
          }
        }
        p.vx += -p.ox * 6 * dt
        p.vy += -p.oy * 6 * dt
        p.vx *= 1 - spring
        p.vy *= 1 - spring
        p.ox += p.vx * dt
        p.oy += p.vy * dt
        x += p.ox
        y += p.oy

        // Dash points along the field line (radial), slightly tilted
        const da = ang + p.tilt
        const hl = p.len / 2
        const dx = Math.cos(da) * hl * (rx / R)
        const dy = Math.sin(da) * hl
        ctx.globalAlpha = p.alpha
        ctx.strokeStyle = p.color
        ctx.lineWidth = p.w
        ctx.beginPath()
        ctx.moveTo(x - dx, y - dy)
        ctx.lineTo(x + dx + 0.01, y + dy)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }

    const loop = (now: number) => {
      frame(now)
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      if (paused || !visible || document.hidden) return
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
      mouse.active = mouse.y > -40 && mouse.y < rect.height + 40
    }
    const onLeave = () => (mouse.active = false)
    const onVis = () => start()

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      start()
    })
    io.observe(canvas)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVis)
    resize()
    if (paused) frame(performance.now(), true)
    start()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [paused])

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
