import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMotionPref } from '../hooks/motion'
import { accentCycle, waveIcons } from './ScienceIcons'
import { t } from '../i18n'

// Two copies so the loop is always wider than the viewport
const items = [...waveIcons, ...waveIcons]

/**
 * Ribbon of circular icons travelling left along y = A·sin(k·x + ωt).
 * Positions are written straight to the DOM each frame (no React re-render).
 */
export function AnimatedIconWave() {
  const wrap = useRef<HTMLDivElement>(null)
  const nodes = useRef<(HTMLAnchorElement | null)[]>([])
  const [hover, setHover] = useState<number | null>(null)
  const hoverRef = useRef<number | null>(null)
  hoverRef.current = hover
  const { paused } = useMotionPref()
  const navigate = useNavigate()

  useEffect(() => {
    const el = wrap.current!
    let raf = 0
    let last = performance.now()
    let offset = 0
    let t = 0
    let speed = 1
    let visible = true
    let lastScroll = window.scrollY
    let scrollVel = 0

    const place = (dt: number) => {
      const W = el.clientWidth
      const D = W < 640 ? 72 : W < 1024 ? 96 : 116
      const gap = D * (W < 640 ? 0.32 : 0.22)
      const S = D + gap
      const L = items.length * S
      const A = D * (W < 640 ? 0.55 : 0.62)
      const k = (Math.PI * 2) / Math.max(900, W * 0.85)
      const target = hoverRef.current === null ? 1 : 0.12
      speed += (target - speed) * (1 - Math.exp(-dt * 5))

      const sy = window.scrollY
      scrollVel += (sy - lastScroll) * 0.5
      lastScroll = sy
      const sv = scrollVel * (1 - Math.exp(-dt * 6))
      scrollVel -= sv

      offset += dt * 38 * speed + sv
      t += dt * 0.9 * speed
      el.style.height = `${D + A * 2 + 76}px`

      for (let i = 0; i < items.length; i++) {
        const n = nodes.current[i]
        if (!n) continue
        const x = ((((i * S - offset) % L) + L) % L) - S
        // shared wave + each icon's own slow float and depth breathing
        const own = t * 0.8 + i * 1.7
        const hov = hoverRef.current === i
        const y = A + 52 + A * Math.sin(k * x + t) + D * 0.05 * Math.sin(own) - (hov ? D * 0.06 : 0)
        const s = hov ? 1.1 : 0.97 + 0.03 * Math.sin(own * 0.7)
        n.style.width = n.style.height = `${D}px`
        n.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`
      }
    }

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      place(dt)
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      last = performance.now()
      if (paused || !visible) return place(0)
      raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      start()
    })
    io.observe(el)
    const ro = new ResizeObserver(() => place(0))
    ro.observe(el)
    start()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
  }, [paused])

  return (
    <div ref={wrap} className="relative w-full overflow-hidden" style={{ height: 240 }} role="list" aria-label={t('Ilmiy mavzular')}>
      {items.map((it, i) => {
        const active = hover === i
        const color = accentCycle[i % accentCycle.length]
        const dup = i >= waveIcons.length
        return (
          <a
            key={i}
            role="listitem"
            ref={(n) => {
              nodes.current[i] = n
            }}
            href={it.to}
            tabIndex={dup ? -1 : 0}
            aria-hidden={dup || undefined}
            aria-label={t(it.name)}
            onClick={(e) => {
              e.preventDefault()
              navigate(it.to)
            }}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            className="group absolute left-0 top-0 flex items-center justify-center rounded-full border will-change-transform"
            style={{
              width: 116,
              height: 116,
              background: active ? `color-mix(in srgb, ${color} 10%, var(--color-white))` : 'var(--color-surface)',
              borderColor: active ? `color-mix(in srgb, ${color} 45%, var(--color-white))` : 'var(--color-line)',
              color: active ? color : 'var(--color-ink)',
              transition: 'background-color 300ms cubic-bezier(.22,1,.36,1), border-color 300ms cubic-bezier(.22,1,.36,1), color 300ms cubic-bezier(.22,1,.36,1), transform 350ms cubic-bezier(.22,1,.36,1)',
            }}
          >
            <it.Icon className="h-[38%] w-[38%]" strokeWidth={1.25} aria-hidden="true" />
            <span
              className="pointer-events-none absolute -top-10 left-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[13px] font-medium text-white"
              style={{
                opacity: active ? 1 : 0,
                transform: `translate(-50%, ${active ? 0 : 6}px)`,
                transition: 'opacity 250ms cubic-bezier(.22,1,.36,1), transform 250ms cubic-bezier(.22,1,.36,1)',
              }}
            >
              {t(it.name)}
            </span>
          </a>
        )
      })}
    </div>
  )
}
