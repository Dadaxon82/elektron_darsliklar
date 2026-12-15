import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { t } from '../i18n'

export const ease = [0.22, 1, 0.36, 1] as const

export function Reveal({ children, delay = 0, y = 28, className = '' }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease, delay }}
    >
      {children}
    </motion.div>
  )
}

export function SampleBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex h-6 items-center rounded-full border border-line bg-surface px-2.5 text-[12px] font-medium text-ink-2 ${className}`}>
      {t('Namuna')}
    </span>
  )
}
