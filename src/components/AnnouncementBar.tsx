import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { keys, useStored } from '../services/storage'
import { ease } from './Reveal'
import { t } from '../i18n'

export function AnnouncementBar() {
  const [closed, setClosed] = useStored(keys.announcement, false)
  return (
    <AnimatePresence initial={false}>
      {!closed && (
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: 'auto' }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.4, ease }}
          className="overflow-hidden bg-surface"
          role="region"
          aria-label={t('E’lon')}
        >
          <div className="container-x relative flex min-h-[50px] items-center justify-center py-2.5 pr-12 sm:pr-14">
            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-[14px] text-ink sm:text-[15px]">
              <span className="rounded-full bg-ink px-2.5 py-[3px] text-[11px] font-semibold tracking-[0.08em] text-white">{t('YANGI')}</span>
              <span>{t('Fizika va astronomiyani interaktiv tarzda o‘rganing')}</span>
              <Link to="/laboratoriya" className="group inline-flex items-center gap-1 font-medium text-ink underline-offset-4 hover:underline">
                {t('Batafsil')} <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
            </p>
            <button
              type="button"
              onClick={() => setClosed(true)}
              aria-label={t('E’lonni yopish')}
              className="absolute right-3 flex h-8 w-8 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-white hover:text-ink sm:right-6"
            >
              <X size={16} strokeWidth={1.6} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
