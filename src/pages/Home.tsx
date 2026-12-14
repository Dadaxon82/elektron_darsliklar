import { AnnouncementBar } from '../components/AnnouncementBar'
import { AstronomyShowcase } from '../components/AstronomyShowcase'
import { HeroSection } from '../components/HeroSection'
import { LabPreview } from '../components/LabPreview'
import { PlatformIntroduction } from '../components/PlatformIntroduction'
import { PracticeSection } from '../components/PracticeSection'
import { TextbookCollection } from '../components/TextbookCollection'

export default function Home() {
  return (
    <>
      <AnnouncementBar />
      <HeroSection />
      <PlatformIntroduction />
      <TextbookCollection />
      <LabPreview />
      <AstronomyShowcase />
      <PracticeSection />
    </>
  )
}
