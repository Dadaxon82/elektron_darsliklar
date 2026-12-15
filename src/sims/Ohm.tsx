import { useRef, useState } from 'react'
import { Tex } from '../components/FormulaRenderer'
import { Controls, fmt, tfmt, Readout, SimLayout, Slider, useCanvas } from './common'
import { t } from '../i18n'

/** Simple DC circuit: source U, resistor R. Electron drift speed in the drawing ∝ I (illustrative). */
export function OhmSim() {
  const [U, setU] = useState(12)
  const [R, setR] = useState(6)
  const [running, setRunning] = useState(true)
  const phase = useRef(0)
  const I = U / R
  const P = U * I

  const ref = useCanvas((ctx, w, h, dt) => {
    phase.current += dt * I * 22
    ctx.clearRect(0, 0, w, h)
    const m = Math.min(w, h)
    const x0 = w * 0.14, x1 = w * 0.86, y0 = h * 0.2, y1 = h * 0.8
    const per = 2 * (x1 - x0) + 2 * (y1 - y0)
    const pointAt = (d: number): [number, number] => {
      d = ((d % per) + per) % per
      const a = x1 - x0, b = y1 - y0
      // conventional current: + terminal (left top) → clockwise; electrons go the other way
      if (d < a) return [x0 + d, y0]
      if (d < a + b) return [x1, y0 + d - a]
      if (d < 2 * a + b) return [x1 - (d - a - b), y1]
      return [x0, y1 - (d - 2 * a - b)]
    }
    // wires
    ctx.strokeStyle = '#121316'
    ctx.lineWidth = 1.6
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0)
    // battery on the left side
    const by = (y0 + y1) / 2
    ctx.fillStyle = '#fff'
    ctx.fillRect(x0 - 16, by - 22, 32, 44)
    ctx.beginPath()
    ctx.moveTo(x0 - 18, by - 8); ctx.lineTo(x0 + 18, by - 8)
    ctx.moveTo(x0 - 10, by + 8); ctx.lineTo(x0 + 10, by + 8)
    ctx.lineWidth = 2.4; ctx.stroke()
    ctx.lineWidth = 1.6
    ctx.font = `500 ${Math.max(12, m * 0.035)}px "Google Sans Flex Variable", sans-serif`
    ctx.fillStyle = '#121316'
    ctx.fillText(`U = ${fmt(U, 1)} V`, x0 + 26, by + 5)
    // resistor on the top side, colour warms with power
    const rx = (x0 + x1) / 2, rw = Math.min(140, (x1 - x0) * 0.4)
    const heat = Math.min(1, P / 150)
    ctx.fillStyle = '#fff'
    ctx.fillRect(rx - rw / 2 - 4, y0 - 14, rw + 8, 28)
    ctx.strokeStyle = `rgb(${18 + heat * 237},${19 + heat * 54},${22 + heat * 51})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(rx - rw / 2 - 4, y0)
    for (let i = 0; i <= 8; i++) ctx.lineTo(rx - rw / 2 + (i * rw) / 8, y0 + (i === 0 || i === 8 ? 0 : i % 2 ? -11 : 11))
    ctx.lineTo(rx + rw / 2 + 4, y0)
    ctx.stroke()
    ctx.fillStyle = '#121316'
    ctx.fillText(`R = ${fmt(R, 0)} Ω`, rx - 26, y0 - 24)
    // ammeter on the right side
    const ay = (y0 + y1) / 2
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#121316'; ctx.lineWidth = 1.6
    ctx.beginPath(); ctx.arc(x1, ay, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    ctx.fillStyle = '#121316'
    ctx.textAlign = 'center'
    ctx.fillText('A', x1, ay + 5)
    ctx.textAlign = 'left'
    ctx.fillText(`I = ${fmt(I)} A`, x1 - 110, ay + 5)
    // electrons
    const n = 26
    for (let i = 0; i < n; i++) {
      const [ex, ey] = pointAt((i * per) / n - phase.current)
      ctx.fillStyle = '#356BFF'
      ctx.beginPath(); ctx.arc(ex, ey, 3, 0, Math.PI * 2); ctx.fill()
    }
  }, running && I > 0)

  return (
    <SimLayout
      stage={<canvas ref={ref} className="absolute inset-0 h-full w-full" aria-label={t('Elektr zanjiri animatsiyasi')} />}
      side={
        <>
          <div className="rounded-2xl bg-white px-4 py-4 text-center">
            <Tex block tex={`I = \\frac{U}{R} = \\frac{${tfmt(U, 1)}\\,\\text{V}}{${tfmt(R, 0)}\\,\\Omega} = ${tfmt(I)}\\,\\text{A}`} />
          </div>
          <Slider label={t('Kuchlanish, U')} value={U} min={0} max={24} step={0.5} unit="V" format={(v) => fmt(v, 1)} onChange={setU} />
          <Slider label={t('Qarshilik, R')} value={R} min={1} max={100} step={1} unit="Ω" onChange={setR} />
          <Readout items={[
            { label: t('Tok kuchi, I'), value: `${fmt(I)} A` },
            { label: t('Quvvat, P = UI'), value: `${fmt(P, 1)} W` },
          ]} />
          <Controls running={running} setRunning={setRunning} reset={() => { setU(12); setR(6); setRunning(true) }} />
        </>
      }
      note={t('Ideal manba va ulovchi simlar qarshiligi nolga teng deb olingan. Ko‘k nuqtalar elektronlarni bildiradi: ular tokning shartli yo‘nalishiga teskari harakatlanadi. Animatsiyadagi tezlik tok kuchiga proporsional, ammo haqiqiy dreyf tezligini emas, faqat uni sifat jihatdan ko‘rsatadi.')}
    />
  )
}
