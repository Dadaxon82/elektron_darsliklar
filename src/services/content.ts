// Service layer: today it reads local data; later swap these functions for API calls
// without touching UI components.
import { textbooks } from '../data/textbooks'
import { problems, questions } from '../data/questions'
import sitesJson from '../data/generated/sites.json'
import { siteUrl } from '../data/sites'
import type { Lesson, Subject, Textbook } from '../data/types'

export interface SiteTopic { n: number; href: string; badge: string; title: string; desc: string }
export interface SiteChapter { title: string; meta: string; topics: SiteTopic[] }
export interface TextbookSite { repo: string; siteTitle: string; chapters: SiteChapter[]; pages: string[]; url: string }

const sites = sitesJson as Record<string, Omit<TextbookSite, 'url'>>
/** Live textbook website (own GitHub Pages repo), when it has published a table of contents. */
export const getSite = (bookId: string): TextbookSite | undefined =>
  sites[bookId] && { ...sites[bookId], url: siteUrl(sites[bookId].repo) }
export const siteTopicCount = (s: TextbookSite) => s.chapters.reduce((n, c) => n + c.topics.length, 0)
export const sitePageLabel: Record<string, string> = {
  'laboratoriya.html': 'Laboratoriya ishlari',
  'annotatsiya.html': 'Darslik haqida',
  'oqituvchi.html': 'O‘qituvchi uchun',
  'nazorat.html': 'BSB va CHSB testlari',
  'standartlar.html': 'Xalqaro standartlar',
}

export const getTextbooks = () => textbooks
export const getTextbook = (subject: string | undefined, grade: string | number | undefined) =>
  textbooks.find((b) => b.subject === subject && String(b.grade) === String(grade))
export const getBookById = (id: string) => textbooks.find((b) => b.id === id)

export const bookPath = (b: Pick<Textbook, 'subject' | 'grade'>) => `/darsliklar/${b.subject}/${b.grade}`
export const lessonPath = (b: Pick<Textbook, 'subject' | 'grade'>, lessonId: string) => `${bookPath(b)}/${lessonId}`
export const bookLabel = (b: Pick<Textbook, 'grade' | 'title'>) => `${b.grade}-sinf ${b.title}`
export const subjectName: Record<Subject, string> = { fizika: 'Fizika', astronomiya: 'Astronomiya' }

export const flatLessons = (b: Textbook) =>
  b.chapters.flatMap((c) => c.lessons.map((l) => ({ ...l, chapter: c })))

export const firstReadableLesson = (b: Textbook): Lesson =>
  flatLessons(b).find((l) => l.blocks) ?? flatLessons(b)[0]

export const getQuestions = (bookId?: string, lessonId?: string) =>
  questions.filter((q) => (!bookId || q.bookId === bookId) && (!lessonId || q.lessonId === lessonId))
export const getProblems = (bookId?: string) => problems.filter((p) => !bookId || p.bookId === bookId)
