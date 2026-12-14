import { useParams } from 'react-router-dom'
import { LessonReader } from '../components/LessonReader'
import { flatLessons, getTextbook } from '../services/content'
import NotFound from './NotFound'

export default function LessonPage() {
  const { subject, grade, lessonId } = useParams()
  const book = getTextbook(subject, grade)
  const lesson = book && flatLessons(book).find((l) => l.id === lessonId)
  if (!book || !lesson) return <NotFound />
  return <LessonReader book={book} lesson={lesson} />
}
