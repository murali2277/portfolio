import { useCallback, useState } from 'react'
import { useSmoothScroll } from './lib/scroll'
import Loader from './components/Loader'
import Cursor from './components/Cursor'
import Navbar from './components/Navbar'
import Hero from './sections/Hero'
import About from './sections/About'
import Experience from './sections/Experience'
import Skills from './sections/Skills'
import Projects from './sections/Projects'
import Education from './sections/Education'
import Contact from './sections/Contact'

export default function App() {
  const [ready, setReady] = useState(false)
  const handleLoaded = useCallback(() => setReady(true), [])

  useSmoothScroll(ready)

  return (
    <>
      <Loader onComplete={handleLoaded} />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <Navbar ready={ready} />
      <main>
        <Hero ready={ready} />
        <About />
        <Experience />
        <Skills />
        <Projects />
        <Education />
        <Contact />
      </main>
    </>
  )
}
