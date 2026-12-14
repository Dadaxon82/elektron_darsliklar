// Content models. Kept free of UI code so a CMS or API can later return the same shapes.

export type Subject = 'fizika' | 'astronomiya'
export type CoverArt = 'measure' | 'force' | 'field' | 'molecules' | 'oscillation' | 'atom' | 'cosmos'
export type SimId = 'pendulum' | 'ohm' | 'solar' | 'refraction' | 'spring' | 'wave'

/** Paragraph text may contain inline math between $...$ */
export type Block =
  | { t: 'p'; text: string }
  | { t: 'h'; text: string }
  | { t: 'f'; tex: string; caption?: string }
  | { t: 'list'; items: string[] }
  | { t: 'note'; text: string }
  | { t: 'example'; title: string; given: string[]; find: string; steps: string[]; answer: string }

export interface Formula {
  tex: string
  label: string
}

export interface Lesson {
  id: string
  title: string
  /** Missing blocks = text not added yet */
  blocks?: Block[]
  formulas?: Formula[]
  /** YouTube embed id, when available */
  video?: string
  animation?: SimId
}

export interface Chapter {
  id: string
  title: string
  lessons: Lesson[]
}

export interface Textbook {
  id: string // e.g. "fizika-6"
  subject: Subject
  grade: number
  title: string
  tagline: string
  accent: string
  cover: CoverArt
  /** GitHub repository that holds this textbook's source files */
  repo: string
  /** URL of the full PDF, when one exists */
  pdf?: string
  chapters: Chapter[]
}

export interface Question {
  id: string
  bookId: string
  lessonId: string
  q: string
  options: [string, string, string, string]
  answer: 0 | 1 | 2 | 3
  explain: string
}

export interface Problem {
  id: string
  bookId: string
  title: string
  condition: string
  given: string[]
  find: string
  formula: string
  steps: string[]
  answer: string
}
