import katex from 'katex'
import { useEffect, useRef, type RefObject } from 'react'
import { useMotionPref } from '../hooks/motion'
import { diagrams, formulas, symbols } from './formulaLibrary'

/*
 * Hero background: physics formulas, symbols and small diagrams on three depth layers.
 * Every item moves on its own (drift, orbit or approach). When the pointer moves, the field's
 * centre trails it, so the formulas follow behind the cursor (orbiting items circle it), each
 * through a damped spring with a depth-dependent strength. Items fade out before reaching the text
 * marked with [data-protect] inside `protectRef`. Items are DOM nodes rendered once with
 * KaTeX; each frame only writes transform/opacity, so there is no React work per frame.
 */

type Mode = 'drift' | 'orbit' | 'approach'
interface Item {
  el: HTMLElement
  w: number; h: number // unscaled size
  layer: 0 | 1 | 2
  mode: Mode
  x: number; y: number // natural position (centre)
  vx: number; vy: number
  oa: number; ow: number; orx: number; ory: number // orbit angle, angular speed, radii
  scale: number; grow: number
  rot: number; spin: number
  ox: number; oy: number; ovx: number; ovy: number // follow offset and its velocity
  push: number // per-item response strength
  age: number; life: number
  base: number // base opacity
  phase: number
}

const COLORS = ['var(--fx-graphite)', 'var(--fx-graphite)', 'var(--fx-blue)', 'var(--fx-cyan)', 'var(--fx-violet)', 'var(--fx-amber)']
const htmlCache = new Map<string, string>()
const tex = (t: string) => {
  let h = htmlCache.get(t)
  if (!h) htmlCache.set(t, (h = katex.renderToString(t, { throwOnError: false, strict: false })))
  return h
}
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(a: T[]) => a[(Math.random() * a.length) | 0]
const FOLLOW = [0.45, 0.7, 0.95] // how strongly each depth layer follows the pointer

function countFor(w: number) {
  return w >= 1536 ? 100 : w >= 1280 ? 84 : w >= 1024 ? 68 : w >= 768 ? 48 : w >= 400 ? 28 : 22
}

export function FormulaField({ protectRef }: { protectRef: RefObject<HTMLElement | null> }) {
  const root = useRef<HTMLDivElement>(null)
  const { paused } = useMotionPref()

  useEffect(() => {
    const box = root.current!
    const section = box.parentElement!
    let W = 0, H = 0, raf = 0, last = 0, visible = true
    let rects: DOMRect[] = []
    let items: Item[] = []
    const mobile = () => W < 768
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, on: 0, active: false }
    const centre = { x: 0, y: 0 }

    // protected rectangles, relative to the section; measured on layout changes only
    const measure = () => {
      const s = section.getBoundingClientRect()
      W = s.width
      H = s.height
      if (!centre.x) (centre.x = W / 2), (centre.y = H / 2)
      rects = []
      protectRef.current?.querySelectorAll<HTMLElement>('[data-protect]').forEach((el) => {
        let rs: DOMRect[]
        if (el.dataset.protect === 'text') {
          const r = document.createRange()
          r.selectNodeContents(el)
          rs = [...r.getClientRects()]
        } else rs = [el.getBoundingClientRect()]
        for (const r of rs) if (r.width && r.height) rects.push(new DOMRect(r.x - s.x, r.y - s.y, r.width, r.height))
      })
    }
    const pad = () => (mobile() ? 20 : 40)
    const fade = () => (mobile() ? 70 : 150)

    /** Distance from an item's rotated, scaled box to the nearest protected rect (0 = touching). */
    const clearance = (cx: number, cy: number, hx: number, hy: number) => {
      let d = Infinity
      for (const r of rects) {
        const dx = Math.max(r.x - (cx + hx), cx - hx - (r.x + r.width), 0)
        const dy = Math.max(r.y - (cy + hy), cy - hy - (r.y + r.height), 0)
        d = Math.min(d, Math.hypot(dx, dy))
      }
      return d
    }
    const halfExtents = (it: Item, scale: number, rot: number) => {
      const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot))
      return [(scale * (it.w * c + it.h * s)) / 2, (scale * (it.w * s + it.h * c)) / 2] as const
    }

    // denser towards the edges, never inside the protected zone, little overlap
    const place = (it: Item) => {
      const cx = W / 2, cy = H / 2
      for (let k = 0; k < 24; k++) {
        const x = rnd(-0.02, 1.02) * W, y = rnd(0.02, 0.98) * H
        const edge = Math.hypot((x - cx) / cx, (y - cy) / cy)
        if (Math.random() > 0.25 + edge * 0.75) continue
        const [hx, hy] = halfExtents(it, it.scale, it.rot)
        if (clearance(x, y, hx, hy) < pad() + fade() * 0.6) continue
        if (items.some((o) => o !== it && Math.abs(o.x - x) < (o.w + it.w) / 2 && Math.abs(o.y - y) < (o.h + it.h) / 2)) continue
        it.x = x
        it.y = y
        return
      }
      it.x = Math.random() < 0.5 ? rnd(0, 0.12) * W : rnd(0.88, 1) * W
      it.y = rnd(0.05, 0.95) * H
    }

    const spawn = (it: Item, first = false) => {
      it.mode = it.layer === 2 ? (Math.random() < 0.6 ? 'approach' : 'drift') : Math.random() < 0.3 ? 'orbit' : Math.random() < 0.2 ? 'approach' : 'drift'
      it.scale = it.mode === 'approach' ? 0.85 : 1
      it.grow = it.mode === 'approach' ? rnd(0.012, 0.02) : 0
      it.rot = rnd(-0.18, 0.18)
      it.spin = rnd(-0.015, 0.015)
      const sp = [rnd(3, 7), rnd(7, 15), rnd(10, 18)][it.layer]
      const dir = rnd(0, Math.PI * 2)
      it.vx = Math.cos(dir) * sp
      it.vy = Math.sin(dir) * sp * 0.6
      it.life = rnd(18, 40)
      it.age = first ? rnd(0, it.life * 0.7) : 0
      it.phase = rnd(0, 6.28)
      place(it)
      if (it.mode === 'orbit') {
        const cx = W / 2, cy = H / 2
        it.orx = Math.max(Math.abs(it.x - cx), W * 0.3)
        it.ory = Math.max(Math.abs(it.y - cy), H * 0.3)
        it.oa = Math.atan2((it.y - cy) / it.ory, (it.x - cx) / it.orx)
        it.ow = (Math.random() < 0.5 ? -1 : 1) * rnd(0.012, 0.028)
      }
    }

    const build = () => {
      box.textContent = ''
      items = []
      const n = countFor(W)
      for (let i = 0; i < n; i++) {
        const r = i / n
        const layer: 0 | 1 | 2 = r < 0.38 ? 0 : r < 0.9 ? 1 : 2
        const el = document.createElement('div')
        const kind = layer === 0 ? (Math.random() < 0.55 ? 'sym' : 'tex') : Math.random() < 0.18 ? 'svg' : 'tex'
        el.innerHTML = kind === 'svg' ? pick(diagrams) : tex(kind === 'sym' ? pick(symbols) : pick(formulas))
        const size = layer === 0 ? rnd(12, 18) : layer === 1 ? rnd(18, 28) : rnd(34, mobile() ? 40 : 54)
        el.style.cssText = `position:absolute;left:0;top:0;white-space:nowrap;font-size:${size}px;color:${pick(COLORS)};will-change:transform,opacity;opacity:0;${layer === 2 ? 'filter:blur(1.2px);' : layer === 0 ? 'filter:blur(0.4px);' : ''}`
        if (kind === 'svg') el.firstElementChild!.setAttribute('style', `width:${size * 3}px;height:auto`)
        box.appendChild(el)
        const it = { el, layer, w: 0, h: 0, ox: 0, oy: 0, ovx: 0, ovy: 0, push: rnd(0.7, 1.3), base: [rnd(0.14, 0.2), rnd(0.24, 0.36), rnd(0.13, 0.2)][layer] } as unknown as Item // rest is set by spawn()
        items.push(it)
      }
      for (const it of items) {
        it.w = it.el.offsetWidth
        it.h = it.el.offsetHeight
        spawn(it, true)
      }
    }

    const step = (dt: number) => {
      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 14))
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 14))
      pointer.on += ((pointer.active ? 1 : 0) - pointer.on) * (1 - Math.exp(-dt * 6))
      // the field's centre trails the pointer; without a pointer it returns to the middle
      const ease = 1 - Math.exp(-dt * 2.2)
      centre.x += (W / 2 + (pointer.x - W / 2) * pointer.on - centre.x) * ease
      centre.y += (H / 2 + (pointer.y - H / 2) * pointer.on - centre.y) * ease
      const cx = centre.x, cy = centre.y
      for (const it of items) {
        it.age += dt
        if (it.mode === 'orbit') {
          it.oa += it.ow * dt
          it.x = cx + Math.cos(it.oa) * it.orx
          it.y = cy + Math.sin(it.oa) * it.ory
        } else {
          it.x += (it.vx + Math.sin(it.age * 0.4 + it.phase) * 2) * dt
          it.y += (it.vy + Math.cos(it.age * 0.33 + it.phase) * 2) * dt
          if (it.mode === 'approach') it.scale += it.grow * dt
        }
        it.rot += it.spin * dt
        // gentle separation so drifting items do not pile up on each other
        if (it.mode !== 'orbit')
          for (const o of items) {
            if (o === it) continue
            const dx = it.x - o.x, dy = it.y - o.y
            const ox = (it.w + o.w) / 2 - Math.abs(dx), oy = (it.h + o.h) / 2 - Math.abs(dy)
            if (ox > 0 && oy > 0) {
              it.vx += Math.sign(dx || 1) * Math.min(ox, 40) * 0.6 * dt
              it.vy += Math.sign(dy || 1) * Math.min(oy, 40) * 0.6 * dt
            }
          }
        const sp = Math.hypot(it.vx, it.vy)
        if (sp > 24) (it.vx *= 24 / sp), (it.vy *= 24 / sp)
        // follow the moving centre through a damped spring (front layers follow more); orbiting
        // items already circle the centre, so they need no extra offset
        const k = it.mode === 'orbit' ? 0 : FOLLOW[it.layer] * it.push
        const tx = (cx - W / 2) * k, ty = (cy - H / 2) * k
        it.ovx += (9 * (tx - it.ox) - 5.5 * it.ovx) * dt
        it.ovy += (9 * (ty - it.oy) - 5.5 * it.ovy) * dt
        it.ox += it.ovx * dt
        it.oy += it.ovy * dt
        const out = it.x < -W * 0.08 || it.x > W * 1.08 || it.y < -H * 0.1 || it.y > H * 1.1
        if (it.age > it.life || out) spawn(it)
      }
    }

    const draw = () => {
      const p = pad(), f = fade()
      for (const it of items) {
        const rot = it.rot + it.ovx * 0.0012
        const x = it.x + it.ox, y = it.y + it.oy
        const [hx, hy] = halfExtents(it, it.scale, rot)
        const prot = smooth(p, p + f, clearance(x, y, hx, hy))
        const life = smooth(0, 2.5, it.age) * smooth(0, 2.5, it.life - it.age)
        const op = it.base * prot * life
        it.el.style.opacity = op < 0.01 ? '0' : op.toFixed(3)
        it.el.style.transform = `translate3d(${(x - it.w / 2).toFixed(1)}px,${(y - it.h / 2).toFixed(1)}px,0) rotate(${rot.toFixed(3)}rad) scale(${it.scale.toFixed(3)})`
      }
    }

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      step(dt)
      draw()
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      if (!paused && visible && !document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      } else draw()
    }

    const toLocal = (e: PointerEvent) => {
      const s = section.getBoundingClientRect()
      pointer.tx = e.clientX - s.left
      pointer.ty = e.clientY - s.top
      if (!pointer.active) (pointer.x = pointer.tx), (pointer.y = pointer.ty)
      pointer.active = pointer.ty >= 0 && pointer.ty <= s.height
    }
    const onMove = (e: PointerEvent) => (e.pointerType !== 'touch' || e.buttons) && toLocal(e)
    const onEnd = (e: PointerEvent) => e.pointerType === 'touch' && (pointer.active = false)
    const onLeave = () => (pointer.active = false)

    let lastW = 0
    const relayout = () => {
      measure()
      if (Math.abs(W - lastW) > 80 || !items.length) {
        lastW = W
        build()
      }
      start()
    }
    const ro = new ResizeObserver(relayout)
    ro.observe(section)
    if (protectRef.current) ro.observe(protectRef.current)
    document.fonts?.ready.then(() => measure())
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
    document.addEventListener('visibilitychange', start)
    relayout()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerdown', toLocal)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', start)
    }
  }, [paused, protectRef])

  return <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 select-none overflow-hidden" />
}
