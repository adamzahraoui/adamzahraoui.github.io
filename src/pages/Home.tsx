import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Hero } from '../sections/Hero'
import { About, Journey, Work, useReveals } from '../sections/Editorial'
import Technical from '../sections/Technical'
import Contact from '../sections/Contact'
import GitHub from '../sections/Github'
import { FieldContext } from '../experiences/field-state'
import type { FieldSignals } from '../experiences/field-state'
import { useMedia, useReduced } from '../lib/motion'

const WorldField = lazy(() => import('../experiences/WorldField'))
const Assistant = lazy(() => import('../features/Assistant'))

function AssistantSlot() {
  const { hash } = useLocation()
  const ref = useRef<HTMLElement>(null)
  const [ready, setReady] = useState(hash === '#assistant')
  useEffect(() => {
    if (ready) return
    if (hash === '#assistant') {
      setReady(true)
      return
    }
    if (!ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect()
          setReady(true)
        }
      },
      { rootMargin: '450px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [hash, ready])
  const fallback = <section ref={ref} id="assistant" className="frame assistant-skeleton" aria-busy="true" />
  return ready ? (
    <Suspense fallback={fallback}>
      <Assistant />
    </Suspense>
  ) : (
    fallback
  )
}

export default function Home() {
  const reveals = useReveals()
  const signals = useRef<FieldSignals>({ core: 'idle', category: 0, angle: 0, list: false })
  const desktop = useMedia('(min-width: 960px) and (pointer: fine)')
  const reduced = useReduced()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!desktop || reduced) return
    const timer = window.setTimeout(() => setReady(true), 1050)
    return () => window.clearTimeout(timer)
  }, [desktop, reduced])
  return (
    <FieldContext.Provider value={signals}>
      <div className="v3-experience">
        {desktop && !reduced && ready && (
          <Suspense fallback={null}>
            <WorldField signals={signals} />
          </Suspense>
        )}
        <Hero />
        <div ref={reveals} className="home-sections">
          <About />
          <Technical />
          <Work />
          <Journey />
          <AssistantSlot />
          <GitHub />
          <Contact />
        </div>
      </div>
    </FieldContext.Provider>
  )
}
