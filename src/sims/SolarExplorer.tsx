import { AnimatePresence, motion } from 'motion/react'
import { Maximize2, Minimize2, Orbit, Pause, Play, RotateCcw, Scan, Tag, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useInView, useMotionPref } from '../hooks/motion'
import { getPlanets } from '../services/content'
import { t } from '../i18n'
import type { SolarScene } from './Solar3DScene'
import { PlanetFacts, PlanetPicker, SolarSystemCanvas } from './SolarSystem'
import { fmt } from './common'

const SPEEDS = [1, 5, 20, 60, 180, 365] // simulated days per real second

function webgl() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

function Tool({ label, onClick, pressed, children }: { label: string; onClick: () => void; pressed?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={`grid h-9 w-9 shrink-0 place-items-center xs:h-10 xs:w-10 sm:h-11 sm:w-11 rounded-full border transition-colors duration-200 ${
        pressed === false ? 'border-white/12 text-white/45 hover:text-white/80' : 'border-white/18 text-white hover:bg-white/10'
      }`}
    >
      {children}
    </button>
  )
}

/** Interactive 3D Solar System (Three.js), loaded only when it comes near the screen. Falls back to the 2D model without WebGL. */
export function SolarExplorer() {
  const { paused, reduced } = useMotionPref()
  const root = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const scene = useRef<SolarScene | null>(null)
  const near = useInView(root, '400px')
  const onScreen = useInView(root, '0px')
  const [has3d] = useState(webgl)
  const [ready, setReady] = useState(false)
  const [sel, setSel] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [playing, setPlaying] = useState(!paused)
  const [speedIx, setSpeedIx] = useState(2)
  const [orbits, setOrbits] = useState(true)
  const [showLabels, setShowLabels] = useState(true)
  const [fs, setFs] = useState(false)
  const [days, setDays] = useState(0)
  const [wanted, setWanted] = useState(false)
  if (near && !wanted) setWanted(true)

  // the site-wide animation pause also stops the model
  useEffect(() => setPlaying(!paused), [paused])

  useEffect(() => {
    if (!wanted || !has3d) return
    let s: SolarScene | null = null
    let dead = false
    import('./Solar3DScene').then(({ SolarScene }) => {
      if (dead || !host.current || !labels.current) return
      s = new SolarScene({
        host: host.current,
        labelLayer: labels.current,
        planets: getPlanets(),
        sunName: t('Quyosh'),
        reduced,
        onHover: setHover,
        onSelect: setSel,
      })
      scene.current = s
      setReady(true)
    })
    return () => {
      dead = true
      s?.dispose()
      scene.current = null
      setReady(false)
    }
  }, [wanted, has3d, reduced])

  useEffect(() => scene.current?.setPlaying(playing), [playing, ready])
  useEffect(() => scene.current?.setSpeed(SPEEDS[speedIx]), [speedIx, ready])
  useEffect(() => scene.current?.setOrbits(orbits), [orbits, ready])
  useEffect(() => scene.current?.setLabels(showLabels), [showLabels, ready])
  useEffect(() => scene.current?.select(sel), [sel, ready])
  useEffect(() => scene.current?.setVisible(onScreen), [onScreen, ready])
  useEffect(() => {
    if (!playing || !ready) return
    const id = setInterval(() => setDays(scene.current?.days ?? 0), 250)
    return () => clearInterval(id)
  }, [playing, ready])
  useEffect(() => {
    const f = () => setFs(document.fullscreenElement === root.current)
    document.addEventListener('fullscreenchange', f)
    return () => document.removeEventListener('fullscreenchange', f)
  }, [])

  const reset = () => {
    scene.current?.resetTime()
    setDays(0)
    setSel(null)
    scene.current?.overview()
    setSpeedIx(2)
    setPlaying(!paused)
  }
  const hoverName = hover && !sel ? getPlanets().find((p) => p.id === hover)?.name : null

  return (
    <div ref={root} className={`palette-light flex flex-col bg-[#03050b] text-white ${fs ? 'h-full overflow-auto' : 'overflow-hidden rounded-[24px] sm:rounded-[28px]'}`}>
      {/* viewport */}
      <div className={`relative ${fs ? 'min-h-[60vh] flex-1' : 'h-[clamp(340px,62vw,680px)]'}`}>
        {has3d ? (
          <>
            <div ref={host} className="absolute inset-0" role="img" aria-label={t('Quyosh sistemasining uch o‘lchamli modeli. Sayyorani tanlash uchun quyidagi tugmalardan foydalaning.')} />
            <div ref={labels} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />
            {!ready && (
              <p className="absolute inset-0 grid place-items-center text-[14px] text-white/50">{t('3D model yuklanmoqda…')}</p>
            )}
            {hoverName && <p className="sr-only" aria-live="polite">{hoverName}</p>}
          </>
        ) : (
          <SolarSystemCanvas selected={sel} onSelect={setSel} speed={playing ? SPEEDS[speedIx] : 0} running={playing} tilt={0.36} />
        )}
        <p className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/40 px-3 py-1.5 text-[12px] tabular-nums text-white/70 sm:left-5 sm:top-5">
          {t('Vaqt')}: +{days < 1000 ? t('{n} kun', { n: fmt(days, 0) }) : t('{n} yil', { n: fmt(days / 365.25, 1) })}
        </p>
      </div>

      {/* controls */}
      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 px-3 py-3 sm:px-5" role="toolbar" aria-label={t('Model boshqaruvi')}>
        <Tool label={playing ? t('Pauza') : t('Davom ettirish')} onClick={() => setPlaying((v) => !v)}>
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </Tool>
        <label className="flex min-w-[180px] flex-1 items-center gap-3 px-2 text-[13px] text-white/65 sm:max-w-[300px]">
          <span className="shrink-0">{t('Tezlik')}</span>
          <input
            type="range"
            className="range w-full"
            min={0}
            max={SPEEDS.length - 1}
            step={1}
            value={speedIx}
            onChange={(e) => setSpeedIx(+e.target.value)}
            aria-valuetext={t('{n} kun/s', { n: SPEEDS[speedIx] })}
          />
          <span className="w-[62px] shrink-0 text-right tabular-nums text-white">{t('{n} kun/s', { n: SPEEDS[speedIx] })}</span>
        </label>
        <div className="flex w-full justify-between gap-1 sm:ml-auto sm:w-auto sm:justify-end sm:gap-2">
          {has3d && (
            <>
              <Tool label={t('Yaqinlashtirish')} onClick={() => scene.current?.zoom(0.75)}><ZoomIn size={18} /></Tool>
              <Tool label={t('Uzoqlashtirish')} onClick={() => scene.current?.zoom(1.33)}><ZoomOut size={18} /></Tool>
              <Tool label={t('Umumiy ko‘rinish')} onClick={() => { setSel(null); scene.current?.overview() }}><Scan size={18} /></Tool>
              <Tool label={t('Orbitalar')} pressed={orbits} onClick={() => setOrbits((v) => !v)}><Orbit size={18} /></Tool>
              <Tool label={t('Nomlar')} pressed={showLabels} onClick={() => setShowLabels((v) => !v)}><Tag size={18} /></Tool>
            </>
          )}
          <Tool label={t('Qayta boshlash')} onClick={reset}><RotateCcw size={18} /></Tool>
          {document.fullscreenEnabled && (
            <Tool label={fs ? t('To‘liq ekrandan chiqish') : t('To‘liq ekran')} onClick={() => (fs ? document.exitFullscreen() : root.current?.requestFullscreen())}>
              {fs ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </Tool>
          )}
        </div>
      </div>

      {/* picker + facts */}
      <div className="grid gap-5 border-t border-white/10 p-4 sm:p-6 lg:grid-cols-[1fr_minmax(320px,420px)] lg:gap-8">
        <div>
          <PlanetPicker selected={sel} onSelect={setSel} dark />
          <p className="mt-4 max-w-[62ch] text-[12.5px] leading-relaxed text-white/45">
            {t('Masofalar va o‘lchamlar masshtabda emas, aks holda ichki sayyoralar ko‘rinmay qolardi. Orbital davrlar, o‘q og‘ishi va aylanish yo‘nalishi haqiqiy qiymatlarga mos; o‘z o‘qi atrofida aylanish tezligi ko‘rinarli bo‘lishi uchun sekinlashtirilgan. Teksturalar kodda chizilgan.')}
          </p>
          {has3d && <p className="mt-2 text-[12.5px] text-white/45">{t('Aylantirish uchun suring. Yaqinlashtirish uchun tugmalardan yoki trekpadda ikki barmoq bilan foydalaning.')}</p>}
        </div>
        <div className="min-h-[150px] rounded-[20px] border border-white/10 bg-white/[0.03] p-5" aria-live="polite">
          <AnimatePresence mode="wait">
            {sel ? (
              <motion.div key={sel} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                <PlanetFacts id={sel} />
              </motion.div>
            ) : (
              <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[15px] leading-relaxed text-white/60">
                {t('Sayyora haqida ma’lumot olish uchun uni modelda yoki ro‘yxatda tanlang.')}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
