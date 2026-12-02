import { LazyMotion, domAnimation } from 'motion/react'
import { Suspense, type ReactNode } from 'react'
import { About } from './components/About'
import { Contact, Footer } from './components/Contact'
import { EducationLanguages } from './components/EducationLanguages'
import { Experience } from './components/Experience'
import { Founder } from './components/Founder'
import { useSmoothScroll, useSpotlight } from './components/fx/effects'
import { Hero } from './components/Hero'
import { Nav } from './components/Nav'
import { Projects } from './components/Projects'
import { Skills } from './components/Skills'

const Chunk = ({ children }: { children: ReactNode }) => <Suspense fallback={null}>{children}</Suspense>

export default function App() {
  useSmoothScroll()
  useSpotlight()

  return (
    <LazyMotion features={domAnimation} strict>
      <Nav />
      <main id="main" className="relative">
        <Hero />
        {/* Each boundary hydrates as its own interruptible chunk (keeps main-thread tasks short) */}
        <Chunk><About /></Chunk>
        <Chunk><Founder /></Chunk>
        <Chunk><Experience /></Chunk>
        <Chunk><Projects /></Chunk>
        <Chunk><Skills /></Chunk>
        <Chunk><EducationLanguages /></Chunk>
        <Chunk><Contact /></Chunk>
      </main>
      <Chunk><Footer /></Chunk>
    </LazyMotion>
  )
}
