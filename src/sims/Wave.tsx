import { useRef, useState } from 'react'
import { Tex } from '../components/FormulaRenderer'
import { Controls, fmt, Readout, SimLayout, Slider, tfmt, useCanvas, pal } from './common'
import { t } from '../i18n'

/** Harmonic wave y = A·sin(2π(t/T − x/λ)); particles only oscillate, the waveform travels at v = λν. */
export function WaveSim() {
  const [A, setA] = useState(0.3) // m
  const [f, setF] = useState(0.5) // Hz
  const [lam, setLam] = useState(2) // m
  const [longi, setLongi] = useState(false)
  const [running, setRunning] = useState(true)
  const clock = useRef(0)
  const v = lam * f

  const ref = useCanvas((ctx, w, h, dt) => {
    clock.current += dt
    ctx.clearRect(0, 0, w, h)
    const L = 8 // metres shown
    const sx = (w - 60) / L
    const sy = Math.min(sx, (h - 80) / 2 / 0.6)
    const cy = h / 2
    const x0 = 30
    const phase = (x: number) => 2 * Math.PI * (f * clock.current - x / lam)
    ctx.strokeStyle = pal.line
    ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x0 + L * sx, cy); ctx.stroke()
    const n = 64
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * L
      const d = A * Math.sin(phase(x))
      const px = x0 + (longi ? x + d : x) * sx
      const py = longi ? cy : cy - d * sy
      const mark = i === 16
      ctx.fillStyle = mark ? '#FF4949' : '#356BFF'
      ctx.beginPath(); ctx.arc(px, py, mark ? 6 : 3.5, 0, Math.PI * 2); ctx.fill()
      if (longi) {
        ctx.globalAlpha = 0.25
        ctx.fillRect(px - 1, cy - 40, 2, 80)
        ctx.globalAlpha = 1
      }
    }
    if (!longi) {
      // wavelength marker
      ctx.strokeStyle = pal.ink
      ctx.beginPath(); ctx.moveTo(x0, h - 28); ctx.lineTo(x0 + lam * sx, h - 28); ctx.stroke()
      ctx.font = '500 13px "Google Sans Flex Variable", sans-serif'
      ctx.fillStyle = pal.ink
      ctx.fillText(`λ = ${fmt(lam, 1)} m`, x0 + 6, h - 36)
    }
  }, running)

  return (
    <SimLayout
      stage={<canvas ref={ref} className="absolute inset-0 h-full w-full" aria-label={t('To‘lqin harakati animatsiyasi')} />}
      side={
        <>
          <div className="rounded-2xl bg-white px-4 py-4 text-center">
            <Tex block tex={`v = \\lambda\\nu = ${tfmt(lam, 1)}\\cdot${tfmt(f, 2)} = ${tfmt(v, 2)}\\,\\tfrac{\\text{m}}{\\text{s}}`} />
          </div>
          <div className="flex gap-2" role="group" aria-label={t('To‘lqin turi')}>
            <button type="button" className="chip" aria-pressed={!longi} onClick={() => setLongi(false)}>{t('Ko‘ndalang')}</button>
            <button type="button" className="chip" aria-pressed={longi} onClick={() => setLongi(true)}>{t('Bo‘ylama')}</button>
          </div>
          <Slider label={t('Amplituda, A')} value={A} min={0.05} max={0.5} step={0.01} unit="m" format={(x) => fmt(x)} onChange={setA} />
          <Slider label={t('Chastota, ν')} value={f} min={0.1} max={2} step={0.05} unit="Hz" format={(x) => fmt(x)} onChange={setF} />
          <Slider label={t('To‘lqin uzunligi, λ')} value={lam} min={0.5} max={6} step={0.1} unit="m" format={(x) => fmt(x, 1)} onChange={setLam} />
          <Readout items={[
            { label: t('Tarqalish tezligi'), value: `${fmt(v)} m/s` },
            { label: t('Davr, T = 1/ν'), value: `${fmt(1 / f)} s` },
          ]} />
          <Controls running={running} setRunning={setRunning} reset={() => { clock.current = 0; setRunning(true) }} />
        </>
      }
      note={t('Qizil nuqtaga e’tibor bering: muhit zarrasi to‘lqin bilan birga oldinga ketmaydi, faqat muvozanat holati atrofida tebranadi — ko‘ndalang to‘lqinda yuqori-pastga, bo‘ylama to‘lqinda oldinga-orqaga. Ko‘chiriladigan narsa — energiya. Amplituda ko‘rinish uchun kattalashtirilgan.')}
    />
  )
}
