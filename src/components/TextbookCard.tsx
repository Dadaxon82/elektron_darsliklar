import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Textbook } from '../data/types'
import { bookLabel, bookPath, getSite, siteTopicCount, subjectName } from '../services/content'
import { Book3D } from './BookCover'
import { t } from '../i18n'

export function TextbookCard({ book }: { book: Textbook }) {
  const [hover, setHover] = useState(false)
  const site = getSite(book.id)
  return (
    <Link
      to={bookPath(book)}
      className="group block rounded-[28px] p-1.5 outline-none sm:p-4"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-label={t('{book} darsligini ochish', { book: bookLabel(book) })}
    >
      <div className="relative rounded-[24px] bg-surface px-[14%] pb-4 pt-7 sm:pb-6 sm:pt-10 transition-colors duration-500 group-hover:bg-surface-2">
        <Book3D book={book} hovered={hover} />
        <span
          className="absolute bottom-4 right-4 inline-flex h-9 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-white"
          style={{ opacity: hover ? 1 : 0, transform: `translateY(${hover ? 0 : 6}px)`, transition: 'all 350ms cubic-bezier(.22,1,.36,1)' }}
        >
          {t('Ochish')} →
        </span>
      </div>
      <div className="mt-5 px-1">
        <div>
          <p className="text-[16px] font-[450] sm:text-[20px] tracking-[-0.02em] text-ink">
            {t('{grade}-sinf — {subject}', { grade: book.grade, subject: subjectName(book.subject) })}
          </p>
          <p className="mt-1 text-[13px] text-ink-2 sm:text-[15px]">{book.tagline}</p>
          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-ink-3 sm:text-[13px]">
            <span className={`h-1.5 w-1.5 rounded-full ${site ? 'bg-[#34A853]' : 'bg-line'}`} aria-hidden="true" />
            {site ? t('{n} ta mavzu · sayt ochiq', { n: siteTopicCount(site) }) : t('Sayt tayyorlanmoqda')}
          </p>
        </div>
      </div>
    </Link>
  )
}
