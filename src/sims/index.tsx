import type { ComponentType } from 'react'
import type { SimId } from '../data/types'
import { OhmSim } from './Ohm'
import { PendulumSim } from './Pendulum'
import { RefractionSim } from './Refraction'
import { SolarSim } from './SolarSystem'

export interface SimMeta {
  id: SimId
  title: string
  description: string
  Component: ComponentType
}

export const sims: SimMeta[] = [
  { id: 'pendulum', title: 'Matematik mayatnik', description: 'Ip uzunligi, erkin tushish tezlanishi va og‘ish burchagini o‘zgartiring — tebranish davri qanday o‘zgarishini kuzating.', Component: PendulumSim },
  { id: 'ohm', title: 'Om qonuni', description: 'Kuchlanish va qarshilikni boshqaring, tok kuchi va quvvatni real vaqtda hisoblang.', Component: OhmSim },
  { id: 'refraction', title: 'Yorug‘likning sinishi', description: 'Nurning ikki muhit chegarasida sinishini va to‘liq ichki qaytishni Snell qonuni orqali o‘rganing.', Component: RefractionSim },
  { id: 'solar', title: 'Quyosh sistemasi', description: 'Sayyoralarning Quyosh atrofidagi harakatini kuzating va har biri haqida ma’lumot oling.', Component: SolarSim },
]

export const pendingSims = [
  { title: 'To‘lqin harakati', description: 'Ko‘ndalang va bo‘ylama to‘lqinlar, to‘lqin uzunligi va chastota.' },
  { title: 'Prujinali tebranish', description: 'Prujina bikrligi va yuk massasining tebranish davriga ta’siri.' },
]
