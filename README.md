# Elektron Darslik

Maktab o‘quvchilari uchun xalqaro talablar asosida elektron darslik: 6–11-sinflar uchun **fizika** va 11-sinf uchun **astronomiya** bo‘yicha interaktiv o‘quv platformasi.

**Jonli ko‘rinish:** https://dadaxon82.github.io/elektron_darsliklar/

> Saytdagi boblar, mavzular, test savollari va masalalar — **namuna** (prototip uchun yozilgan). Ular rasmiy darslik matni emas. Haqiqiy darslik materiallari quyidagi repozitoriylarga yuklangach, ularni `src/data/` fayllariga ko‘chirish kerak.

| Darslik | Sayt | Repozitoriy |
|---|---|---|
| 6-sinf Fizika (Tabiiy fanlar) | https://dadaxon82.github.io/6-Fizika/ | https://github.com/Dadaxon82/6-Fizika |
| 7-sinf Fizika | https://dadaxon82.github.io/7-Fizika/ | https://github.com/Dadaxon82/7-Fizika |
| 8-sinf Fizika | https://dadaxon82.github.io/8-Fizika/ | https://github.com/Dadaxon82/8-Fizika |
| 9-sinf Fizika | https://dadaxon82.github.io/9-Fizika/ | https://github.com/Dadaxon82/9-Fizika |
| 10-sinf Fizika | https://dadaxon82.github.io/10-Fizika/ | https://github.com/Dadaxon82/10-Fizika |
| 11-sinf Fizika | https://dadaxon82.github.io/11-Fizika/ | https://github.com/Dadaxon82/11-Fizika |
| 11-sinf Astronomiya | https://dadaxon82.github.io/11-Astranomiya/ | https://github.com/Dadaxon82/11-Astranomiya |

## Darslik saytlarini ulash

Har bir darslik o‘z repozitoriysida alohida sayt sifatida yuritiladi. Asosiy sayt ularni shunday birlashtiradi:

- Repozitoriy nomlari faqat bitta joyda: `src/data/sites.ts`. Yangi darslik qo‘shish yoki nomni o‘zgartirish uchun shu faylni tahrirlang.
- `npm run sync` har bir darslik reposidagi `index.html` dan mundarijani (boblar, mavzular, qo‘shimcha sahifalar) o‘qib, `src/data/generated/sites.json` ga yozadi. Mundarija darslik saytidagi yozuvda (yangi alifbo: Ö, Ğ, Ş, Ç) o‘zgarishsiz olinadi; rus va ingliz tilida ham mavzu nomlari o‘zbekcha qoladi.
- GitHub Actions har push’da va har kuni soat 06:00 da (Toshkent vaqti) `sync` ni ishga tushirib, saytni qayta joylaydi. Shuning uchun darslik saytiga kiritilgan yangi mavzular bir kun ichida asosiy saytda paydo bo‘ladi. Darhol yangilash uchun Actions bo‘limida “Run workflow” tugmasini bosing.
- Sayti hali yo‘q darslik “Sayt tayyorlanmoqda” deb ko‘rsatiladi va namuna darslar ochiladi. Repo vaqtincha o‘qilmasa, oldingi mundarija saqlanib qoladi.
- Mundarija olinishi uchun darslik sayti `index.html` da 6-Fizika va 7-Fizika’dagi tuzilmani saqlashi kerak: `id="mavzular"` bo‘limi, `h3.mod-h` bob sarlavhalari va `a.card[href="mavzuN.html"]` mavzu kartalari.

## Texnologiyalar

React 19 · TypeScript · Vite · Tailwind CSS 4 · Motion (Framer Motion) · KaTeX · Lucide · Three.js · HTML5 Canvas · Google Sans Flex shrifti (OFL litsenziyasi, `@fontsource`).

Bosh sahifadagi formulalar maydoni haqiqiy KaTeX formulalari va SVG chizmalaridan iborat DOM qatlami (video yoki tayyor animatsiya emas). Ikonka to‘lqini va laboratoriya simulyatsiyalari Canvas 2D bilan chizilgan.

Quyosh sistemasi Three.js bilan uch o‘lchamli (`src/sims/Solar3DScene.ts`). Modul sahifada bo‘limga yaqinlashilganda alohida yuklanadi; WebGL bo‘lmasa avvalgi 2D model ko‘rsatiladi.

**Teksturalar:** barcha sayyora teksturalari kodda protsedura usulida chiziladi (`src/sims/solarTextures.ts`, Web Worker ichida). Uchinchi tomon rasmlari ishlatilmagan, shuning uchun litsenziya talabi yo‘q. Keyinchalik haqiqiy teksturalar qo‘shilsa, faqat ochiq litsenziyalilarini (masalan, NASA/JPL — jamoat mulki, Solar System Scope — CC BY 4.0) `public/` ga saqlang va mualliflikni shu yerda ko‘rsating.

**Mavzu:** yorug‘ va qorong‘i rejim navbardagi Quyosh/Oy tugmasi bilan almashtiriladi, `localStorage` da saqlanadi va birinchi kirishda tizim sozlamasi (`prefers-color-scheme`) olinadi. Ranglar `src/index.css` dagi tokenlar orqali; `index.html` dagi kichik skript mavzuni sahifa chizilishidan oldin qo‘yadi.

## O‘rnatish va ishga tushirish

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # dist/ papkaga tayyor sayt
npm run preview   # tayyor saytni lokal ko‘rish
```

Node.js 20 yoki undan yangi versiya kerak. `main` tarmog‘iga har bir push GitHub Actions orqali saytni GitHub Pages’ga avtomatik joylaydi (`.github/workflows/deploy.yml`).

## Papka tuzilmasi

```
src/
  data/            O‘quv kontenti (UI’dan alohida)
    types.ts         Ma’lumot modellari: Textbook, Chapter, Lesson, Question, Problem
    textbooks.ts     7 ta darslik, boblar, mavzular, dars matnlari
    questions.ts     Test savollari va masalalar
    planets.ts       Sayyoralar ma’lumoti
  services/
    content.ts       Kontentni o‘qish qatlami (kelajakda API bilan almashtiriladi)
    storage.ts       localStorage: o‘qish jarayoni, xatcho‘plar, test natijalari, sozlamalar
  i18n/uz.ts       Interfeys matnlari (ru/en keyin qo‘shiladi)
  hooks/motion.tsx Animatsiyani to‘xtatish, prefers-reduced-motion
  components/      Navbar, AnnouncementBar, HeroSection, FormulaField, AnimatedIconWave,
                   PlatformIntroduction, TextbookCollection, TextbookCard, BookCover,
                   ChapterAccordion, LessonReader, FormulaRenderer, QuizEngine, ProblemSolver,
                   AstronomyShowcase, LabPreview, SearchModal, Footer
  sims/            Pendulum, Ohm, Refraction, Spring, Wave, SolarSystem (2D), SolarExplorer + Solar3DScene (3D)
                   va umumiy boshqaruv elementlari
  hooks/theme.ts   Yorug‘/qorong‘i mavzu
  pages/           Home, TextbookPage, LessonPage, LabPage, TestsPage, ProblemsPage, ResourcesPage
```

## Marshrutlar

- `/` — bosh sahifa
- `/darsliklar/fizika/6` … `/darsliklar/fizika/11`, `/darsliklar/astronomiya/11` — darslik sahifasi
- `/darsliklar/fizika/8/om-qonuni` — dars o‘quvchisi
- `/laboratoriya`, `/testlar`, `/masalalar`, `/resurslar`, `/natijalar`

## Darslik PDF faylini qo‘shish

1. PDF’ni darslik repozitoriysiga yuklang, masalan `6-Fizika/6-sinf-fizika.pdf`.
2. `src/data/textbooks.ts` da shu darslikka `pdf` maydonini qo‘shing:
   ```ts
   pdf: 'https://raw.githubusercontent.com/Dadaxon82/6-Fizika/main/6-sinf-fizika.pdf',
   ```
   Yoki faylni shu loyihaning `public/pdf/` papkasiga qo‘yib, `pdf: import.meta.env.BASE_URL + 'pdf/6-sinf-fizika.pdf'` deb yozing.
3. Darslik sahifasida “PDF’ni ko‘rish” va “Yuklab olish” tugmalari avtomatik paydo bo‘ladi.

Eslatma: GitHub `raw` havolalari PDF’ni brauzer ichida ochmasligi mumkin (yuklab oladi). Ichki ko‘rish uchun `public/pdf/` varianti ishonchliroq.

## Tillar va alifbo

- Sayt uch tilda: **o‘zbekcha** (2026-yilgi yangi lotin alifbosi: Ö, Ğ, Ş, Ç — darslik saytlari bilan bir xil), **ruscha** va **inglizcha**. Til navbardagi “UZ/RU/EN” tugmasi (telefonda — menyu) orqali almashtiriladi va brauzerda eslab qolinadi.
- Kodda va `src/data/` da o‘zbekcha matnlar odatdagi yozuvda (O‘, G‘, Sh, Ch) saqlanadi va ekranga chiqishda `src/i18n/alphabet.ts` orqali yangi alifboga o‘giriladi (darslik generatoridagi `gen/alifbo.py` qoidalari bilan bir xil). Formulalar (`$...$`) o‘zgartirilmaydi.
- Ruscha va inglizcha tarjimalar `src/i18n/ru.ts` va `src/i18n/en.ts` da: kalit — o‘zbekcha asl matn, qiymat — tarjima. Tarjimasi yo‘q matn o‘zbekcha ko‘rsatiladi.
- Yangi matn qo‘shganda `npm run i18n` qaysi tarjimalar yetishmayotganini ko‘rsatadi (`npm test` ham ro‘yxatni chiqaradi, lekin saytni joylashni to‘xtatmaydi).

## Kontentni yangilash

Barcha kontent `src/data/` papkasida, komponentlar ichida emas.

- **Bob/mavzu qo‘shish:** `textbooks.ts` dagi `chapters[].lessons[]` ga `{ id, title }` qo‘shing. `blocks` bo‘lmasa, mavzu “Tez orada” deb ko‘rsatiladi.
- **Dars matni:** `blocks` massivi: `p` (matn, ichida `$formula$`, `**qalin**`, `*kursiv*`), `h` (sarlavha), `f` (alohida formula, KaTeX), `list`, `note`, `example` (berilgan / topish kerak / yechish / javob).
- **Formulalar paneli:** `formulas: [{ tex, label }]`.
- **Video:** `video: 'YouTube-ID'`.
- **Animatsiya:** `animation: 'pendulum' | 'ohm' | 'refraction' | 'spring' | 'wave' | 'solar'`.
- **Test savollari:** `questions.ts` — `bookId`, `lessonId`, 4 ta variant, `answer` (0–3), `explain`.
- **Masalalar:** `questions.ts` dagi `problems` — shart, berilgan, topish kerak, formula, yechish, javob.

## Bajarilgan imkoniyatlar

- Sticky navbar, “Darsliklar” dropdown (klaviatura bilan), mobil hamburger menyu, til tanlagich (O‘zbekcha / Русский / English, tanlov eslab qolinadi)
- Yopiladigan e’lon paneli
- Hero: interaktiv zarrachalar maydoni (sichqonchaga reaksiya, parallaks, skroll, ekrandan tashqarida to‘xtaydi, sekin qurilmalarda zarrachalar soni kamayadi)
- Sinusoida bo‘ylab harakatlanuvchi ilmiy ikonkalar lentasi (hover’da sekinlashadi, tooltip, bosilganda tegishli mavzuga o‘tadi)
- Skroll bilan ochiladigan matn, 7 ta 3D darslik muqovasi, fan bo‘yicha filtr
- Darslik sahifasi: mundarija (akkordeon), qidiruv, o‘zlashtirish darajasi, xatcho‘plar, davom ettirish, PDF ko‘rish/yuklash (fayl bo‘lsa), repozitoriy havolasi
- Dars o‘quvchisi: 3 ustunli tartib, Nazariya / Videodars / Animatsiya / Masalalar / Testlar, shrift o‘lchami, qorong‘i rejim, to‘liq ekran, oldingi/keyingi mavzu, o‘qilgan joydan davom ettirish
- Virtual laboratoriya: matematik mayatnik (RK4, aniq tenglama), Om qonuni, yorug‘lik sinishi (to‘liq ichki qaytish bilan), prujinali tebranish (x(t) grafigi bilan), to‘lqin harakati (ko‘ndalang va bo‘ylama), Quyosh sistemasi
- “Natijalarim” sahifasi (`/natijalar`): darsliklar bo‘yicha o‘zlashtirish, test natijalari, saqlangan mavzular
- Testlar: fan/sinf/mavzu tanlash, taymer, navigatsiya, natija va izohlar, qayta urinish
- Masalalar: bosqichma-bosqich yechimlar
- Astronomiya bloki: sayyorani tanlash, kamera o‘tishlari, ma’lumotlar
- Umumiy qidiruv (Ctrl/Cmd + K), animatsiyalarni to‘xtatish tugmasi, `prefers-reduced-motion`

## Keyingi bosqichlar (hali yo‘q)

- Rasmiy darslik matnlari va PDF fayllar (repozitoriylar hozircha bo‘sh)
- Server (backend), ro‘yxatdan o‘tish va shaxsiy kabinet — hozir “Kirish” faqat ma’lumot sahifasi, jarayon esa brauzerda saqlanadi
- Admin panel orqali kontent kiritish
- Darslik saytlarining (mundarijaning) rus va ingliz tilidagi versiyasi
- Videodarslar
