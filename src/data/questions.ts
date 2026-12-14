import type { Problem, Question } from './types'

// NAMUNA: sample questions written for this prototype, not taken from official tests.
// Math inside $...$ is rendered with KaTeX.

export const questions: Question[] = [
  // 6-sinf
  { id: 'q6-1', bookId: 'fizika-6', lessonId: 'fizika-nimani-organadi', q: 'Quyidagilardan qaysi biri issiqlik hodisasi?', options: ['Chaqmoq chaqishi', 'Muzning erishi', 'Aks-sado', 'Kamalak'], answer: 1, explain: 'Erish — moddaning issiqlik olib qattiq holatdan suyuq holatga o‘tishi, ya’ni issiqlik hodisasi.' },
  { id: 'q6-2', bookId: 'fizika-6', lessonId: 'fizika-nimani-organadi', q: '“Fizika” so‘zi qaysi tildan olingan va nimani anglatadi?', options: ['Lotincha, “o‘lchash”', 'Yunoncha, “tabiat”', 'Arabcha, “bilim”', 'Yunoncha, “harakat”'], answer: 1, explain: 'Yunoncha “physis” so‘zi “tabiat” degan ma’noni bildiradi.' },
  { id: 'q6-3', bookId: 'fizika-6', lessonId: 'fizika-nimani-organadi', q: 'Velosipedchi 20 s da 100 m yo‘l bosdi. Uning tezligi qancha?', options: ['2 m/s', '5 m/s', '20 m/s', '2000 m/s'], answer: 1, explain: '$v = s/t = 100\\,\\text{m} / 20\\,\\text{s} = 5$ m/s.' },
  { id: 'q6-4', bookId: 'fizika-6', lessonId: 'fizik-kattaliklar', q: 'SI tizimida massaning asosiy birligi qaysi?', options: ['Gramm', 'Tonna', 'Kilogramm', 'Nyuton'], answer: 2, explain: 'Xalqaro birliklar tizimida massa kilogrammda (kg) o‘lchanadi. Nyuton — kuch birligi.' },
  { id: 'q6-5', bookId: 'fizika-6', lessonId: 'fizik-kattaliklar', q: '2,5 km necha metrga teng?', options: ['25 m', '250 m', '2500 m', '25 000 m'], answer: 2, explain: '1 km = 1000 m, demak 2,5 km = 2500 m.' },
  // 7-sinf
  { id: 'q7-1', bookId: 'fizika-7', lessonId: 'ogirlik-kuchi', q: 'Kuchning SI tizimidagi birligi qaysi?', options: ['Joul', 'Nyuton', 'Vatt', 'Paskal'], answer: 1, explain: 'Kuch nyutonda (N) o‘lchanadi.' },
  { id: 'q7-2', bookId: 'fizika-7', lessonId: 'ogirlik-kuchi', q: 'Massasi 3 kg bo‘lgan jismga ta’sir etuvchi og‘irlik kuchi taxminan qancha? ($g \\approx 10$ N/kg)', options: ['0,3 N', '3 N', '13 N', '30 N'], answer: 3, explain: '$F = mg = 3 \\cdot 10 = 30$ N.' },
  { id: 'q7-3', bookId: 'fizika-7', lessonId: 'ogirlik-kuchi', q: 'Og‘irlik kuchi qaysi tomonga yo‘nalgan?', options: ['Yuqoriga', 'Harakat yo‘nalishida', 'Yer markazi tomon', 'Gorizontal'], answer: 2, explain: 'Og‘irlik kuchi doim Yer markazi tomon, ya’ni vertikal pastga yo‘nalgan.' },
  { id: 'q7-4', bookId: 'fizika-7', lessonId: 'ogirlik-kuchi', q: 'Kuch qanday kattalik?', options: ['Skalyar', 'Vektor', 'O‘lchamsiz', 'Faqat musbat son'], answer: 1, explain: 'Kuchning son qiymati bilan birga yo‘nalishi ham bor, shuning uchun u vektor kattalik.' },
  // 8-sinf
  { id: 'q8-1', bookId: 'fizika-8', lessonId: 'om-qonuni', q: 'Kuchlanish 12 V, qarshilik 4 Ω bo‘lsa, tok kuchi qancha?', options: ['3 A', '8 A', '16 A', '48 A'], answer: 0, explain: '$I = U/R = 12/4 = 3$ A.' },
  { id: 'q8-2', bookId: 'fizika-8', lessonId: 'om-qonuni', q: 'Qarshilik o‘zgarmasa va kuchlanish 2 marta oshsa, tok kuchi qanday o‘zgaradi?', options: ['2 marta kamayadi', 'O‘zgarmaydi', '2 marta oshadi', '4 marta oshadi'], answer: 2, explain: 'Om qonuniga ko‘ra tok kuchi kuchlanishga to‘g‘ri proporsional.' },
  { id: 'q8-3', bookId: 'fizika-8', lessonId: 'om-qonuni', q: 'Elektr qarshilik birligi qaysi?', options: ['Amper', 'Volt', 'Om', 'Kulon'], answer: 2, explain: 'Qarshilik omda (Ω) o‘lchanadi.' },
  { id: 'q8-4', bookId: 'fizika-8', lessonId: 'om-qonuni', q: 'Tok kuchi 2 A, qarshilik 5 Ω. Kuchlanish qancha?', options: ['2,5 V', '7 V', '10 V', '0,4 V'], answer: 2, explain: '$U = IR = 2 \\cdot 5 = 10$ V.' },
  // 9-sinf
  { id: 'q9-1', bookId: 'fizika-9', lessonId: 'issiqlik-miqdori', q: '1 kg suvni 10 K ga isitish uchun qancha issiqlik kerak? ($c = 4200$ J/(kg·K))', options: ['420 J', '4200 J', '42 000 J', '420 000 J'], answer: 2, explain: '$Q = cm\\Delta T = 4200 \\cdot 1 \\cdot 10 = 42\\,000$ J.' },
  { id: 'q9-2', bookId: 'fizika-9', lessonId: 'issiqlik-miqdori', q: 'Issiqlik miqdori qaysi birlikda o‘lchanadi?', options: ['Vatt', 'Joul', 'Kelvin', 'Paskal'], answer: 1, explain: 'Issiqlik miqdori — energiya, u joulda (J) o‘lchanadi.' },
  { id: 'q9-3', bookId: 'fizika-9', lessonId: 'issiqlik-miqdori', q: 'Harorat 20 °C dan 50 °C gacha ko‘tarildi. ΔT necha kelvin?', options: ['30 K', '70 K', '303 K', '323 K'], answer: 0, explain: 'Harorat farqi Selsiy va Kelvin shkalalarida bir xil: 50 − 20 = 30 K.' },
  // 10-sinf
  { id: 'q10-1', bookId: 'fizika-10', lessonId: 'matematik-mayatnik', q: 'Matematik mayatnik ipi 4 marta uzaytirilsa, tebranish davri qanday o‘zgaradi?', options: ['4 marta ortadi', '2 marta ortadi', 'O‘zgarmaydi', '2 marta kamayadi'], answer: 1, explain: '$T \\sim \\sqrt{l}$, demak $\\sqrt{4} = 2$ marta ortadi.' },
  { id: 'q10-2', bookId: 'fizika-10', lessonId: 'matematik-mayatnik', q: 'Kichik tebranishlarda matematik mayatnik davri nimaga bog‘liq emas?', options: ['Ip uzunligiga', 'Erkin tushish tezlanishiga', 'Yuk massasiga', 'Sayyoraga'], answer: 2, explain: '$T = 2\\pi\\sqrt{l/g}$ formulasida massa qatnashmaydi.' },
  { id: 'q10-3', bookId: 'fizika-10', lessonId: 'nyuton-ikkinchi', q: '2 kg massali jismga 10 N kuch ta’sir qilsa, tezlanish qancha?', options: ['0,2 m/s²', '5 m/s²', '12 m/s²', '20 m/s²'], answer: 1, explain: '$a = F/m = 10/2 = 5$ m/s².' },
  // 11-sinf
  { id: 'q11-1', bookId: 'fizika-11', lessonId: 'massa-energiya', q: '$E = mc^2$ formulasida $c$ nimani bildiradi?', options: ['Tovush tezligi', 'Vakuumdagi yorug‘lik tezligi', 'Issiqlik sig‘imi', 'Plank doimiysi'], answer: 1, explain: '$c \\approx 3\\cdot10^8$ m/s — vakuumda yorug‘lik tezligi.' },
  { id: 'q11-2', bookId: 'fizika-11', lessonId: 'foton', q: 'Foton chastotasi 2 marta oshsa, uning energiyasi-chi?', options: ['2 marta kamayadi', 'O‘zgarmaydi', '2 marta oshadi', '4 marta oshadi'], answer: 2, explain: '$E = h\\nu$ — energiya chastotaga to‘g‘ri proporsional.' },
  { id: 'q11-3', bookId: 'fizika-11', lessonId: 'massa-energiya', q: '1 g massaga mos keladigan tinchlik energiyasi qancha?', options: ['$9\\cdot10^{10}$ J', '$9\\cdot10^{13}$ J', '$3\\cdot10^{8}$ J', '$9\\cdot10^{16}$ J'], answer: 1, explain: '$E = 10^{-3} \\cdot (3\\cdot10^8)^2 = 9\\cdot10^{13}$ J.' },
  // Astronomiya
  { id: 'qa-1', bookId: 'astronomiya-11', lessonId: 'kepler', q: 'Keplerning I qonuniga ko‘ra sayyoralar orbitasi qanday shaklda?', options: ['Aylana', 'Ellips', 'Parabola', 'To‘g‘ri chiziq'], answer: 1, explain: 'Sayyoralar ellips bo‘ylab harakatlanadi, Quyosh ellips fokuslaridan birida joylashgan.' },
  { id: 'qa-2', bookId: 'astronomiya-11', lessonId: 'kepler', q: 'Sayyora Quyoshga yaqinlashganda uning tezligi qanday o‘zgaradi?', options: ['Kamayadi', 'Ortadi', 'O‘zgarmaydi', 'Nolga teng bo‘ladi'], answer: 1, explain: 'Keplerning II qonuniga ko‘ra teng vaqtlarda teng yuzalar chiziladi, shuning uchun yaqinda tezlik katta.' },
  { id: 'qa-3', bookId: 'astronomiya-11', lessonId: 'kepler', q: 'Orbitasining katta yarim o‘qi 4 a.b. bo‘lgan jismning aylanish davri qancha?', options: ['4 yil', '8 yil', '16 yil', '64 yil'], answer: 1, explain: '$T = \\sqrt{a^3} = \\sqrt{64} = 8$ yil.' },
  { id: 'qa-4', bookId: 'astronomiya-11', lessonId: 'kepler', q: '1 astronomik birlik taxminan nechaga teng?', options: ['150 ming km', '1,5 mln km', '150 mln km', '9,46 trln km'], answer: 2, explain: '1 a.b. — Yerdan Quyoshgacha bo‘lgan o‘rtacha masofa, taxminan 150 mln km.' },
]

export const problems: Problem[] = [
  {
    id: 'm6-1', bookId: 'fizika-6', title: 'Piyodaning tezligi',
    condition: 'Piyoda 30 minutda 2,4 km yo‘l bosdi. Uning o‘rtacha tezligini m/s da toping.',
    given: ['s = 2{,}4\\,\\text{km} = 2400\\,\\text{m}', 't = 30\\,\\text{min} = 1800\\,\\text{s}'],
    find: 'v — ?', formula: 'v = \\frac{s}{t}',
    steps: ['v = \\frac{2400\\,\\text{m}}{1800\\,\\text{s}}', 'v \\approx 1{,}33\\,\\frac{\\text{m}}{\\text{s}}'],
    answer: 'v ≈ 1,33 m/s',
  },
  {
    id: 'm7-1', bookId: 'fizika-7', title: 'Sumkaning og‘irligi',
    condition: 'Massasi 4,5 kg bo‘lgan sumkaga ta’sir etuvchi og‘irlik kuchini toping (g = 9,8 N/kg).',
    given: ['m = 4{,}5\\,\\text{kg}', 'g = 9{,}8\\,\\text{N/kg}'],
    find: 'F — ?', formula: 'F = mg',
    steps: ['F = 4{,}5 \\cdot 9{,}8', 'F = 44{,}1\\,\\text{N}'],
    answer: 'F = 44,1 N',
  },
  {
    id: 'm8-1', bookId: 'fizika-8', title: 'Lampa qarshiligi',
    condition: '220 V kuchlanishga ulangan lampadan 0,5 A tok o‘tmoqda. Lampa spiralining qarshiligini toping.',
    given: ['U = 220\\,\\text{V}', 'I = 0{,}5\\,\\text{A}'],
    find: 'R — ?', formula: 'R = \\frac{U}{I}',
    steps: ['R = \\frac{220\\,\\text{V}}{0{,}5\\,\\text{A}}', 'R = 440\\,\\Omega'],
    answer: 'R = 440 Ω',
  },
  {
    id: 'm9-1', bookId: 'fizika-9', title: 'Choynakdagi suv',
    condition: 'Choynakdagi 1,5 kg suvni 20 °C dan 100 °C gacha isitish uchun qancha issiqlik miqdori kerak? Suvning solishtirma issiqlik sig‘imi 4200 J/(kg·K).',
    given: ['m = 1{,}5\\,\\text{kg}', 'c = 4200\\,\\tfrac{\\text{J}}{\\text{kg}\\cdot\\text{K}}', '\\Delta T = 100 - 20 = 80\\,\\text{K}'],
    find: 'Q — ?', formula: 'Q = cm\\Delta T',
    steps: ['Q = 4200 \\cdot 1{,}5 \\cdot 80', 'Q = 504\\,000\\,\\text{J} = 504\\,\\text{kJ}'],
    answer: 'Q = 504 kJ',
  },
  {
    id: 'm10-1', bookId: 'fizika-10', title: 'Soat mayatnigi',
    condition: 'Tebranish davri 1 s bo‘lgan matematik mayatnik ipining uzunligini toping (g = 9,8 m/s²).',
    given: ['T = 1\\,\\text{s}', 'g = 9{,}8\\,\\text{m/s}^2'],
    find: 'l — ?', formula: 'T = 2\\pi\\sqrt{\\frac{l}{g}} \\;\\Rightarrow\\; l = \\frac{gT^2}{4\\pi^2}',
    steps: ['l = \\frac{9{,}8 \\cdot 1^2}{4 \\cdot 3{,}14^2}', 'l \\approx 0{,}25\\,\\text{m}'],
    answer: 'l ≈ 25 sm',
  },
  {
    id: 'm11-1', bookId: 'fizika-11', title: 'Massa defekti',
    condition: 'Yadro reaksiyasida massa 0,002 g ga kamaydi. Qancha energiya ajralgan?',
    given: ['\\Delta m = 0{,}002\\,\\text{g} = 2\\cdot10^{-6}\\,\\text{kg}', 'c = 3\\cdot10^8\\,\\text{m/s}'],
    find: 'E — ?', formula: 'E = \\Delta m\\, c^2',
    steps: ['E = 2\\cdot10^{-6} \\cdot (3\\cdot10^8)^2', 'E = 1{,}8\\cdot10^{11}\\,\\text{J}'],
    answer: 'E = 1,8·10¹¹ J',
  },
  {
    id: 'ma-1', bookId: 'astronomiya-11', title: 'Mars yili',
    condition: 'Mars orbitasining katta yarim o‘qi 1,52 a.b. Marsning Quyosh atrofida aylanish davrini Yer yillarida toping.',
    given: ['a = 1{,}52\\,\\text{a.b.}'],
    find: 'T — ?', formula: 'T^2 = a^3',
    steps: ['T = \\sqrt{1{,}52^3} = \\sqrt{3{,}51}', 'T \\approx 1{,}87\\,\\text{yil}'],
    answer: 'T ≈ 1,87 yil (≈ 687 kun)',
  },
]
