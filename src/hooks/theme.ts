import { useEffect, useState } from 'react'
import { write } from '../services/storage'

// The theme is applied before first paint by the inline script in index.html
// (saved choice, else prefers-color-scheme); this module only switches it.
export type Theme = 'light' | 'dark'
export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

export function setTheme(theme: Theme) {
  const el = document.documentElement
  el.classList.add('theme-anim')
  el.dataset.theme = theme
  el.style.colorScheme = theme
  write('theme', theme)
  window.dispatchEvent(new Event('ed-theme'))
  setTimeout(() => el.classList.remove('theme-anim'), 450)
}

export function useTheme() {
  const [theme, set] = useState(getTheme)
  useEffect(() => {
    const on = () => set(getTheme())
    window.addEventListener('ed-theme', on)
    return () => window.removeEventListener('ed-theme', on)
  }, [])
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')] as const
}
