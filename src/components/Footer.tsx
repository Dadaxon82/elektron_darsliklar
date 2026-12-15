import { Pause, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMotionPref } from '../hooks/motion'
import { t } from '../i18n'
import { bookLabel, bookPath, getTextbooks } from '../services/content'
import { Logo } from './Logo'

const cols = () => [
  {
    title: t('Imkoniyatlar'),
    links: [
      { to: '/laboratoriya', label: t('Virtual laboratoriya') },
      { to: '/testlar', label: t('Testlar') },
      { to: '/masalalar', label: t('Masalalar') },
      { to: '/resurslar#formulalar', label: t('Formulalar') },
      { to: '/natijalar', label: t('Natijalarim') },
    ],
  },
  {
    title: t('Platforma'),
    links: [
      { to: '/biz-haqimizda', label: t('Biz haqimizda') },
      { to: '/boglanish', label: t('Bog‘lanish') },
      { to: '/yordam', label: t('Yordam') },
    ],
  },
]

export function Footer() {
  const { paused, toggle } = useMotionPref()
  return (
    <footer className="mt-16 border-t border-line">
      <div className="container-x grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col items-start gap-5">
          <Logo />
          <p className="max-w-[32ch] text-[16px] leading-relaxed text-ink-2">
            {t('6–11-sinflar uchun fizika va 11-sinf uchun astronomiya bo‘yicha interaktiv elektron darsliklar.')}
          </p>
        </div>
        <nav aria-label={t('Darsliklar')}>
          <p className="mb-4 text-[15px] font-medium">{t('Darsliklar')}</p>
          <ul className="space-y-3">
            {getTextbooks().map((b) => (
              <li key={b.id}>
                <Link to={bookPath(b)} className="text-[15px] text-ink-2 transition-colors hover:text-ink">{bookLabel(b)}</Link>
              </li>
            ))}
          </ul>
        </nav>
        {cols().map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="mb-4 text-[15px] font-medium">{c.title}</p>
            <ul className="space-y-3">
              {c.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-[15px] text-ink-2 transition-colors hover:text-ink">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container-x flex flex-col gap-4 border-t border-line py-8 text-[14px] text-ink-3 sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Elektron Darslik. {t('Barcha huquqlar himoyalangan.')}</p>
        <button type="button" onClick={toggle} className="inline-flex items-center gap-2 self-start rounded-full transition-colors hover:text-ink sm:self-auto">
          {paused ? <Play size={14} /> : <Pause size={14} />}
          {paused ? t('Animatsiyalarni yoqish') : t('Animatsiyalarni to‘xtatish')}
        </button>
      </div>
      {/* giant wordmark, Antigravity-style closing gesture */}
      <div className="overflow-hidden" aria-hidden="true">
        <p className="container-x select-none whitespace-nowrap pb-4 text-[clamp(56px,13.2vw,210px)] font-[420] leading-[0.9] tracking-[-0.05em] text-ink">
          Elektron Darslik
        </p>
      </div>
    </footer>
  )
}
