import type { CoverArt, Textbook } from '../data/types'
import { t } from '../i18n'

const S = { fill: 'none', stroke: '#fff', strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

function Art({ kind }: { kind: CoverArt }) {
  switch (kind) {
    case 'measure':
      return (
        <g {...S}>
          {/* equal time intervals along a throw */}
          <path d="M30 330 Q150 130 270 330" strokeDasharray="2 7" opacity=".55" />
          {[0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => {
            const x = 30 + 240 * u
            const y = 330 - 400 * u * (1 - u)
            return <circle key={u} cx={x} cy={y} r={u === 0.6 ? 7 : 3.5} fill={u === 0.6 ? '#fff' : 'none'} />
          })}
          <circle cx="222" cy="140" r="34" opacity=".8" />
          <path d="M222 140 L222 116 M222 140 L238 150 M216 100h12" />
          <path d="M20 370h260" />
          {Array.from({ length: 27 }, (_, i) => (
            <path key={i} d={`M${20 + i * 10} 370v${i % 5 === 0 ? -14 : -7}`} opacity=".8" />
          ))}
        </g>
      )
    case 'force':
      return (
        <g {...S}>
          <path d="M20 360 L280 360 L280 230 Z" opacity=".8" />
          <g transform="rotate(-26.6 170 300)">
            <rect x="140" y="262" width="60" height="38" rx="4" />
            <path d="M200 281h62m-10-7 10 7-10 7" strokeWidth="2" />
            <path d="M140 281H96m10-7-10 7 10 7" opacity=".6" />
          </g>
          <path d="M163 296v58m-7-10 7 10 7-10" strokeWidth="2" opacity=".85" />
          <circle cx="80" cy="150" r="26" opacity=".5" />
          <path d="M80 176v40m-7-10 7 10 7-10" opacity=".5" />
        </g>
      )
    case 'field':
      return (
        <g {...S}>
          {[40, 70, 100, 135].map((r, i) => (
            <g key={r} opacity={0.85 - i * 0.15}>
              <path d={`M110 270 C 110 ${270 - r * 1.3}, 190 ${270 - r * 1.3}, 190 270`} />
              <path d={`M110 290 C 110 ${290 + r * 0.9}, 190 ${290 + r * 0.9}, 190 290`} />
            </g>
          ))}
          <rect x="84" y="268" width="66" height="24" rx="3" fill="#fff" fillOpacity=".95" />
          <rect x="150" y="268" width="66" height="24" rx="3" />
          <path d="M60 140 l18 -30 l-6 24 l16 0 l-18 30 l6 -24 z" opacity=".7" />
        </g>
      )
    case 'molecules': {
      const pts = [[70, 170], [150, 130], [230, 180], [110, 250], [200, 270], [80, 330], [160, 350], [250, 330]]
      return (
        <g {...S}>
          {pts.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={i % 3 === 0 ? 14 : 9} fill={i === 1 ? '#fff' : 'none'} />
              <path d={`M${x + 14} ${y - 6} l ${18 + (i % 3) * 6} ${-10 + (i % 4) * 5}`} opacity=".55" strokeDasharray="2 4" />
            </g>
          ))}
          <path d="M70 170 150 130 230 180M110 250 200 270" opacity=".35" />
        </g>
      )
    }
    case 'oscillation':
      return (
        <g {...S}>
          <path d="M40 110h220" />
          <path d="M150 110 L205 250" />
          <circle cx="210" cy="262" r="13" fill="#fff" />
          <path d="M150 110 L150 260" strokeDasharray="2 5" opacity=".5" />
          <path d="M95 250 Q150 290 205 250" opacity=".5" />
          <path d={Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${20 + i * 4.3} ${340 + 26 * Math.sin(i / 4.5)}`).join(' ')} opacity=".85" />
          <path d="M60 110v20 l-10 6 20 10 -20 10 20 10 -20 10 10 6v14" opacity=".6" />
          <rect x="46" y="206" width="28" height="20" rx="3" opacity=".6" />
        </g>
      )
    case 'atom':
      return (
        <g {...S}>
          {[0, 60, 120].map((a) => (
            <ellipse key={a} cx="150" cy="250" rx="110" ry="38" transform={`rotate(${a} 150 250)`} opacity=".85" />
          ))}
          <circle cx="150" cy="250" r="9" fill="#fff" />
          <circle cx="260" cy="250" r="5" fill="#fff" />
          <circle cx="95" cy="155" r="5" fill="#fff" />
          <path d="M30 120 q15 -20 30 0 t30 0 t30 0" opacity=".55" />
        </g>
      )
    case 'cosmos':
      return (
        <g {...S}>
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={(i * 97) % 290 + 5} cy={(i * 53) % 380 + 10} r={i % 7 === 0 ? 1.4 : 0.7} fill="#fff" stroke="none" opacity={0.35 + (i % 5) * 0.12} />
          ))}
          <ellipse cx="150" cy="270" rx="125" ry="40" opacity=".35" />
          <ellipse cx="150" cy="270" rx="85" ry="27" opacity=".5" />
          <circle cx="150" cy="270" r="14" fill="#FABC28" stroke="none" />
          <circle cx="235" cy="270" r="6" fill="#fff" stroke="none" />
          <circle cx="78" cy="160" r="22" opacity=".9" />
          <ellipse cx="78" cy="160" rx="40" ry="9" transform="rotate(-18 78 160)" opacity=".9" />
        </g>
      )
  }
}

/** Flat cover face (also used inside the 3D book). */
export function CoverFace({ book, className = '' }: { book: Textbook; className?: string }) {
  return (
    <div className={`palette-light relative h-full w-full overflow-hidden ${className}`} style={{ background: book.accent, containerType: 'inline-size' }}>
      <svg viewBox="0 0 300 400" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* keep artwork in the lower part so it never collides with the title */}
        <g transform={book.cover === 'cosmos' ? undefined : 'translate(40 86) scale(0.73)'}>
          <Art kind={book.cover} />
        </g>
      </svg>
      {/* spine shading */}
      <div className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/25 via-white/10 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/15" />
      <div className="absolute left-[12%] right-[8%] top-[8%] text-white">
        <p className="text-[4.2cqw] font-medium uppercase tracking-[0.2em] opacity-85">{book.title}</p>
        <p className="mt-1 text-[27cqw] font-[350] leading-none tracking-[-0.04em]">
          {book.grade}
          <span className="ml-1 text-[0.28em] font-[450] tracking-normal opacity-90">{t('-sinf')}</span>
        </p>
      </div>
      <p className="absolute bottom-[5%] left-[12%] text-[3.8cqw] font-medium tracking-[0.04em] text-white/80">Elektron Darslik</p>
    </div>
  )
}

/** CSS 3D book with page block and back cover. */
export function Book3D({ book, hovered }: { book: Textbook; hovered: boolean }) {
  const T = 26 // thickness px
  return (
    <div className="relative" style={{ perspective: 1800 }}>
      <div
        className="relative aspect-[3/4] w-full"
        style={{
          transformStyle: 'preserve-3d',
          transform: hovered ? 'rotateY(-26deg) rotateX(4deg) translateY(-10px)' : 'rotateY(-12deg) rotateX(2deg)',
          transition: 'transform 600ms cubic-bezier(.22,1,.36,1)',
        }}
      >
        {/* back cover */}
        <div className="absolute inset-0 rounded-[4px_12px_12px_4px]" style={{ transform: `translateZ(${-T / 2}px)`, background: book.accent, filter: 'brightness(.7)' }} />
        {/* page block */}
        <div
          className="absolute top-[4px] bottom-[4px]"
          style={{
            left: `calc(100% - ${T / 2 + 4}px)`,
            width: T,
            transform: 'rotateY(90deg)',
            background: 'repeating-linear-gradient(90deg,#fff 0 2px,#ececef 2px 3px)',
          }}
        />
        {/* front cover */}
        <div className="absolute inset-0 overflow-hidden rounded-[4px_12px_12px_4px]" style={{ transform: `translateZ(${T / 2}px)` }}>
          <CoverFace book={book} />
        </div>
      </div>
      {/* contact shadow */}
      <div
        aria-hidden="true"
        className="mx-auto -mt-3 h-6 rounded-[50%] bg-black/20 blur-xl"
        style={{
          width: hovered ? '78%' : '70%',
          opacity: hovered ? 0.55 : 0.35,
          transition: 'all 600ms cubic-bezier(.22,1,.36,1)',
        }}
      />
    </div>
  )
}
