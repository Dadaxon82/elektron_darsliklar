// Service layer: today it reads local data; later swap these functions for API calls
// without touching UI components.
import { textbooks } from '../data/textbooks'
import { problems, questions } from '../data/questions'
import sitesJson from '../data/generated/sites.json'
import { siteUrl } from '../data/sites'
import { planets } from '../data/planets'
import { getLang, t } from '../i18n'
import type { Lesson, Subject, Textbook } from '../data/types'

export interface SiteTopic { n: number; href: string; badge: string; title: string; desc: string }
export interface SiteChapter { title: string; meta: string; topics: SiteTopic[] }
export interface TextbookSite { repo: string; siteTitle: string; chapters: SiteChapter[]; pages: string[]; url: string }

const sites = sitesJson as Record<string, Omit<TextbookSite, 'url'>>
/** Live textbook website (own GitHub Pages repo), when it has published a table of contents. */
export const getSite = (bookId: string): TextbookSite | undefined =>
  sites[bookId] && { ...sites[bookId], url: siteUrl(sites[bookId].repo) }
export const siteTopicCount = (s: TextbookSite) => s.chapters.reduce((n, c) => n + c.topics.length, 0)
const pageLabels: Record<string, string> = {
  'laboratoriya.html': 'Laboratoriya ishlari',
  'annotatsiya.html': 'Darslik haqida',
  'oqituvchi.html': 'O‘qituvchi uchun',
  'nazorat.html': 'BSB va CHSB testlari',
  'standartlar.html': 'Xalqaro standartlar',
  'reja.html': 'Taqvim-mavzu reja',
  'glossariy.html': 'Glossariy',
}
/** Label for a known extra page of a textbook site; unknown pages (single labs etc.) get none. */
export const sitePageLabel = (page: string) => {
  const q = page.match(/^chorak(\d)\.html$/)
  if (q) return t('{n}-chorak', { n: q[1] })
  return pageLabels[page] && t(pageLabels[page])
}

// Fields that hold ids, TeX or settings, never prose to translate.
export const RAW = new Set(['id', 'bookId', 'lessonId', 'tex', 'steps', 'formula', 'accent', 'cover', 'repo', 'pdf', 'video', 'animation', 'subject', 'color', 't'])
function localize<T>(v: T, raw: Set<string>, key = ''): T {
  if (typeof v === 'string') return (raw.has(key) ? v : t(v)) as T
  if (Array.isArray(v)) return v.map((x) => localize(x, raw, key)) as T
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, localize(x, raw, k)])) as T
  return v
}
const cache = new Map<string, unknown>()
const localized = <T>(name: string, data: T, raw = RAW): T => {
  const k = `${getLang()}:${name}`
  if (!cache.has(k)) cache.set(k, localize(data, raw))
  return cache.get(k) as T
}

export const getTextbooks = () => localized('books', textbooks)
export const getTextbook = (subject: string | undefined, grade: string | number | undefined) =>
  getTextbooks().find((b) => b.subject === subject && String(b.grade) === String(grade))
export const getBookById = (id: string) => getTextbooks().find((b) => b.id === id)
export const getPlanets = () => localized('planets', planets)

export const bookPath = (b: Pick<Textbook, 'subject' | 'grade'>) => `/darsliklar/${b.subject}/${b.grade}`
export const lessonPath = (b: Pick<Textbook, 'subject' | 'grade'>, lessonId: string) => `${bookPath(b)}/${lessonId}`
export const bookLabel = (b: Pick<Textbook, 'grade' | 'title'>) => t('{grade}-sinf {title}', { grade: b.grade, title: b.title })
export const subjectName = (s: Subject) => t(s === 'fizika' ? 'Fizika' : 'Astronomiya')

/** Title and book of a saved lesson path in the current language (stored copies keep the old language). */
export const describePath = <T extends { path: string; title: string; book: string }>(saved: T): T => {
  const [, , subject, grade, lessonId] = saved.path.split('/')
  const book = getTextbook(subject, grade)
  const lesson = book?.chapters.flatMap((c) => c.lessons).find((l) => l.id === lessonId)
  return book && lesson ? { ...saved, title: lesson.title, book: bookLabel(book) } : saved
}

export const flatLessons = (b: Textbook) =>
  b.chapters.flatMap((c) => c.lessons.map((l) => ({ ...l, chapter: c })))

export const firstReadableLesson = (b: Textbook): Lesson =>
  flatLessons(b).find((l) => l.blocks) ?? flatLessons(b)[0]

export const getQuestions = (bookId?: string, lessonId?: string) =>
  localized('questions', questions).filter((q) => (!bookId || q.bookId === bookId) && (!lessonId || q.lessonId === lessonId))
export const getProblems = (bookId?: string) => localized('problems', problems, new Set([...RAW, 'given'])).filter((p) => !bookId || p.bookId === bookId)
