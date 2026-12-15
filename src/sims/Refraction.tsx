import { useState } from 'react'
import { Tex } from '../components/FormulaRenderer'
import { fmt, Readout, SimLayout, Slider, useCanvas } from './common'
import { t } from '../i18n'

const media = [
  { n: 1.0, name: 'Havo' },
  { n: 1.33, name: 'Suv' },
  { n: 1.5, name: 'Shisha' },
  { n: 2.42, name: 'Olmos' },
]
const deg = Math.PI / 180

/** Snell's law n₁·sin α = n₂·sin β, with total internal reflection. Static — redrawn on change. */
export function RefractionSim() {
  const [a, setA] = useState(40)
  const [i1, setI1] = useState(0)
  const [i2, setI2] = useState(2)
  const n1 = media[i1].n
  const n2 = media[i2].n
  const sinB = (n1 * Math.sin(a * deg)) / n2
  const tir = sinB > 1
  const b = tir ? NaN : Math.asin(sinB) / deg

  const ref = useCanvas((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    const cx = w / 2, cy = h / 2, L = Math.hypot(w, h)
    ctx.fillStyle = `rgba(53,107,255,${0.04 + (n1 - 1) * 0.1})`
    ctx.fillRect(0, 0, w, cy)
    ctx.fillStyle = `rgba(53,107,255,${0.04 + (n2 - 1) * 0.1})`
    ctx.fillRect(0, cy, w, h - cy)
    ctx.strokeStyle = '#121316'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke()
    ctx.setLineDash([4, 6]); ctx.strokeStyle = '#A0A3AA'
    ctx.beginPath(); ctx.moveTo(cx, 10); ctx.lineTo(cx, h - 10); ctx.stroke()
    ctx.setLineDash([])
    const ray = (ang: number, len: number, color: string, alpha: number, width = 2.5) => {
      ctx.globalAlpha = alpha
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len); ctx.stroke()
      ctx.globalAlpha = 1
    }
    // incident ray comes from upper-left
    ray(-Math.PI / 2 - a * deg, L, '#FF4949', 1)
    // reflected (weak unless TIR)
    ray(-Math.PI / 2 + a * deg, L, '#FF4949', tir ? 1 : 0.25, tir ? 2.5 : 1.6)
    if (!tir) ray(Math.PI / 2 - b * deg, L, '#FF8B32', 1)
    // angle arcs
    ctx.strokeStyle = '#121316'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.arc(cx, cy, 46, -Math.PI / 2 - a * deg, -Math.PI / 2); ctx.stroke()
    if (!tir) { ctx.beginPath(); ctx.arc(cx, cy, 46, Math.PI / 2 - b * deg, Math.PI / 2); ctx.stroke() }
    ctx.font = '500 14px "Google Sans Flex Variable", sans-serif'
    ctx.fillStyle = '#121316'
    ctx.fillText(`${t(media[i1].name)}, n₁ = ${fmt(n1)}`, 16, 26)
    ctx.fillText(`${t(media[i2].name)}, n₂ = ${fmt(n2)}`, 16, h - 16)
    ctx.fillText('α', cx - 28, cy - 54)
    if (!tir) ctx.fillText('β', cx + 18, cy + 64)
    if (tir) { ctx.fillStyle = '#FF4949'; ctx.fillText(t('To‘liq ichki qaytish'), cx + 16, cy - 16) }
  }, false)

  const mediumPicker = (label: string, value: number, set: (i: number) => void) => (
    <div>
      <p className="mb-2 text-[15px] text-ink-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {media.map((m, i) => (
          <button key={m.name} type="button" className="chip h-9 text-[14px]" aria-pressed={value === i} onClick={() => set(i)}>
            {t(m.name)}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <SimLayout
      stage={<canvas ref={ref} className="absolute inset-0 h-full w-full" aria-label={t('Yorug‘lik sinishi chizmasi')} />}
      side={
        <>
          <div className="rounded-2xl bg-white px-4 py-4 text-center">
            <Tex block tex={`n_1 \\sin\\alpha = n_2 \\sin\\beta`} />
          </div>
          <Slider label={t('Tushish burchagi, α')} value={a} min={0} max={89} step={1} unit="°" onChange={setA} />
          {mediumPicker(t('1-muhit (yuqori)'), i1, setI1)}
          {mediumPicker(t('2-muhit (pastki)'), i2, setI2)}
          <Readout items={[
            { label: t('Sinish burchagi, β'), value: tir ? '—' : `${fmt(b, 1)}°` },
            { label: t('Chegaraviy burchak'), value: n1 > n2 ? `${fmt(Math.asin(n2 / n1) / deg, 1)}°` : t('yo‘q') },
          ]} />
        </>
      }
      note={t('Sindirish ko‘rsatkichlari taxminiy (sariq yorug‘lik uchun). Nur zichroq muhitdan siyrakroq muhitga o‘tganda va tushish burchagi chegaraviy burchakdan katta bo‘lsa, to‘liq ichki qaytish ro‘y beradi.')}
    />
  )
}
