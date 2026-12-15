import { repoUrl, textbookRepos } from './sites'
import type { Textbook } from './types'

// NAMUNA: chapter and lesson titles below are illustrative samples written for this prototype.
// They are NOT the official curriculum. Replace them with the real textbook content (see README).

const repo = (id: string) => repoUrl(textbookRepos[id])

export const textbooks: Textbook[] = [
  {
    id: 'fizika-6',
    subject: 'fizika',
    grade: 6,
    title: 'Fizika',
    tagline: 'Harakat va o‘lchash',
    accent: '#356BFF',
    cover: 'measure',
    repo: repo('fizika-6'),
    chapters: [
      {
        id: 'b1',
        title: 'I BOB. FIZIK HODISALAR',
        lessons: [
          {
            id: 'fizika-nimani-organadi',
            title: '1-mavzu. Fizika nimani o‘rganadi?',
            formulas: [{ tex: 'v = \\dfrac{s}{t}', label: 'Tezlik' }],
            blocks: [
              { t: 'p', text: 'Atrofimizda har lahzada turli o‘zgarishlar ro‘y beradi: tosh pastga tushadi, muz eriydi, chaqmoq chaqadi, ko‘zgu yorug‘likni qaytaradi. Tabiatdagi bunday o‘zgarishlar **tabiat hodisalari** deyiladi.' },
              { t: 'p', text: '**Fizika** — tabiatdagi eng umumiy hodisalarni, moddaning tuzilishi va harakat qonunlarini o‘rganuvchi fan. “Fizika” so‘zi yunoncha *physis* — “tabiat” so‘zidan olingan.' },
              { t: 'h', text: 'Fizik hodisalar turlari' },
              {
                t: 'list',
                items: [
                  '**Mexanik hodisalar** — jismlarning harakati: velosipedning yurishi, mayatnikning tebranishi.',
                  '**Issiqlik hodisalari** — isish, sovish, erish, bug‘lanish.',
                  '**Elektr va magnit hodisalari** — chaqmoq, magnitning temirni tortishi.',
                  '**Yorug‘lik hodisalari** — soya hosil bo‘lishi, kamalak, ko‘zgudagi aks.',
                  '**Tovush hodisalari** — momaqaldiroq ovozi, aks-sado.',
                ],
              },
              { t: 'h', text: 'Fizika qanday o‘rganadi?' },
              { t: 'p', text: 'Fizik olimlar avval hodisani **kuzatadi**, so‘ng uni boshqariladigan sharoitda **tajriba** orqali tekshiradi. Tajriba natijalari o‘lchanadi va ular asosida **qonuniyat** — kattaliklar orasidagi bog‘lanish topiladi. Masalan, jism bosib o‘tgan yo‘l $s$ ni sarflangan vaqt $t$ ga bo‘lsak, harakat tezligi $v$ ni topamiz:' },
              { t: 'f', tex: 'v = \\frac{s}{t}', caption: 'Tekis harakat tezligi' },
              {
                t: 'example',
                title: 'Namunaviy misol',
                given: ['s = 100 m', 't = 20 s'],
                find: 'v — ?',
                steps: ['v = \\frac{s}{t}', 'v = \\frac{100\\,\\text{m}}{20\\,\\text{s}} = 5\\,\\frac{\\text{m}}{\\text{s}}'],
                answer: 'v = 5 m/s',
              },
              { t: 'note', text: 'Fizikada har bir xulosa tajriba bilan tasdiqlanishi kerak. Shuning uchun fizikani **eksperimental fan** deyishadi.' },
            ],
          },
          {
            id: 'fizik-kattaliklar',
            title: '2-mavzu. Fizik kattaliklar',
            formulas: [{ tex: '1\\,\\text{km} = 1000\\,\\text{m}', label: 'Uzunlik birliklari' }],
            blocks: [
              { t: 'p', text: 'Jism yoki hodisaning o‘lchash mumkin bo‘lgan xossasi **fizik kattalik** deyiladi. Uzunlik, massa, vaqt, harorat — fizik kattaliklarga misol.' },
              { t: 'p', text: 'Har bir kattalikning **son qiymati** va **o‘lchov birligi** bo‘ladi. Xalqaro birliklar tizimida (SI) uzunlik — metr (m), massa — kilogramm (kg), vaqt — sekund (s) bilan o‘lchanadi.' },
              { t: 'f', tex: '1\\,\\text{km} = 1000\\,\\text{m}, \\quad 1\\,\\text{m} = 100\\,\\text{sm}, \\quad 1\\,\\text{soat} = 3600\\,\\text{s}' },
              { t: 'note', text: 'Kattalikni yozganda birligini albatta ko‘rsating: “5” emas, “5 m”.' },
            ],
          },
          { id: 'olchash-asboblari', title: '3-mavzu. O‘lchash asboblari' },
        ],
      },
      {
        id: 'b2',
        title: 'II BOB. MEXANIK HARAKAT',
        lessons: [
          { id: 'mexanik-harakat', title: '4-mavzu. Mexanik harakat' },
          { id: 'tezlik', title: '5-mavzu. Harakat tezligi' },
        ],
      },
    ],
  },
  {
    id: 'fizika-7',
    subject: 'fizika',
    grade: 7,
    title: 'Fizika',
    tagline: 'Kuch va mexanik harakat',
    accent: '#34A853',
    cover: 'force',
    repo: repo('fizika-7'),
    chapters: [
      {
        id: 'b1',
        title: 'I BOB. KUCH',
        lessons: [
          {
            id: 'ogirlik-kuchi',
            title: '1-mavzu. Kuch. Og‘irlik kuchi',
            formulas: [
              { tex: 'F = mg', label: 'Og‘irlik kuchi' },
              { tex: 'g \\approx 9{,}8\\,\\tfrac{\\text{N}}{\\text{kg}}', label: 'Erkin tushish tezlanishi' },
            ],
            blocks: [
              { t: 'p', text: 'Bir jismning boshqa jismga ta’siri **kuch** bilan ifodalanadi. Kuch jismning tezligini o‘zgartirishi yoki uni deformatsiyalashi mumkin. Kuch $F$ harfi bilan belgilanadi va **nyuton** (N) da o‘lchanadi.' },
              { t: 'p', text: 'Kuch — **vektor kattalik**: uning son qiymati, yo‘nalishi va qo‘yilish nuqtasi bor. Chizmada kuch strelka bilan tasvirlanadi.' },
              { t: 'h', text: 'Og‘irlik kuchi' },
              { t: 'p', text: 'Yer barcha jismlarni o‘ziga tortadi. Yerning jismni tortish kuchi **og‘irlik kuchi** deyiladi va doim pastga — Yer markazi tomon yo‘nalgan:' },
              { t: 'f', tex: 'F = m g', caption: 'm — massa (kg), g ≈ 9,8 N/kg' },
              {
                t: 'example',
                title: 'Namunaviy misol',
                given: ['m = 5 kg', 'g ≈ 9,8 N/kg'],
                find: 'F — ?',
                steps: ['F = mg', 'F = 5\\,\\text{kg} \\cdot 9{,}8\\,\\tfrac{\\text{N}}{\\text{kg}} = 49\\,\\text{N}'],
                answer: 'F = 49 N',
              },
              { t: 'note', text: 'Masala yechishda ko‘pincha soddalashtirish uchun $g \\approx 10$ N/kg olinadi. Bu taxminiy qiymat ekanini unutmang.' },
            ],
          },
          { id: 'elastiklik-kuchi', title: '2-mavzu. Elastiklik kuchi' },
          { id: 'ishqalanish', title: '3-mavzu. Ishqalanish kuchi' },
        ],
      },
      {
        id: 'b2',
        title: 'II BOB. BOSIM',
        lessons: [
          { id: 'bosim', title: '4-mavzu. Qattiq jismlar bosimi' },
          { id: 'arximed', title: '5-mavzu. Arximed kuchi' },
        ],
      },
    ],
  },
  {
    id: 'fizika-8',
    subject: 'fizika',
    grade: 8,
    title: 'Fizika',
    tagline: 'Elektr va magnit maydon',
    accent: '#FF8B32',
    cover: 'field',
    repo: repo('fizika-8'),
    chapters: [
      {
        id: 'b1',
        title: 'I BOB. ELEKTR TOKI',
        lessons: [
          { id: 'elektr-zaryad', title: '1-mavzu. Elektr zaryad' },
          {
            id: 'om-qonuni',
            title: '2-mavzu. Zanjirning bir qismi uchun Om qonuni',
            animation: 'ohm',
            formulas: [
              { tex: 'I = \\dfrac{U}{R}', label: 'Om qonuni' },
              { tex: 'P = UI', label: 'Elektr quvvat' },
            ],
            blocks: [
              { t: 'p', text: 'Zaryadli zarralarning tartibli harakati **elektr toki** deyiladi. Tok kuchi $I$ amperda (A), kuchlanish $U$ voltda (V), qarshilik $R$ omda (Ω) o‘lchanadi.' },
              { t: 'p', text: 'Nemis fizigi Georg Om tajribalar asosida quyidagi qonunni aniqlagan: o‘tkazgichdagi tok kuchi uning uchlaridagi kuchlanishga to‘g‘ri, qarshiligiga esa teskari proporsional.' },
              { t: 'f', tex: 'I = \\frac{U}{R}', caption: 'Zanjirning bir qismi uchun Om qonuni' },
              { t: 'p', text: 'Demak, kuchlanish ikki marta oshsa, tok kuchi ham ikki marta oshadi. Qarshilik ikki marta oshsa, tok kuchi ikki marta kamayadi.' },
              {
                t: 'example',
                title: 'Namunaviy misol',
                given: ['U = 12 V', 'R = 4 Ω'],
                find: 'I — ?',
                steps: ['I = \\frac{U}{R}', 'I = \\frac{12\\,\\text{V}}{4\\,\\Omega} = 3\\,\\text{A}'],
                answer: 'I = 3 A',
              },
              { t: 'note', text: 'Om qonuni metall o‘tkazgichlar uchun harorat o‘zgarmaganda bajariladi. “Animatsiya” bo‘limida kuchlanish va qarshilikni o‘zgartirib, natijani o‘zingiz tekshiring.' },
            ],
          },
          { id: 'ketma-ket', title: '3-mavzu. O‘tkazgichlarni ketma-ket ulash' },
        ],
      },
      {
        id: 'b2',
        title: 'II BOB. MAGNIT MAYDON',
        lessons: [
          { id: 'doimiy-magnit', title: '4-mavzu. Doimiy magnitlar' },
          { id: 'tok-magnit', title: '5-mavzu. Tokning magnit maydoni' },
        ],
      },
    ],
  },
  {
    id: 'fizika-9',
    subject: 'fizika',
    grade: 9,
    title: 'Fizika',
    tagline: 'Molekulalar va issiqlik',
    accent: '#8756E8',
    cover: 'molecules',
    repo: repo('fizika-9'),
    chapters: [
      {
        id: 'b1',
        title: 'I BOB. ISSIQLIK HODISALARI',
        lessons: [
          { id: 'molekulalar', title: '1-mavzu. Molekulalarning issiqlik harakati' },
          {
            id: 'issiqlik-miqdori',
            title: '2-mavzu. Issiqlik miqdori',
            formulas: [{ tex: 'Q = cm\\Delta T', label: 'Issiqlik miqdori' }],
            blocks: [
              { t: 'p', text: 'Jism qizdirilganda uning molekulalari tezroq harakatlanadi va ichki energiyasi ortadi. Issiqlik uzatishda jism olgan yoki bergan energiya **issiqlik miqdori** deyiladi va $Q$ bilan belgilanib, joulda (J) o‘lchanadi.' },
              { t: 'f', tex: 'Q = c\\,m\\,\\Delta T', caption: 'c — solishtirma issiqlik sig‘imi, m — massa, ΔT — harorat o‘zgarishi' },
              { t: 'p', text: '**Solishtirma issiqlik sig‘imi** $c$ — 1 kg moddani 1 K ga isitish uchun zarur issiqlik miqdori. Suv uchun $c \\approx 4200$ J/(kg·K) — bu juda katta qiymat, shuning uchun dengizlar sekin isiydi va sekin soviydi.' },
              {
                t: 'example',
                title: 'Namunaviy misol',
                given: ['m = 2 kg', 'c = 4200 J/(kg·K)', 'ΔT = 30 K'],
                find: 'Q — ?',
                steps: ['Q = cm\\Delta T', 'Q = 4200 \\cdot 2 \\cdot 30 = 252\\,000\\,\\text{J} = 252\\,\\text{kJ}'],
                answer: 'Q = 252 kJ',
              },
              { t: 'note', text: 'Harorat o‘zgarishi Selsiy va Kelvin shkalalarida bir xil: 30 °C ga isish 30 K ga isish demakdir.' },
            ],
          },
          { id: 'erish', title: '3-mavzu. Erish va qotish' },
        ],
      },
    ],
  },
  {
    id: 'fizika-10',
    subject: 'fizika',
    grade: 10,
    title: 'Fizika',
    tagline: 'Mexanik tizimlar va tebranishlar',
    accent: '#1E40AF',
    cover: 'oscillation',
    repo: repo('fizika-10'),
    chapters: [
      {
        id: 'b1',
        title: 'I BOB. DINAMIKA',
        lessons: [
          {
            id: 'nyuton-ikkinchi',
            title: '1-mavzu. Nyutonning ikkinchi qonuni',
            formulas: [{ tex: '\\vec F = m\\vec a', label: 'Nyutonning II qonuni' }],
            blocks: [
              { t: 'p', text: 'Jismga ta’sir etuvchi kuchlarning teng ta’sir etuvchisi jismga tezlanish beradi. Tezlanish kuchga to‘g‘ri, massaga teskari proporsional:' },
              { t: 'f', tex: '\\vec a = \\frac{\\vec F}{m} \\quad \\Longleftrightarrow \\quad \\vec F = m\\vec a' },
              { t: 'p', text: 'Tezlanish yo‘nalishi doim teng ta’sir etuvchi kuch yo‘nalishi bilan mos keladi. Bu qonun inersial sanoq sistemalarida bajariladi.' },
              {
                t: 'example',
                title: 'Namunaviy misol',
                given: ['m = 1200 kg', 'a = 2 m/s²'],
                find: 'F — ?',
                steps: ['F = ma', 'F = 1200 \\cdot 2 = 2400\\,\\text{N}'],
                answer: 'F = 2,4 kN',
              },
            ],
          },
        ],
      },
      {
        id: 'b2',
        title: 'II BOB. MEXANIK TEBRANISHLAR',
        lessons: [
          {
            id: 'matematik-mayatnik',
            title: '2-mavzu. Matematik mayatnik',
            animation: 'pendulum',
            formulas: [
              { tex: 'T = 2\\pi\\sqrt{\\dfrac{l}{g}}', label: 'Mayatnik davri' },
              { tex: '\\nu = \\dfrac{1}{T}', label: 'Chastota' },
            ],
            blocks: [
              { t: 'p', text: 'Cho‘zilmaydigan, vaznsiz ipga osilgan moddiy nuqta **matematik mayatnik** deyiladi. Bu — real mayatnikning ideal modeli.' },
              { t: 'p', text: 'Kichik og‘ish burchaklarida (taxminan 10° gacha) mayatnik garmonik tebranadi va uning davri faqat ip uzunligi $l$ va erkin tushish tezlanishi $g$ ga bog‘liq:' },
              { t: 'f', tex: 'T = 2\\pi\\sqrt{\\frac{l}{g}}', caption: 'Gyuygens formulasi' },
              { t: 'p', text: 'E’tibor bering: davr yukning massasiga bog‘liq emas. Ipni 4 marta uzaytirsak, davr 2 marta ortadi.' },
              {
                t: 'example',
                title: 'Namunaviy misol',
                given: ['l = 1 m', 'g = 9,8 m/s²'],
                find: 'T — ?',
                steps: ['T = 2\\pi\\sqrt{\\frac{l}{g}}', 'T = 2 \\cdot 3{,}14 \\cdot \\sqrt{\\frac{1}{9{,}8}} \\approx 2{,}0\\,\\text{s}'],
                answer: 'T ≈ 2,0 s',
              },
              { t: 'note', text: 'Katta burchaklarda davr formuladagidan biroz uzunroq bo‘ladi. Virtual laboratoriyadagi model tebranish tenglamasini aniq yechadi, shuning uchun farqni o‘zingiz ko‘rishingiz mumkin.' },
            ],
          },
          { id: 'prujinali', title: '3-mavzu. Prujinali mayatnik', animation: 'spring' },
        ],
      },
    ],
  },
  {
    id: 'fizika-11',
    subject: 'fizika',
    grade: 11,
    title: 'Fizika',
    tagline: 'Atom va kvant fizikasi',
    accent: '#FF4949',
    cover: 'atom',
    repo: repo('fizika-11'),
    chapters: [
      {
        id: 'b1',
        title: 'I BOB. KVANT FIZIKASI',
        lessons: [
          {
            id: 'foton',
            title: '1-mavzu. Foton energiyasi',
            formulas: [{ tex: 'E = h\\nu', label: 'Foton energiyasi' }],
            blocks: [
              { t: 'p', text: 'Yorug‘lik uzluksiz to‘lqin bo‘lib qolmay, alohida energiya porsiyalari — **fotonlar** oqimi sifatida ham namoyon bo‘ladi. Foton energiyasi uning chastotasiga proporsional:' },
              { t: 'f', tex: 'E = h\\nu', caption: 'h ≈ 6,63·10⁻³⁴ J·s — Plank doimiysi' },
              {
                t: 'example',
                title: 'Namunaviy misol',
                given: ['ν = 6·10¹⁴ Hz', 'h = 6,63·10⁻³⁴ J·s'],
                find: 'E — ?',
                steps: ['E = h\\nu', 'E = 6{,}63\\cdot10^{-34} \\cdot 6\\cdot10^{14} \\approx 4{,}0\\cdot10^{-19}\\,\\text{J}'],
                answer: 'E ≈ 4,0·10⁻¹⁹ J',
              },
            ],
          },
        ],
      },
      {
        id: 'b2',
        title: 'II BOB. ATOM YADROSI',
        lessons: [
          {
            id: 'massa-energiya',
            title: '2-mavzu. Massa va energiyaning bog‘lanishi',
            formulas: [
              { tex: 'E = mc^2', label: 'Eynshteyn formulasi' },
              { tex: 'c \\approx 3\\cdot10^8\\,\\tfrac{\\text{m}}{\\text{s}}', label: 'Yorug‘lik tezligi' },
            ],
            blocks: [
              { t: 'p', text: 'Maxsus nisbiylik nazariyasiga ko‘ra, massaga ega har qanday jism **tinchlikdagi energiyaga** ega:' },
              { t: 'f', tex: 'E_0 = m c^2', caption: 'c ≈ 3·10⁸ m/s — vakuumda yorug‘lik tezligi' },
              { t: 'p', text: '$c^2$ juda katta son bo‘lgani uchun hatto kichik massaga ulkan energiya to‘g‘ri keladi. Yadro reaksiyalarida ajraladigan energiya aynan massa defekti — reaksiyadan keyingi massaning kamayishi bilan bog‘liq.' },
              {
                t: 'example',
                title: 'Namunaviy misol',
                given: ['m = 1 g = 10⁻³ kg', 'c = 3·10⁸ m/s'],
                find: 'E₀ — ?',
                steps: ['E_0 = mc^2', 'E_0 = 10^{-3} \\cdot (3\\cdot10^8)^2 = 9\\cdot10^{13}\\,\\text{J}'],
                answer: 'E₀ = 9·10¹³ J',
              },
              { t: 'note', text: 'Bu energiya taxminan 21 ming tonna trotil portlashiga teng. Biroq oddiy kimyoviy jarayonlarda massaning juda oz qismigina energiyaga aylanadi.' },
            ],
          },
          { id: 'radioaktivlik', title: '3-mavzu. Radioaktivlik' },
        ],
      },
    ],
  },
  {
    id: 'astronomiya-11',
    subject: 'astronomiya',
    grade: 11,
    title: 'Astronomiya',
    tagline: 'Sayyoralar, yulduzlar va orbitalar',
    accent: '#16234A',
    cover: 'cosmos',
    repo: repo('astronomiya-11'),
    chapters: [
      {
        id: 'b1',
        title: 'I BOB. QUYOSH SISTEMASI',
        lessons: [
          { id: 'osmon-sferasi', title: '1-mavzu. Osmon sferasi va yulduz turkumlari' },
          {
            id: 'kepler',
            title: '2-mavzu. Kepler qonunlari',
            animation: 'solar',
            formulas: [
              { tex: '\\dfrac{T_1^2}{T_2^2} = \\dfrac{a_1^3}{a_2^3}', label: 'Keplerning III qonuni' },
              { tex: 'T^2 = a^3', label: 'Yil va a.b. birliklarida' },
            ],
            blocks: [
              { t: 'p', text: 'XVII asr boshida Iogann Kepler Tixo Bragening uzoq yillik kuzatuvlari asosida sayyoralar harakatining uchta qonunini kashf etdi.' },
              {
                t: 'list',
                items: [
                  '**I qonun.** Har bir sayyora ellips bo‘ylab harakatlanadi, Quyosh esa shu ellipsning fokuslaridan birida joylashgan.',
                  '**II qonun.** Sayyoraning radius-vektori teng vaqtlar ichida teng yuzalar chizadi. Shuning uchun sayyora Quyoshga yaqinlashganda tezroq harakatlanadi.',
                  '**III qonun.** Sayyoralar aylanish davrlarining kvadratlari orbita katta yarim o‘qlarining kublari kabi nisbatda bo‘ladi.',
                ],
              },
              { t: 'f', tex: '\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}' },
              { t: 'p', text: 'Agar davr yillarda, masofa astronomik birliklarda (1 a.b. ≈ 150 mln km) olinsa, Quyosh atrofidagi sayyoralar uchun $T^2 = a^3$ bo‘ladi.' },
              {
                t: 'example',
                title: 'Namunaviy misol',
                given: ['a = 5,2 a.b. (Yupiter)'],
                find: 'T — ?',
                steps: ['T = \\sqrt{a^3}', 'T = \\sqrt{5{,}2^3} = \\sqrt{140{,}6} \\approx 11{,}9\\,\\text{yil}'],
                answer: 'T ≈ 11,9 yil',
              },
            ],
          },
          { id: 'sayyoralar', title: '3-mavzu. Quyosh sistemasi sayyoralari' },
        ],
      },
      {
        id: 'b2',
        title: 'II BOB. YULDUZLAR VA GALAKTIKALAR',
        lessons: [
          { id: 'yulduzlar', title: '4-mavzu. Yulduzlarning fizik tabiati' },
          { id: 'galaktikalar', title: '5-mavzu. Somon Yo‘li va galaktikalar' },
        ],
      },
    ],
  },
]
