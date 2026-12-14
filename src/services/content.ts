// Service layer: today it reads local data; later swap these functions for API calls
// without touching UI components.
import { textbooks } from '../data/textbooks'
import { problems, questions } from '../data/questions'
import type { Lesson, Subject, Textbook } from '../data/types'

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
