import { useMemo, useRef, useState } from 'react'
import type { Planet } from '../data/planets'
import { getPlanets } from '../services/content'
import { Controls, fmt, SimLayout, Slider, useCanvas } from './common'
import { t } from '../i18n'

interface Props {
  selected: string | null
  onSelect: (id: string | null) => void
  speed: number // simulated days per second
  running: boolean
  tilt?: number // vertical squash of orbits for a 3D look
  padY?: number // vertical room kept free (e.g. for overlays)
  resetKey?: number
}

/** Procedural Solar System. Orbit radii and planet sizes are illustrative, NOT to scale; periods are real ratios. */
export function SolarSystemCanvas({ selected, onSelect, speed, running, tilt = 0.42, resetKey = 0, padY = 20 }: Props) {
  const days = useRef(0)
  const lastReset = useRef(resetKey)
  if (lastReset.current !== resetKey) {
    lastReset.current = resetKey
    days.current = 0
  }
  const cam = useRef({ x: 0, y: 0, z: 1 })
  const hits = useRef<{ id: string; x: number; y: number; r: number }[]>([])
  const planets = getPlanets()
  const start = useMemo(() => planets.map((_, i) => (i * 2.4) % (Math.PI * 2)), [])
  const stars = useMemo(
    () => Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.1 + 0.2, p: Math.random() * 6, s: 0.5 + Math.random() * 1.5 })),
    [],
  )
  const time = useRef(0)

  const ref = useCanvas((ctx, w, h, dt) => {
    days.current += dt * speed
    time.current += dt
    const fit = Math.max(0.2, Math.min(w / 2 - 20, (h / 2 - padY) / tilt) / 395)
    const pos = (p: Planet, i: number) => {
      const ang = start[i] + (days.current / p.periodDays) * Math.PI * 2
      return { x: Math.cos(ang) * p.orbit * fit, y: Math.sin(ang) * p.orbit * fit * tilt }
    }
    // camera follows selected planet
    const sel = planets.findIndex((p) => p.id === selected)
    const target = sel >= 0 ? { ...pos(planets[sel], sel), z: Math.min(2.4, 40 / (planets[sel].size * fit + 6)) } : { x: 0, y: 0, z: 1 }
    const k = dt ? 1 - Math.exp(-dt * 3) : 1
    const c = cam.current
    c.x += (target.x - c.x) * k
    c.y += (target.y - c.y) * k
    c.z += (target.z - c.z) * k
    const sx = (x: number) => w / 2 + (x - c.x) * c.z
    const sy = (y: number) => h / 2 + (y - c.y) * c.z

    ctx.fillStyle = '#0B1330'
    ctx.fillRect(0, 0, w, h)
    for (const s of stars) {
      ctx.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(time.current * s.s + s.p))
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    // orbits
    planets.forEach((p, i) => {
      ctx.strokeStyle = i === sel ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.13)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.ellipse(sx(0), sy(0), p.orbit * fit * c.z, p.orbit * fit * tilt * c.z, 0, 0, Math.PI * 2)
      ctx.stroke()
    })
    // sun
    const sr = 22 * fit * c.z + 4
    const glow = ctx.createRadialGradient(sx(0), sy(0), 0, sx(0), sy(0), sr * 4)
    glow.addColorStop(0, 'rgba(255,200,90,.55)')
    glow.addColorStop(1, 'rgba(255,160,60,0)')
    ctx.fillStyle = glow
    ctx.beginPath(); ctx.arc(sx(0), sy(0), sr * 4, 0, Math.PI * 2); ctx.fill()
    const sun = ctx.createRadialGradient(sx(0) - sr * 0.3, sy(0) - sr * 0.3, 0, sx(0), sy(0), sr)
    sun.addColorStop(0, '#FFF4C2'); sun.addColorStop(0.6, '#FFC24A'); sun.addColorStop(1, '#FF8B32')
    ctx.fillStyle = sun
    ctx.beginPath(); ctx.arc(sx(0), sy(0), sr, 0, Math.PI * 2); ctx.fill()

    // planets, back-to-front by y for depth
    const order = planets.map((p, i) => ({ p, i, ...pos(p, i) })).sort((a, b) => a.y - b.y)
    hits.current = []
    for (const { p, i, x, y } of order) {
      const px = sx(x), py = sy(y)
      const r = Math.max(2.5, p.size * fit * 1.25 * c.z)
      // lit from the sun
      const lx = (sx(0) - px) / (Math.hypot(sx(0) - px, sy(0) - py) || 1)
      const ly = (sy(0) - py) / (Math.hypot(sx(0) - px, sy(0) - py) || 1)
      if (p.ring) {
        ctx.strokeStyle = 'rgba(230,207,149,.7)'
        ctx.lineWidth = Math.max(1, r * 0.22)
        ctx.beginPath(); ctx.ellipse(px, py, r * 2.1, r * 0.62, -0.35, Math.PI, Math.PI * 2); ctx.stroke()
      }
      const g = ctx.createRadialGradient(px + lx * r * 0.5, py + ly * r * 0.5, r * 0.1, px, py, r * 1.05)
      g.addColorStop(0, p.color)
      g.addColorStop(0.7, p.color)
      g.addColorStop(1, '#05091A')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill()
      if (p.ring) {
        ctx.beginPath(); ctx.ellipse(px, py, r * 2.1, r * 0.62, -0.35, 0, Math.PI); ctx.stroke()
      }
      if (i === sel || c.z < 1.3) {
        ctx.font = `500 ${i === sel ? 14 : 11}px "Google Sans Flex Variable", sans-serif`
        ctx.fillStyle = i === sel ? '#fff' : 'rgba(255,255,255,.55)'
        ctx.textAlign = 'center'
        ctx.fillText(p.name, px, py - r - 8)
        ctx.textAlign = 'left'
      }
      hits.current.push({ id: p.id, x: px, y: py, r: Math.max(r, 10) })
    }
  }, running || selected !== null)

  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full cursor-pointer"
      aria-label={t('Quyosh sistemasi modeli. Sayyorani tanlash uchun quyidagi tugmalardan foydalaning.')}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = e.clientX - rect.left, y = e.clientY - rect.top
        const hit = hits.current.find((p) => Math.hypot(p.x - x, p.y - y) < p.r + 8)
        onSelect(hit ? (hit.id === selected ? null : hit.id) : null)
      }}
    />
  )
}

export function PlanetFacts({ id }: { id: string }) {
  const p = getPlanets().find((x) => x.id === id)!
  const period = p.periodDays < 1000 ? t('{n} kun', { n: fmt(p.periodDays, 0) }) : t('{n} yil', { n: fmt(p.periodDays / 365.25, 1) })
  return (
    <div>
      <p className="text-[28px] font-[450] tracking-[-0.02em]">{p.name}</p>
      <p className="mt-2 text-[15px] leading-relaxed opacity-80">{p.fact}</p>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-[13px]">
        <div><dt className="opacity-60">{t('Diametri')}</dt><dd className="mt-0.5 text-[16px] tabular-nums">{String(p.diameterKm).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} {t('km')}</dd></div>
        <div><dt className="opacity-60">{t('Quyoshdan')}</dt><dd className="mt-0.5 text-[16px] tabular-nums">{fmt(p.distanceAU, 2)} {t('a.b.')}</dd></div>
        <div><dt className="opacity-60">{t('Bir yili')}</dt><dd className="mt-0.5 text-[16px] tabular-nums">{period}</dd></div>
      </dl>
    </div>
  )
}

export function PlanetPicker({ selected, onSelect, dark = false }: { selected: string | null; onSelect: (id: string | null) => void; dark?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={t('Sayyorani tanlang')}>
      {getPlanets().map((p) => (
        <button
          key={p.id}
          type="button"
          aria-pressed={selected === p.id}
          onClick={() => onSelect(selected === p.id ? null : p.id)}
          className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[14px] transition-all duration-300 ${
            dark
              ? selected === p.id ? 'border-white bg-white text-[#0B1330]' : 'border-white/20 text-white/80 hover:border-white/50 hover:text-white'
              : selected === p.id ? 'border-ink bg-ink text-white' : 'border-line text-ink-2 hover:bg-surface hover:text-ink'
          }`}
        >
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
          {p.name}
        </button>
      ))}
    </div>
  )
}

/** Lab version with speed control. */
export function SolarSim() {
  const [sel, setSel] = useState<string | null>(null)
  const [speed, setSpeed] = useState(30)
  const [running, setRunning] = useState(true)
  const [rk, setRk] = useState(0)
  return (
    <SimLayout
      stage={<SolarSystemCanvas selected={sel} onSelect={setSel} speed={running ? speed : 0} running={running} resetKey={rk} />}
      side={
        <>
          <PlanetPicker selected={sel} onSelect={setSel} />
          <div className="min-h-[150px] rounded-2xl bg-white p-4">
            {sel ? <PlanetFacts id={sel} /> : <p className="text-[15px] leading-relaxed text-ink-2">{t('Sayyora ma’lumotlarini ko‘rish uchun uni tanlang yoki modelda bosing.')}</p>}
          </div>
          <Slider label={t('Vaqt tezligi')} value={speed} min={1} max={400} step={1} unit={t('kun/s')} onChange={setSpeed} />
          <Controls running={running} setRunning={setRunning} reset={() => { setRk((x) => x + 1); setSel(null); setRunning(true) }} />
        </>
      }
      note={t('Diqqat: masofalar va sayyoralar o‘lchamlari masshtabda emas — aks holda ichki sayyoralar ko‘rinmay qolardi. Aylanish davrlarining nisbati esa haqiqiy qiymatlarga mos keladi. Orbitalar soddalashtirilib aylana shaklida chizilgan.')}
    />
  )
}
