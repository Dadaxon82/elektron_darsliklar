import { useNavigate } from 'react-router-dom'
import { firstReadableLesson, getTextbooks, lessonPath } from '../services/content'
import { keys, read, type LastRead } from '../services/storage'

/** "O‘qishni boshlash": continue the last lesson, or open the first sample lesson. */
export function useStartReading() {
  const navigate = useNavigate()
  return () => {
    const last = read<LastRead | null>(keys.lastRead, null)
    if (last) return navigate(last.path)
    const b = getTextbooks()[0]
    navigate(lessonPath(b, firstReadableLesson(b).id))
  }
}
