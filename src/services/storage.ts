// Prototype persistence in localStorage. Replace with a user API once a backend exists.
import { useCallback, useEffect, useState } from 'react'

const PREFIX = 'ed:'

export function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    window.dispatchEvent(new CustomEvent('ed-storage', { detail: key }))
  } catch {
    /* storage full or blocked: ignore, the app still works without persistence */
  }
}

/** useState mirrored to localStorage and synced between components. */
export function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => read(key, fallback))
  useEffect(() => {
    const sync = (e: Event) => {
      if ((e as CustomEvent).detail === key) setValue(read(key, fallback))
    }
    window.addEventListener('ed-storage', sync)
    return () => window.removeEventListener('ed-storage', sync)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      const next = typeof v === 'function' ? (v as (p: T) => T)(read(key, fallback)) : v
      write(key, next)
      setValue(next)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  )
  return [value, set] as const
}

export interface LastRead {
  path: string
  title: string
  book: string
}

export const keys = {
  completed: 'completed', // string[] of "bookId/lessonId"
  bookmarks: 'bookmarks', // {path,title,book}[]
  lastRead: 'lastRead',
  scroll: (path: string) => `scroll:${path}`,
  results: 'results', // quiz results
  readerPrefs: 'readerPrefs',
  motionPaused: 'motionPaused',
  announcement: 'announcementClosed',
}
