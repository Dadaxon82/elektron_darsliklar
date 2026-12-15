import { Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Tex } from '../components/FormulaRenderer'
import { getTheme } from '../hooks/theme'

/** Canvas colours for the current theme (canvas cannot read CSS variables directly). */
const palettes = {
  light: { ink: '#121316', ink3: '#80848C', faint: '#A0A3AA', line: '#E7E8EC', bg: '#FFFFFF' },
  dark: { ink: '#E6EAF2', ink3: '#8B95A8', faint: '#56617A', line: '#222C40', bg: '#0D1322' },
}
export const pal = { ...palettes.light }
const syncPal = () => Object.assign(pal, palettes[getTheme()])
syncPal()
window.addEventListener('ed-theme', syncPal)
import { t } from '../i18n'

/** Keeps a canvas sized to its box at devicePixelRatio and returns a draw-ready context. */
export function useCanvas(draw: (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number) => void, running: boolean) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef(draw)
  drawRef.current = draw
  const box = useRef({ w: 0, h: 0 })
  // When not animating, repaint after every React render (e.g. slider change)
  useEffect(() => {
    const c = ref.current
    if (!running && c && box.current.w) drawRef.current(c.getContext('2d')!, box.current.w, box.current.h, 0)
  })
  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')!
    let w = 0, h = 0, raf = 0, last = performance.now(), visible = true
    const size = () => {
      const r = c.getBoundingClientRect()
      const dpr = Math.min(devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      box.current = { w, h }
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawRef.current(ctx, w, h, 0)
    }
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      drawRef.current(ctx, w, h, dt)
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      if (running && visible) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      } else if (w) drawRef.current(ctx, w, h, 0)
    }
    const ro = new ResizeObserver(size)
    ro.observe(c)
    window.addEventListener('ed-theme', size)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      start()
    })
    io.observe(c)
    size()
    start()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('ed-theme', size)
    }
  }, [running])
  return ref
}

export function Slider({ label, value, min, max, step, unit, onChange, format }: {
  label: string; value: number; min: number; max: number; step: number; unit: string
  onChange: (v: number) => void; format?: (v: number) => string
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-[15px]">
        <span className="text-ink-2">{label}</span>
        <span className="font-medium tabular-nums text-ink">{format ? format(value) : value} {unit}</span>
      </span>
      <input type="range" className="range mt-2" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  )
}

export function Controls({ running, setRunning, reset }: { running: boolean; setRunning: (v: boolean) => void; reset: () => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-dark btn-sm" onClick={() => setRunning(true)} disabled={running} aria-disabled={running}>
        <Play size={15} /> {t('Boshlash')}
      </button>
      <button type="button" className="btn btn-outline btn-sm" onClick={() => setRunning(false)} disabled={!running}>
        <Pause size={15} /> {t('To‘xtatish')}
      </button>
      <button type="button" className="btn btn-outline btn-sm" onClick={reset}>
        <RotateCcw size={15} /> {t('Qayta boshlash')}
      </button>
    </div>
  )
}

export function Readout({ items }: { items: { label: string; value: string; tex?: boolean }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-2">
      {items.map((it) => (
        <div key={it.label} className="rounded-2xl bg-white px-4 py-3">
          <dt className="text-[13px] text-ink-3">{it.label}</dt>
          <dd className="mt-0.5 text-[19px] font-[450] tabular-nums tracking-[-0.01em]">{it.tex ? <Tex tex={it.value} /> : it.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Shared layout: canvas stage on the left, parameters on the right. */
export function SimLayout({ stage, side, note }: { stage: ReactNode; side: ReactNode; note?: string }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
      <div className="relative min-h-[320px] overflow-hidden rounded-[24px] bg-white sm:min-h-[420px]">{stage}</div>
      <div className="flex flex-col gap-5 rounded-[24px] p-1 sm:p-2">
        {side}
        {note && <p className="text-[13px] leading-relaxed text-ink-3">{note}</p>}
      </div>
    </div>
  )
}

export const fmt = (v: number, d = 2) => v.toFixed(d).replace('.', ',')
/** Same as fmt, but safe inside TeX (KaTeX would add a space after a bare comma). */
export const tfmt = (v: number, d = 2) => fmt(v, d).replace(',', '{,}')
