import { useEffect, useRef, type RefObject } from 'react'
import { useMotionPref } from '../hooks/motion'
import { diagrams } from './formulaLibrary'

type Svgs = typeof import('./formulaSvg.generated')

/*
 * Hero background, drawn on one canvas. Physics formulas, symbols and small diagrams on three
 * depth layers all stream towards one centre: the middle of the hero, or the cursor as soon as it
 * is on the page, so they follow it wherever it goes. Each has its own speed and curve; when it
 * reaches the centre it fades out and comes back in from an edge. Behind the headline and buttons
 * ([data-protect] inside `protectRef`) they stay faint so the text stays readable.
 * Formulas are typeset ahead of time (MathJax → SVG, see formulaLibrary.ts) and every item is
 * rasterised once into a sprite, so a frame is only drawImage calls.
 */

interface Item {
  sprite: HTMLCanvasElement
  w: number; h: number // css px
  layer: 0 | 1 | 2
  x: number; y: number; vx: number; vy: number
  speed: number; swirl: number; ph: number // own speed (px/s), sideways curve, wobble phase
  a: number; dying: boolean // fade in/out
  base: number // opacity
}

const COLORS = ['--fx-graphite', '--fx-graphite', '--fx-blue', '--fx-cyan', '--fx-violet', '--fx-amber']
const SIZE = [[12, 17], [17, 26], [30, 44]] as const
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(a: readonly T[]) => a[(Math.random() * a.length) | 0]
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Draws one formula, symbol or diagram into its own small canvas at device resolution. */
function makeSprite(kind: 'tex' | 'sym' | 'svg', size: number, color: string, dpr: number, lib: Svgs, onReady: () => void) {
  let svg: string, w: number, h: number
  if (kind === 'svg') {
    svg = pick(diagrams).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
    w = h = size * 3
  } else {
    const [src, wEx, hEx] = pick(kind === 'sym' ? lib.symbolSvgs : lib.formulaSvgs)
    const ex = size * 0.45 // MathJax sizes in ex; 1ex ≈ 0.45em
    svg = src
    w = wEx * ex
    h = hEx * ex
  }
  const c = document.createElement('canvas')
  c.width = Math.ceil(w * dpr)
  c.height = Math.ceil(h * dpr)
  const img = new Image()
  img.onload = () => {
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    onReady()
  }
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replaceAll('currentColor', color))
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
    let lib: Svgs | null = null
    let rects: { l: number; t: number; r: number; b: number }[] = []
    const pointer = { x: 0, y: 0, active: false }
    const centre = { x: 0, y: 0 }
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

    // first positions spread evenly: a jittered grid with one item per cell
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
        const sp = makeSprite(kind, size, color, dpr, lib!, () => !raf && draw())
        const x = (((cell % cols) + rnd(0.1, 0.9)) / cols) * W, y = ((((cell / cols) | 0) + rnd(0.1, 0.9)) / rows) * H
        const [s0, s1] = [[45, 75], [70, 120], [110, 170]][layer]
        return {
          sprite: sp.c, w: sp.w, h: sp.h, layer, x, y, vx: 0, vy: 0, a: 1, dying: false,
          speed: rnd(s0, s1) * (mobile() ? 0.7 : 1), swirl: (Math.random() < 0.5 ? -1 : 1) * rnd(0.08, 0.45), ph: rnd(0, 6.28),
          base: [rnd(0.22, 0.32), rnd(0.32, 0.48), rnd(0.18, 0.26)][layer],
        }
      })
    }

    // back in from a random edge of the hero
    const respawn = (it: Item) => {
      const side = (Math.random() * 4) | 0, m = 30
      it.x = side === 0 ? -m : side === 1 ? W + m : rnd(0, W)
      it.y = side === 2 ? -m : side === 3 ? H + m : rnd(0, H)
      it.vx = it.vy = 0
      it.a = 0
      it.dying = false
    }

    const step = (dt: number) => {
      time += dt
      // the cursor is the centre as soon as it is on the page; otherwise the middle of the hero
      const tx = pointer.active ? pointer.x : W / 2, ty = pointer.active ? pointer.y : H / 2
      const e = 1 - Math.exp(-dt * 12)
      centre.x += (tx - centre.x) * e
      centre.y += (ty - centre.y) * e
      const turn = 1 - Math.exp(-dt * 3)
      for (const it of items) {
        const dx = centre.x - it.x, dy = centre.y - it.y
        const d = Math.hypot(dx, dy) || 1
        const ux = dx / d, uy = dy / d, sw = it.swirl + Math.sin(time * 0.7 + it.ph) * 0.15
        // each heads for the centre on its own curve and at its own speed
        it.vx += ((ux - uy * sw) * it.speed - it.vx) * turn
        it.vy += ((uy + ux * sw) * it.speed - it.vy) * turn
        it.x += it.vx * dt
        it.y += it.vy * dt
        if (d < 24 + it.w * 0.3) it.dying = true
        it.a = it.dying ? it.a - dt * 3 : Math.min(1, it.a + dt * 1.5)
        if (it.dying && it.a <= 0) respawn(it)
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, cv.width, cv.height)
      const pad = mobile() ? 14 : 28, fade = mobile() ? 60 : 120
      for (const it of items) {
        // behind protected text: faint (35 %), never hidden
        const prot = 0.35 + 0.65 * smooth(pad, pad + fade, clearance(it.x, it.y, it.w / 2, it.h / 2))
        ctx.globalAlpha = it.base * prot * Math.max(0, it.a)
        // no rotation and whole device pixels: a plain blit, which stays fast even without a GPU
        ctx.drawImage(it.sprite, Math.round((it.x - it.w / 2) * dpr), Math.round((it.y - it.h / 2) * dpr))
      }
      ctx.globalAlpha = 1
    }

    const resize = () => {
      const s = section.getBoundingClientRect()
      W = s.width
      H = s.height
      if (!centre.x) (centre.x = W / 2), (centre.y = H / 2)
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      if (lib && (!items.length || Math.abs(W - built) > 80)) build()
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
      if (cancelled || !lib) return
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
    // the typeset formulas are a separate chunk, so they never delay the first paint
    import('./formulaSvg.generated').then((m) => {
      lib = m
      rebuild()
    })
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
