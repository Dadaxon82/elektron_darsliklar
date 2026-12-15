// Reference values from NASA's Planetary Fact Sheet (nssdc.gsfc.nasa.gov/planetary/factsheet). Visual orbits in the app are NOT to scale.
export interface Planet {
  id: string
  name: string
  color: string
  size: number // drawing radius, illustrative only
  orbit: number // drawing orbit radius, illustrative only
  periodDays: number
  distanceAU: number
  diameterKm: number
  dayHours: number // sidereal rotation, negative = retrograde
  gravity: number // m/s², surface (1 bar level for giants)
  tempC: number // mean temperature
  tiltDeg: number // axial tilt
  fact: string
  ring?: boolean
}

export const planets: Planet[] = [
  { id: 'merkuriy', name: 'Merkuriy', color: '#A8A29E', size: 3, orbit: 70, periodDays: 87.97, distanceAU: 0.39, diameterKm: 4879, dayHours: 1407.6, gravity: 3.7, tempC: 167, tiltDeg: 0.03, fact: 'Quyoshga eng yaqin va eng kichik sayyora. Atmosferasi deyarli yo‘q, shuning uchun kunduz va tun haroratlari keskin farq qiladi.' },
  { id: 'venera', name: 'Venera', color: '#E8C27A', size: 5, orbit: 100, periodDays: 224.7, distanceAU: 0.72, diameterKm: 12104, dayHours: -5832.5, gravity: 8.9, tempC: 464, tiltDeg: 177.4, fact: 'Qalin karbonat angidrid atmosferasi kuchli issiqxona effektini yuzaga keltiradi — bu Quyosh sistemasidagi eng issiq sayyora.' },
  { id: 'yer', name: 'Yer', color: '#4C8DFF', size: 5.4, orbit: 136, periodDays: 365.26, distanceAU: 1, diameterKm: 12742, dayHours: 23.9, gravity: 9.8, tempC: 15, tiltDeg: 23.4, fact: 'Hayot mavjudligi ma’lum bo‘lgan yagona sayyora. Sirtining qariyb 71 foizini suv qoplagan.' },
  { id: 'mars', name: 'Mars', color: '#E0603A', size: 4, orbit: 170, periodDays: 686.98, distanceAU: 1.52, diameterKm: 6779, dayHours: 24.6, gravity: 3.7, tempC: -65, tiltDeg: 25.2, fact: 'Temir oksidi tufayli qizg‘ish ko‘rinadi. Quyosh sistemasidagi eng baland vulqon — Olimp tog‘i shu yerda.' },
  { id: 'yupiter', name: 'Yupiter', color: '#D9A877', size: 12, orbit: 228, periodDays: 4332.59, distanceAU: 5.2, diameterKm: 139820, dayHours: 9.9, gravity: 23.1, tempC: -110, tiltDeg: 3.1, fact: 'Eng katta sayyora — gaz giganti. Katta Qizil Dog‘ asrlar davomida kuzatilayotgan ulkan bo‘rondir.' },
  { id: 'saturn', name: 'Saturn', color: '#E6CF95', size: 10, orbit: 286, periodDays: 10759.22, distanceAU: 9.58, diameterKm: 116460, dayHours: 10.7, gravity: 9.0, tempC: -140, tiltDeg: 26.7, fact: 'Muz va tosh bo‘laklaridan iborat yorqin halqalari bilan mashhur. O‘rtacha zichligi suvnikidan kam.', ring: true },
  { id: 'uran', name: 'Uran', color: '#8FD3DE', size: 7.5, orbit: 336, periodDays: 30688.5, distanceAU: 19.2, diameterKm: 50724, dayHours: -17.2, gravity: 8.7, tempC: -195, tiltDeg: 97.8, fact: 'Aylanish o‘qi orbita tekisligiga deyarli yotib qolgan, shuning uchun go‘yo “yonboshlab” aylanadi.' },
  { id: 'neptun', name: 'Neptun', color: '#4F6BE8', size: 7.3, orbit: 380, periodDays: 60182, distanceAU: 30.07, diameterKm: 49244, dayHours: 16.1, gravity: 11.0, tempC: -200, tiltDeg: 28.3, fact: 'Quyoshdan eng uzoq sayyora. Uning mavjudligi kuzatishdan oldin matematik hisob-kitob yordamida bashorat qilingan.' },
]
