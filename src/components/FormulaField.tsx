import { useEffect, useRef, type RefObject } from 'react'
import { useMotionPref } from '../hooks/motion'
import { diagrams, formulas, symbols } from './formulaLibrary'

/*
 * Hero background, drawn on one canvas. Physics formulas, symbols and small diagrams sit evenly
 * over the hero on three depth layers and drift gently around their own home. Near the cursor
 * each one is pushed out into a ring around it and swirls along, each on its own spring, so they
 * move individually and fall back home when the cursor leaves. Behind the headline and buttons
 * ([data-protect] inside `protectRef`) they stay faint so the text stays readable.
 * Every item is rasterised once into a sprite; a frame is only drawImage calls.
 */

interface Item {
  sprite: HTMLCanvasElement
  w: number; h: number // css px
  layer: 0 | 1 | 2
  hx: number; hy: number // home (fraction of the hero)
  x: number; y: number; vx: number; vy: number
  k: number; c: number // spring stiffness and damping, per item
  dr: number; ws: number; ph: number // idle drift radius, speed, phase
  base: number // opacity
}

const COLORS = ['--fx-graphite', '--fx-graphite', '--fx-blue', '--fx-cyan', '--fx-violet', '--fx-amber']
const SIZE = [[12, 17], [17, 26], [30, 44]] as const
const FONT = '"KaTeX_Main", "Times New Roman", Georgia, serif'
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(a: readonly T[]) => a[(Math.random() * a.length) | 0]
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Draws one formula, symbol or diagram into its own small canvas at device resolution. */
function makeSprite(kind: 'tex' | 'sym' | 'svg', size: number, color: string, dpr: number, onReady: () => void) {
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  if (kind === 'svg') {
    const w = size * 3
    c.width = c.height = Math.ceil(w * dpr)
    const img = new Image()
    img.onload = () => {
      ctx.drawImage(img, 0, 0, c.width, c.height)
      onReady()
    }
    const svg = pick(diagrams).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replaceAll('currentColor', color)
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
    return { c, w, h: w }
  }
  const text = kind === 'sym' ? pick(symbols) : pick(formulas)
  const font = `italic ${size}px ${FONT}`
  ctx.font = font
  const w = Math.ceil(ctx.measureText(text).width + size * 0.4), h = Math.ceil(size * 1.5)
  c.width = Math.ceil(w * dpr)
  c.height = Math.ceil(h * dpr)
  ctx.scale(dpr, dpr)
  ctx.font = font
  ctx.fillStyle = color
  ctx.textBaseline = 'middle'
  ctx.fillText(text, size * 0.2, h / 2)
  return { c, w, h }
}

export function FormulaField({ protectRef }: { protectRef: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { paused } = useMotionPref()

  useEffect(() => {
    const cv = ref.current!
    const section = cv.parentElement!
    const ctx = cv.getContext('2d')!
    const dpr = Math.min(devicePixelRatio || 1, 2)
    let W = 0, H = 0, raf = 0, last = 0, time = 0, visible = true, built = 0, cancelled = false
    let items: Item[] = []
    let rects: { l: number; t: number; r: number; b: number }[] = []
    const pointer = { x: 0, y: 0, on: 0, active: false }
    const mobile = () => W < 768

    const measure = () => {
      const s = section.getBoundingClientRect()
      rects = []
      protectRef.current?.querySelectorAll<HTMLElement>('[data-protect]').forEach((el) => {
        let rs: DOMRect[]
        if (el.dataset.protect === 'text') {
          const range = document.createRange()
          range.selectNodeContents(el)
          rs = [...range.getClientRects()]
        } else rs = [el.getBoundingClientRect()]
        for (const r of rs) if (r.width && r.height) rects.push({ l: r.left - s.left, t: r.top - s.top, r: r.right - s.left, b: r.bottom - s.top })
      })
    }
    // distance from an item's box to the nearest protected rectangle (0 when overlapping)
    const clearance = (x: number, y: number, hw: number, hh: number) => {
      let m = Infinity
      for (const r of rects) {
        const dx = Math.max(r.l - (x + hw), x - hw - r.r, 0)
        const dy = Math.max(r.t - (y + hh), y - hh - r.b, 0)
        m = Math.min(m, Math.hypot(dx, dy))
      }
      return m
    }

    // evenly spread homes: a jittered grid with one item per cell
    const build = () => {
      built = W
      const css = getComputedStyle(document.documentElement)
      const n = Math.round(Math.min(110, Math.max(18, (W * H) / (mobile() ? 16000 : 12500))))
      const cols = Math.max(3, Math.round(Math.sqrt((n * W) / H))), rows = Math.ceil(n / cols)
      const cells = Array.from({ length: cols * rows }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, n)
      items = cells.map((cell, i) => {
        const r = i / n
        const layer: 0 | 1 | 2 = r < 0.4 ? 0 : r < 0.88 ? 1 : 2
        const kind = layer === 0 ? (Math.random() < 0.6 ? 'sym' : 'tex') : Math.random() < 0.14 ? 'svg' : 'tex'
        const [a, b] = SIZE[layer]
        const size = rnd(a, mobile() && layer === 2 ? 34 : b)
        const color = css.getPropertyValue(pick(COLORS)).trim() || '#888'
        const sp = makeSprite(kind, size, color, dpr, () => !raf && draw())
        const hx = ((cell % cols) + rnd(0.15, 0.85)) / cols, hy = (((cell / cols) | 0) + rnd(0.15, 0.85)) / rows
        const k = rnd(10, 26) * [0.8, 1, 1.25][layer]
        return {
          sprite: sp.c, w: sp.w, h: sp.h, layer, hx, hy, x: hx * W, y: hy * H, vx: 0, vy: 0,
          k, c: 2 * Math.sqrt(k) * rnd(0.55, 0.8), dr: rnd(6, 18) * (layer + 1) * 0.6,
          ws: rnd(0.15, 0.4) * (Math.random() < 0.5 ? -1 : 1), ph: rnd(0, 6.28),
          base: [rnd(0.22, 0.32), rnd(0.32, 0.48), rnd(0.18, 0.26)][layer],
        }
      })
    }

    const step = (dt: number) => {
      time += dt
      pointer.on += ((pointer.active ? 1 : 0) - pointer.on) * (1 - Math.exp(-dt * 5))
      const R = mobile() ? 170 : 260, ring = mobile() ? 80 : 130
      for (const it of items) {
        // idle: a slow loop around home, each with its own speed and phase
        let tx = it.hx * W + Math.cos(time * it.ws + it.ph) * it.dr
        let ty = it.hy * H + Math.sin(time * it.ws * 0.8 + it.ph) * it.dr
        if (pointer.on > 0.01) {
          const dx = tx - pointer.x, dy = ty - pointer.y
          const d = Math.hypot(dx, dy) || 1
          const infl = (1 - smooth(0, R, d)) * pointer.on * [0.7, 0.9, 1.1][it.layer]
          if (infl > 0) {
            // pushed out to a ring around the cursor, swirling along it
            const a = Math.atan2(dy, dx) + infl * 0.9 * Math.sign(it.ws)
            const nd = d + (Math.max(ring, d) - d) * infl + infl * 40
            const m = Math.min(1, infl * 1.4)
            tx += (pointer.x + Math.cos(a) * nd - tx) * m
            ty += (pointer.y + Math.sin(a) * nd - ty) * m
          }
        }
        it.vx += (it.k * (tx - it.x) - it.c * it.vx) * dt
        it.vy += (it.k * (ty - it.y) - it.c * it.vy) * dt
        it.x += it.vx * dt
        it.y += it.vy * dt
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, cv.width, cv.height)
      const pad = mobile() ? 14 : 28, fade = mobile() ? 60 : 120
      for (const it of items) {
        // behind protected text: faint (35 %), never hidden
        const prot = 0.35 + 0.65 * smooth(pad, pad + fade, clearance(it.x, it.y, it.w / 2, it.h / 2))
        ctx.globalAlpha = it.base * prot
        // no rotation and whole device pixels: a plain blit, which stays fast even without a GPU
        ctx.drawImage(it.sprite, Math.round((it.x - it.w / 2) * dpr), Math.round((it.y - it.h / 2) * dpr))
      }
      ctx.globalAlpha = 1
    }

    const resize = () => {
      const s = section.getBoundingClientRect()
      W = s.width
      H = s.height
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      if (!items.length || Math.abs(W - built) > 80) build()
      measure()
      draw()
    }

    const loop = (now: number) => {
      step(Math.min(0.05, (now - last) / 1000))
      last = now
      draw()
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      raf = 0
      if (!paused && visible && !document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      } else draw()
    }

    const toLocal = (e: PointerEvent) => {
      const s = section.getBoundingClientRect()
      pointer.x = e.clientX - s.left
      pointer.y = e.clientY - s.top
      pointer.active = pointer.y >= 0 && pointer.y <= s.height
    }
    const onMove = (e: PointerEvent) => (e.pointerType !== 'touch' || e.buttons) && toLocal(e)
    const onEnd = (e: PointerEvent) => e.pointerType === 'touch' && (pointer.active = false)
    const onLeave = () => (pointer.active = false)
    // theme or font change: redraw the sprites
    const rebuild = () => {
      if (cancelled) return
      build()
      draw()
    }

    const ro = new ResizeObserver(resize)
    ro.observe(section)
    if (protectRef.current) ro.observe(protectRef.current)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      start()
    })
    io.observe(section)
    window.addEventListener('pointermove', onMove, { passive: true })
    section.addEventListener('pointerdown', toLocal, { passive: true })
    window.addEventListener('pointerup', onEnd, { passive: true })
    window.addEventListener('pointercancel', onEnd, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('ed-theme', rebuild)
    document.addEventListener('visibilitychange', start)
    resize()
    start()
    // KaTeX's italic font gives the formulas a proper math look; redraw once it has loaded
    document.fonts?.load(`italic 20px ${FONT}`).then(rebuild, () => {})
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerdown', toLocal)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('ed-theme', rebuild)
      document.removeEventListener('visibilitychange', start)
    }
  }, [paused, protectRef])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full will-change-transform" />
}
