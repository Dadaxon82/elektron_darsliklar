import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { AnimatedIconWave } from './AnimatedIconWave'

const statement =
  'Elektron Darslik — fizika va astronomiya qonunlarini interaktiv tajribalar, vizual tushuntirishlar va amaliy mashqlar orqali o‘rganish platformasi.'

function Word({ word, i, n, progress }: { word: string; i: number; n: number; progress: MotionValue<number> }) {
  const start = i / n
  const color = useTransform(progress, [start, Math.min(1, start + 2.5 / n)], ['#C9CBD1', '#121316'])
  return <motion.span style={{ color }}>{word} </motion.span>
}

export function PlatformIntroduction() {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.5'] })
  const words = statement.split(' ')
  return (
    <section className="relative pt-10 pb-16 sm:pt-16 sm:pb-20" aria-label="Platforma haqida">
      <AnimatedIconWave />
      <div className="container-x mt-16 sm:mt-24">
        <p ref={ref} className="headline max-w-[22ch] text-[clamp(30px,4.6vw,64px)] text-ink lg:max-w-[24ch]">
          {reduce ? statement : words.map((w, i) => <Word key={i} word={w} i={i} n={words.length} progress={scrollYProgress} />)}
        </p>
      </div>
    </section>
  )
}
