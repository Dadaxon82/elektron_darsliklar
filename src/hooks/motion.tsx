import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { keys, useStored } from '../services/storage'

const reducedQuery = '(prefers-reduced-motion: reduce)'

interface MotionCtx {
  /** true when decorative animation should not run */
  paused: boolean
  reduced: boolean
  toggle: () => void
}

const Ctx = createContext<MotionCtx>({ paused: false, reduced: false, toggle: () => {} })

export function MotionProvider({ children }: { children: ReactNode }) {
  const [userPaused, setUserPaused] = useStored<boolean | null>(keys.motionPaused, null)
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedQuery).matches)
  useEffect(() => {
    const mq = window.matchMedia(reducedQuery)
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const paused = userPaused ?? reduced
  return <Ctx.Provider value={{ paused, reduced, toggle: () => setUserPaused(!paused) }}>{children}</Ctx.Provider>
}

export const useMotionPref = () => useContext(Ctx)

/** Calls cb(running) as the element enters/leaves the viewport. */
export function useInView(ref: React.RefObject<Element | null>, margin = '100px') {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return inView
}
