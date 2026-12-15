import { AnimatePresence, motion } from 'motion/react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { ease } from './components/Reveal'
import { SearchModal } from './components/SearchModal'
import Home from './pages/Home'
import { t } from './i18n'

const TextbookPage = lazy(() => import('./pages/TextbookPage'))
const LessonPage = lazy(() => import('./pages/LessonPage'))
const LabPage = lazy(() => import('./pages/LabPage'))
const TestsPage = lazy(() => import('./pages/TestsPage'))
const ProblemsPage = lazy(() => import('./pages/ProblemsPage'))
const ResourcesPage = lazy(() => import('./pages/ResourcesPage'))
const ProgressPage = lazy(() => import('./pages/ProgressPage'))
const InfoPage = lazy(() => import('./pages/InfoPage'))
const NotFound = lazy(() => import('./pages/NotFound'))

/** Scroll to #hash targets after navigation, otherwise to top (lesson pages restore their own position). */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      let n = 0
      const tryScroll = () => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        else if (n++ < 20) setTimeout(tryScroll, 60)
      }
      tryScroll()
    } else if (pathname.split('/').length < 5) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [pathname, hash])
  return null
}

export default function App() {
  const [search, setSearch] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch((s) => !s)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        {t('Asosiy mazmunga o‘tish')}
      </a>
      <Navbar onSearch={() => setSearch(true)} />
      <ScrollManager />
      <AnimatePresence mode="wait">
        <motion.main
          id="main"
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease }}
        >
          <ErrorBoundary key={location.pathname}>
          <Suspense fallback={<div className="min-h-[70vh]" />}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/darsliklar/:subject/:grade" element={<TextbookPage />} />
              <Route path="/darsliklar/:subject/:grade/:lessonId" element={<LessonPage />} />
              <Route path="/laboratoriya" element={<LabPage />} />
              <Route path="/testlar" element={<TestsPage />} />
              <Route path="/masalalar" element={<ProblemsPage />} />
              <Route path="/resurslar" element={<ResourcesPage />} />
              <Route path="/natijalar" element={<ProgressPage />} />
              <Route path="/biz-haqimizda" element={<InfoPage slug="biz-haqimizda" />} />
              <Route path="/boglanish" element={<InfoPage slug="boglanish" />} />
              <Route path="/yordam" element={<InfoPage slug="yordam" />} />
              <Route path="/kirish" element={<InfoPage slug="kirish" />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          </ErrorBoundary>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <SearchModal open={search} onClose={() => setSearch(false)} />
    </>
  )
}
