import { About } from './components/About'
import { AmbientBackground } from './components/AmbientBackground'
import { Contact } from './components/Contact'
import { Education } from './components/Education'
import { Hero } from './components/Hero'
import { KnowledgeSharing } from './components/KnowledgeSharing'
import { Nav } from './components/Nav'
import { Projects } from './components/Projects'
import { Skills } from './components/Skills'
import { TechTicker } from './components/TechTicker'
import { TerminalSection } from './components/TerminalSection'
import { Footer } from './components/Footer'

export default function App() {
  return (
    <div className="relative min-h-screen bg-bg text-ink">
      <AmbientBackground />
      <div className="relative z-10">
        <Nav />
        <main id="main" tabIndex={-1} aria-label="Main content">
          <Hero />
          <TechTicker />
          <About />
          <KnowledgeSharing />
          <Skills />
          <Projects />
          <TerminalSection />
          <Education />
          <Contact />
        </main>
        <Footer />
      </div>
    </div>
  )
}
