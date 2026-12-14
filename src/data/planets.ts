// Approximate reference values (NASA planetary fact sheets). Visual orbits in the app are NOT to scale.
export interface Planet {
  id: string
  name: string
  color: string
  size: number // drawing radius, illustrative only
  orbit: number // drawing orbit radius, illustrative only
  periodDays: number
  distanceAU: number
  diameterKm: number
  fact: string
  ring?: boolean
}

export const planets: Planet[] = [
  { id: 'merkuriy', name: 'Merkuriy', color: '#A8A29E', size: 3, orbit: 70, periodDays: 88, distanceAU: 0.39, diameterKm: 4879, fact: 'Quyoshga eng yaqin va eng kichik sayyora. Atmosferasi deyarli yo‘q, shuning uchun kunduz va tun haroratlari keskin farq qiladi.' },
  { id: 'venera', name: 'Venera', color: '#E8C27A', size: 5, orbit: 100, periodDays: 225, distanceAU: 0.72, diameterKm: 12104, fact: 'Qalin karbonat angidrid atmosferasi kuchli issiqxona effektini yuzaga keltiradi — bu Quyosh sistemasidagi eng issiq sayyora.' },
  { id: 'yer', name: 'Yer', color: '#4C8DFF', size: 5.4, orbit: 136, periodDays: 365.25, distanceAU: 1, diameterKm: 12742, fact: 'Hayot mavjudligi ma’lum bo‘lgan yagona sayyora. Sirtining qariyb 71 foizini suv qoplagan.' },
  { id: 'mars', name: 'Mars', color: '#E0603A', size: 4, orbit: 170, periodDays: 687, distanceAU: 1.52, diameterKm: 6779, fact: 'Temir oksidi tufayli qizg‘ish ko‘rinadi. Quyosh sistemasidagi eng baland vulqon — Olimp tog‘i shu yerda.' },
  { id: 'yupiter', name: 'Yupiter', color: '#D9A877', size: 12, orbit: 228, periodDays: 4333, distanceAU: 5.2, diameterKm: 139820, fact: 'Eng katta sayyora — gaz giganti. Katta Qizil Dog‘ asrlar davomida kuzatilayotgan ulkan bo‘rondir.' },
  { id: 'saturn', name: 'Saturn', color: '#E6CF95', size: 10, orbit: 286, periodDays: 10759, distanceAU: 9.58, diameterKm: 116460, fact: 'Muz va tosh bo‘laklaridan iborat yorqin halqalari bilan mashhur. O‘rtacha zichligi suvnikidan kam.', ring: true },
  { id: 'uran', name: 'Uran', color: '#8FD3DE', size: 7.5, orbit: 336, periodDays: 30687, distanceAU: 19.2, diameterKm: 50724, fact: 'Aylanish o‘qi orbita tekisligiga deyarli yotib qolgan, shuning uchun go‘yo “yonboshlab” aylanadi.' },
  { id: 'neptun', name: 'Neptun', color: '#4F6BE8', size: 7.3, orbit: 380, periodDays: 60190, distanceAU: 30.07, diameterKm: 49244, fact: 'Quyoshdan eng uzoq sayyora. Uning mavjudligi kuzatishdan oldin matematik hisob-kitob yordamida bashorat qilingan.' },
]
