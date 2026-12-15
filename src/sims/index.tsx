import type { ComponentType } from 'react'
import type { SimId } from '../data/types'
import { t } from '../i18n'
import { OhmSim } from './Ohm'
import { PendulumSim } from './Pendulum'
import { RefractionSim } from './Refraction'
import { SolarSim } from './SolarSystem'
import { SpringSim } from './Spring'
import { WaveSim } from './Wave'

export interface SimMeta {
  id: SimId
  title: string
  description: string
  Component: ComponentType
}

const list: SimMeta[] = [
  { id: 'pendulum', title: 'Matematik mayatnik', description: 'Ip uzunligi, erkin tushish tezlanishi va og‘ish burchagini o‘zgartiring — tebranish davri qanday o‘zgarishini kuzating.', Component: PendulumSim },
  { id: 'ohm', title: 'Om qonuni', description: 'Kuchlanish va qarshilikni boshqaring, tok kuchi va quvvatni real vaqtda hisoblang.', Component: OhmSim },
  { id: 'refraction', title: 'Yorug‘likning sinishi', description: 'Nurning ikki muhit chegarasida sinishini va to‘liq ichki qaytishni Snell qonuni orqali o‘rganing.', Component: RefractionSim },
  { id: 'spring', title: 'Prujinali tebranish', description: 'Prujina bikrligi va yuk massasining tebranish davriga ta’sirini o‘rganing, x(t) grafigini kuzating.', Component: SpringSim },
  { id: 'wave', title: 'To‘lqin harakati', description: 'Ko‘ndalang va bo‘ylama to‘lqinlar: amplituda, chastota, to‘lqin uzunligi va tarqalish tezligi.', Component: WaveSim },
  { id: 'solar', title: 'Quyosh sistemasi', description: 'Sayyoralarning Quyosh atrofidagi harakatini kuzating va har biri haqida ma’lumot oling.', Component: SolarSim },
]


/** Simulations with titles in the current language. */
export const sims = (): SimMeta[] => list.map((s) => ({ ...s, title: t(s.title), description: t(s.description) }))
