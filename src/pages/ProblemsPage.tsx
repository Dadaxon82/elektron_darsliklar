import { useState } from 'react'
import { ProblemCard } from '../components/ProblemSolver'
import { Reveal } from '../components/Reveal'
import { getProblems, getTextbooks } from '../services/content'

export default function ProblemsPage() {
  const [book, setBook] = useState<string>('all')
  const list = getProblems(book === 'all' ? undefined : book)
  return (
    <div className="container-x py-16 sm:py-24">
      <Reveal>
        <h1 className="display text-[clamp(44px,6.4vw,88px)]">Masalalar</h1>
        <p className="mt-6 max-w-[50ch] text-[19px] leading-relaxed text-ink-2 sm:text-[21px]">Har bir masala: shart, berilgan, topish kerak, formula, yechish va javob. Avval o‘zingiz yechib ko‘ring.</p>
      </Reveal>
      <div className="mt-12 flex flex-wrap gap-2" role="group" aria-label="Darslik bo‘yicha saralash">
        <button type="button" className="chip" aria-pressed={book === 'all'} onClick={() => setBook('all')}>Barchasi</button>
        {getTextbooks().map((b) => (
          <button key={b.id} type="button" className="chip" aria-pressed={book === b.id} onClick={() => setBook(b.id)}>{b.grade}-sinf {b.subject === 'astronomiya' ? 'Astronomiya' : 'Fizika'}</button>
        ))}
      </div>
      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        {list.map((p) => <ProblemCard key={p.id} p={p} />)}
      </div>
    </div>
  )
}
