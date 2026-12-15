import { useRef, useState } from 'react'
import { Tex } from '../components/FormulaRenderer'
import { Controls, fmt, Readout, SimLayout, Slider, tfmt, useCanvas, pal } from './common'
import { t } from '../i18n'

/** Horizontal spring oscillator m·x'' = −k·x, integrated with velocity Verlet; no friction. */
export function SpringSim() {
  const [k, setK] = useState(40) // N/m
  const [m, setM] = useState(1) // kg
  const [A, setA] = useState(0.1) // m
  const [running, setRunning] = useState(false)
  const s = useRef({ x: 0.1, v: 0, t: 0, trace: [] as number[] })

  const reset = (amp = A) => {
    s.current = { x: amp, v: 0, t: 0, trace: [] }
    setRunning(false)
  }

  const ref = useCanvas((ctx, w, h, dt) => {
    const st = s.current
    if (dt) {
      const n = 10, hh = dt / n
      for (let i = 0; i < n; i++) {
        const a = (-k / m) * st.x
        st.x += st.v * hh + 0.5 * a * hh * hh
        st.v += 0.5 * (a + (-k / m) * st.x) * hh
        st.t += hh
      }
      st.trace.push(st.x)
      if (st.trace.length > 400) st.trace.shift()
    }
    ctx.clearRect(0, 0, w, h)
    const scale = (w * 0.22) / 0.15 // 0.15 m amplitude → 22% of width
    const eq = w * 0.55
    const wallX = 30
    const top = h * 0.32
    const bw = 34 + m * 14
    const bx = eq + st.x * scale
    // wall & floor
    ctx.fillStyle = pal.line
    ctx.fillRect(wallX - 10, top - 50, 10, 100)
    ctx.fillRect(wallX - 10, top + 50, w - 40, 2)
    // spring zigzag from wall to block
    const coils = 14
    const len = bx - bw / 2 - wallX
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.moveTo(wallX, top)
    for (let i = 1; i < coils * 2; i++) ctx.lineTo(wallX + 12 + ((len - 24) * i) / (coils * 2), top + (i % 2 ? -12 : 12))
    ctx.lineTo(bx - bw / 2, top); ctx.stroke()
    // block
    ctx.fillStyle = '#356BFF'
    ctx.fillRect(bx - bw / 2, top + 50 - bw, bw, bw)
    // equilibrium line
    ctx.setLineDash([3, 5]); ctx.strokeStyle = pal.faint
    ctx.beginPath(); ctx.moveTo(eq, top - 60); ctx.lineTo(eq, h - 20); ctx.stroke(); ctx.setLineDash([])
    // x(t) trace scrolling downwards
    ctx.strokeStyle = '#FF4949'; ctx.lineWidth = 1.5
    ctx.beginPath()
    st.trace.forEach((x, i) => {
      const yy = top + 70 + (st.trace.length - 1 - i) * ((h - top - 90) / 400)
      const xx = eq + x * scale
      if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy)
    })
    ctx.stroke()
    ctx.font = '13px "Google Sans Flex Variable", sans-serif'
    ctx.fillStyle = pal.ink3
    ctx.fillText(`x = ${fmt(st.x * 100, 1)} ${t('sm')}`, 16, h - 16)
  }, running)

  const T = 2 * Math.PI * Math.sqrt(m / k)
  const E = 0.5 * k * A * A
  return (
    <SimLayout
      stage={<canvas ref={ref} className="absolute inset-0 h-full w-full" aria-label={t('Prujinali mayatnik animatsiyasi')} />}
      side={
        <>
          <div className="rounded-2xl bg-white px-4 py-4 text-center">
            <Tex block tex={`T = 2\\pi\\sqrt{\\frac{m}{k}} = 2\\pi\\sqrt{\\frac{${tfmt(m, 1)}}{${tfmt(k, 0)}}} \\approx ${tfmt(T)}\\,\\text{s}`} />
          </div>
          <Slider label={t('Prujina bikrligi, k')} value={k} min={5} max={200} step={1} unit="N/m" onChange={(v) => { setK(v); reset() }} />
          <Slider label={t('Yuk massasi, m')} value={m} min={0.1} max={3} step={0.1} unit="kg" format={(v) => fmt(v, 1)} onChange={(v) => { setM(v); reset() }} />
          <Slider label={t('Amplituda, A')} value={A} min={0.02} max={0.15} step={0.01} unit="m" format={(v) => fmt(v)} onChange={(v) => { setA(v); reset(v) }} />
          <Readout items={[
            { label: t('Davr, T'), value: `${fmt(T)} s` },
            { label: t('Chastota, ν'), value: `${fmt(1 / T)} Hz` },
            { label: t('Maks. tezlik'), value: `${fmt(A * Math.sqrt(k / m))} m/s` },
            { label: t('To‘liq energiya'), value: `${fmt(E, 3)} J` },
          ]} />
          <Controls running={running} setRunning={setRunning} reset={() => reset()} />
        </>
      }
      note={t('Ishqalanish va prujina massasi hisobga olinmagan, shuning uchun tebranish so‘nmaydi. Qizil chiziq — siljishning vaqtga bog‘liqligi x(t): u sinusoida shaklida. Davr amplitudaga bog‘liq emas.')}
    />
  )
}
