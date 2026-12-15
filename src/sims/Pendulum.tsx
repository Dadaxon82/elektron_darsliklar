import { useRef, useState } from 'react'
import { Tex } from '../components/FormulaRenderer'
import { Controls, fmt, tfmt, Readout, SimLayout, Slider, useCanvas } from './common'
import { t } from '../i18n'

const deg = Math.PI / 180

/** θ'' = −(g/l)·sin θ integrated with RK4 — exact (non-linearised) pendulum. */
export function PendulumSim() {
  const [l, setL] = useState(1)
  const [g, setG] = useState(9.8)
  const [a0, setA0] = useState(20)
  const [m, setM] = useState(0.5)
  const [running, setRunning] = useState(false)
  const s = useRef({ th: 20 * deg, w: 0, t: 0, lastCross: -1, period: 0, trail: [] as number[] })
  const [, force] = useState(0)
  const shown = useRef(0)

  const reset = (angle = a0) => {
    s.current = { th: angle * deg, w: 0, t: 0, lastCross: -1, period: 0, trail: [] }
    setRunning(false)
    force((x) => x + 1)
  }

  const step = (dt: number) => {
    const st = s.current
    const f = (th: number) => -(g / l) * Math.sin(th)
    const n = 8
    const h = dt / n
    for (let i = 0; i < n; i++) {
      const prev = st.th
      const k1t = st.w, k1w = f(st.th)
      const k2t = st.w + (h / 2) * k1w, k2w = f(st.th + (h / 2) * k1t)
      const k3t = st.w + (h / 2) * k2w, k3w = f(st.th + (h / 2) * k2t)
      const k4t = st.w + h * k3w, k4w = f(st.th + h * k3t)
      st.th += (h / 6) * (k1t + 2 * k2t + 2 * k3t + k4t)
      st.w += (h / 6) * (k1w + 2 * k2w + 2 * k3w + k4w)
      st.t += h
      // measured period: time between successive left→right zero crossings
      if (prev < 0 && st.th >= 0) {
        if (st.lastCross >= 0) st.period = st.t - st.lastCross
        st.lastCross = st.t
      }
    }
  }

  const ref = useCanvas((ctx, w, h, dt) => {
    if (dt) step(dt)
    const st = s.current
    if (st.period !== shown.current) {
      shown.current = st.period
      force((x) => x + 1)
    }
    ctx.clearRect(0, 0, w, h)
    const px = w / 2, py = 40
    const scale = (h - 110) / 2.5
    const len = l * scale
    const bx = px + Math.sin(st.th) * len
    const by = py + Math.cos(st.th) * len
    // ceiling
    ctx.strokeStyle = '#121316'
    ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.moveTo(px - 60, py); ctx.lineTo(px + 60, py); ctx.stroke()
    // swing arc + vertical
    ctx.setLineDash([3, 5]); ctx.strokeStyle = '#C9CBD1'
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + len + 30); ctx.stroke()
    ctx.beginPath(); ctx.arc(px, py, len, Math.PI / 2 - a0 * deg, Math.PI / 2 + a0 * deg); ctx.stroke()
    ctx.setLineDash([])
    // string
    ctx.strokeStyle = '#121316'; ctx.lineWidth = 1.2
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke()
    // bob (radius grows with mass — period does not)
    const r = 10 + m * 7
    ctx.fillStyle = '#356BFF'
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#121316'
    ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill()
    ctx.font = '13px "Google Sans Flex Variable", sans-serif'
    ctx.fillStyle = '#80848C'
    ctx.fillText(`t = ${fmt(st.t, 1)} s`, 16, h - 16)
  }, running)

  const T = 2 * Math.PI * Math.sqrt(l / g)
  const st = s.current
  return (
    <SimLayout
      stage={<canvas ref={ref} className="absolute inset-0 h-full w-full" aria-label={t('Mayatnik tebranishi animatsiyasi')} />}
      side={
        <>
          <div className="rounded-2xl bg-white px-4 py-4 text-center">
            <Tex block tex={`T = 2\\pi\\sqrt{\\frac{l}{g}} = 2\\pi\\sqrt{\\frac{${tfmt(l)}}{${tfmt(g, 1)}}} \\approx ${tfmt(T)}\\,\\text{s}`} />
          </div>
          <Slider label={t('Ip uzunligi, l')} value={l} min={0.2} max={2.5} step={0.05} unit="m" format={(v) => fmt(v)} onChange={(v) => { setL(v); reset() }} />
          <Slider label={t('Erkin tushish tezlanishi, g')} value={g} min={1.6} max={24.8} step={0.1} unit="m/s²" format={(v) => fmt(v, 1)} onChange={(v) => { setG(v); reset() }} />
          <Slider label={t('Boshlang‘ich og‘ish burchagi')} value={a0} min={5} max={80} step={1} unit="°" onChange={(v) => { setA0(v); reset(v) }} />
          <Slider label={t('Yuk massasi, m')} value={m} min={0.1} max={2} step={0.1} unit="kg" format={(v) => fmt(v, 1)} onChange={setM} />
          <Readout items={[
            { label: t('Davr (formula)'), value: `${fmt(T)} s` },
            { label: t('Davr (o‘lchangan)'), value: st.period ? `${fmt(st.period)} s` : '—' },
            { label: t('Chastota'), value: `${fmt(1 / T)} Hz` },
            { label: t('Massa ta’siri'), value: t('yo‘q') },
          ]} />
          <Controls running={running} setRunning={setRunning} reset={() => reset()} />
        </>
      }
      note={t('Model ipni vaznsiz va cho‘zilmaydigan, havo qarshiligini esa nolga teng deb oladi. Formula kichik burchaklar uchun aniq; katta burchaklarda o‘lchangan davr biroz uzunroq chiqadi. g qiymatlari: Oy ≈ 1,6, Mars ≈ 3,7, Yupiter ≈ 24,8 m/s².')}
    />
  )
}
