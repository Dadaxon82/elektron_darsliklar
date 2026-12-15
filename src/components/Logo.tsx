import { Link } from 'react-router-dom'
import { t } from '../i18n'

/** Original mark: open book + orbital ellipse + electron (multicolour accent). */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M6.5 22.5c3.1-1.6 6.3-1.6 9.5 0 3.2-1.6 6.4-1.6 9.5 0V10.2c-3.1-1.6-6.3-1.6-9.5 0-3.2-1.6-6.4-1.6-9.5 0z"
        stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"
      />
      <path d="M16 10.2v12.3" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="16" cy="16" rx="14" ry="5.4" transform="rotate(-24 16 16)" stroke="url(#lg)" strokeWidth="1.6" />
      <circle cx="27.4" cy="9.6" r="2.3" fill="#356BFF" />
      <defs>
        <linearGradient id="lg" x1="2" y1="22" x2="30" y2="10" gradientUnits="userSpaceOnUse">
          <stop stopColor="#356BFF" />
          <stop offset=".35" stopColor="#8756E8" />
          <stop offset=".65" stopColor="#FF4949" />
          <stop offset="1" stopColor="#FABC28" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2.5 rounded-full text-ink ${className}`} aria-label={`Elektron Darslik — ${t('bosh sahifa')}`}>
      <LogoMark />
      <span className="text-[19px] font-[480] tracking-[-0.02em]">Elektron Darslik</span>
    </Link>
  )
}
