import { Link } from 'react-router-dom'
import { Reveal } from '../components/Reveal'
import { t } from '../i18n'

const pages: Record<string, { title: string; body: string[] }> = {
  'biz-haqimizda': {
    title: 'Biz haqimizda',
    body: [
      'Elektron Darslik — 6–11-sinf o‘quvchilari uchun fizika va 11-sinf uchun astronomiya bo‘yicha interaktiv o‘quv platformasi.',
      'Maqsadimiz — murakkab qonunlarni tajriba, vizual tushuntirish va amaliy mashqlar orqali tushunarli qilish.',
      'Platforma hozir namunaviy (prototip) bosqichida. Saytdagi mavzular va savollar namuna sifatida yozilgan, rasmiy darslik matni emas.',
    ],
  },
  boglanish: {
    title: 'Bog‘lanish',
    body: ['Aloqa ma’lumotlari tez orada qo‘shiladi. Hozircha takliflaringizni loyiha repozitoriysidagi “Issues” bo‘limi orqali yuborishingiz mumkin.'],
  },
  yordam: {
    title: 'Yordam',
    body: [
      'Darslikni tanlang, mavzuni oching va “Nazariya”, “Animatsiya”, “Masalalar”, “Testlar” bo‘limlari orasida almashing.',
      'O‘qish jarayoni, saqlangan mavzular va test natijalari shu brauzerning xotirasida (localStorage) saqlanadi. Boshqa qurilmada ular ko‘rinmaydi.',
      'Animatsiyalarni pastki qismdagi “Animatsiyalarni to‘xtatish” tugmasi orqali o‘chirishingiz mumkin.',
    ],
  },
  kirish: {
    title: 'Kirish',
    body: [
      'Shaxsiy kabinet hali ishga tushirilmagan: u server (backend) qismi tayyor bo‘lgach qo‘shiladi.',
      'Hozircha ro‘yxatdan o‘tish shart emas — barcha darslar ochiq, o‘qish jarayoningiz esa shu brauzerda saqlanadi.',
    ],
  },
}

export default function InfoPage({ slug }: { slug: keyof typeof pages }) {
  const p = pages[slug]
  return (
    <div className="container-x py-16 sm:py-28">
      <Reveal>
        <h1 className="display text-[clamp(44px,6.4vw,88px)]">{t(p.title)}</h1>
        <div className="mt-10 max-w-[60ch] space-y-5 text-[19px] leading-relaxed text-ink-2 sm:text-[21px]">
          {p.body.map((x) => <p key={x}>{t(x)}</p>)}
        </div>
        {slug === 'boglanish' && (
          <a href="https://github.com/Dadaxon82/elektron_darsliklar/issues" target="_blank" rel="noreferrer" className="btn btn-dark btn-lg mt-10">{t('Taklif yuborish')} <span className="arrow">→</span></a>
        )}
        {slug === 'kirish' && <Link to="/#darsliklar" className="btn btn-dark btn-lg mt-10">{t('Darsliklarni ko‘rish')} <span className="arrow">→</span></Link>}
      </Reveal>
    </div>
  )
}
