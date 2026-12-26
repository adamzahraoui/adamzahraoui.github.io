import { ArrowDown, ArrowDownToLine, ArrowUpRight, Crosshair, MapPin, Sparkles } from 'lucide-react'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { local, profile } from '../data/portfolio'
import { useLocale } from '../locales/useLocale'
import { useMedia, useReduced } from '../lib/motion'
import { Label } from '../components/Identity'

const Portrait = lazy(() => import('../experiences/Portrait'))
export function Hero() {
  const { t, lang } = useLocale()
  const ref = useRef<HTMLElement>(null)
  const plate = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [interactive, setInteractive] = useState(false)
  const desktop = useMedia('(pointer: fine) and (min-width: 900px)')
  const reduced = useReduced()
  useLayoutEffect(() => {
    document.getElementById('static-preview')?.remove()
  }, [])
  useEffect(() => {
    if (!desktop || reduced || interactive) return
    const timeout = window.setTimeout(() => setInteractive(true), 2250)
    return () => window.clearTimeout(timeout)
  }, [desktop, reduced, interactive])
  useEffect(() => {
    if (!desktop || reduced || !plate.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '50px',
    })
    observer.observe(plate.current)
    return () => observer.disconnect()
  }, [desktop, reduced])
  useEffect(() => {
    if (reduced) return
    let cleanup: (() => void) | undefined
    let cancelled = false
    const request = window.setTimeout(async () => {
      const motion = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).catch(() => null)
      if (cancelled || !motion) return
      const [{ default: gsap }, { ScrollTrigger }] = motion
      gsap.registerPlugin(ScrollTrigger)
      const context = gsap.context(() => {
        gsap.fromTo(
          '.hero-copy > *',
          { y: 19 },
          {
            y: 0,
            duration: 0.76,
            stagger: 0.075,
            ease: 'power3.out',
            clearProps: 'transform',
          },
        )
        gsap.fromTo(
          '.portrait-image',
          { clipPath: 'inset(9% 0 8% 0)' },
          { clipPath: 'inset(0% 0 0% 0)', duration: 1.15 },
        )
        gsap.to('.portrait-stage', {
          opacity: 0.22,
          yPercent: 7,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: '45% top', end: 'bottom top', scrub: true },
        })
      }, ref)
      cleanup = () => context.revert()
    }, 400)
    return () => {
      cancelled = true
      window.clearTimeout(request)
      cleanup?.()
    }
  }, [reduced])
  return (
    <section className="hero" ref={ref} id="home">
      <div className="hero-grid frame">
        <div className="hero-copy">
          <Label>
            {t('DIGITAL IDENTITY')} <i>/</i> 2026
          </Label>
          <p className="hero-name">
            {t('Hello, I’m')} <strong>{profile.name}</strong>
          </p>
          <h1 className="wordmark">
            AKIRA<span>.</span>
          </h1>
          <h2 className="hero-role">
            {t('Full-Stack Developer &')}
            <br />
            <span>{t('DevOps Enthusiast')}</span>
          </h2>
          <p className="hero-description">
            {t(
              'I build interactive web experiences, reliable applications and the infrastructure behind them.',
            )}
          </p>
          <div className="hero-buttons">
            <Link className="button primary" to="/#work">
              {t('Explore my work')} <ArrowUpRight size={18} />
            </Link>
            <a className="button secondary" href={profile.cv[lang]} download>
              <ArrowDownToLine size={17} /> {t('Download CV')}
            </a>
          </div>
          <Link className="inline-ask" to="/#assistant">
            <Sparkles size={14} />
            {t('Ask AKIRA')} <ArrowUpRight size={13} />
          </Link>
        </div>
        <div
          ref={plate}
          className="portrait-stage"
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') setInteractive(true)
          }}
        >
          <div className="portrait-axes" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="portrait-ring" aria-hidden="true" />
          <div className="portrait-glow" aria-hidden="true" />
          <picture>
            <source
              type="image/webp"
              srcSet="/images/akira-contours-480.webp 480w, /images/akira-contours-660.webp 660w, /images/akira-contours.webp 700w"
              sizes="(max-width: 640px) min(92vw, 420px), min(50vw, 800px)"
            />
            <img
              className="portrait-image"
              src="/images/akira-contours.svg"
              alt={t('Electric-blue contour portrait of Adam Zahraoui')}
              width="700"
              height="700"
              fetchPriority="high"
            />
          </picture>
          {visible && interactive && desktop && !reduced && (
            <Suspense fallback={null}>
              <Portrait />
            </Suspense>
          )}
          <div className="portrait-top mono" aria-hidden="true">
            <Crosshair size={14} /> AKIRA / 01
          </div>
          <div className="portrait-bottom mono">
            <span /> {t('CONTOUR PORTRAIT')}
          </div>
        </div>
      </div>
      <div className="hero-meta frame mono">
        <span>
          <MapPin size={15} /> {local(profile.location, lang)}
        </span>
        <span>
          <i className="status-dot" /> {t('Open to opportunities')}
        </span>
        <Link to="/#about">
          {t('Scroll to explore')} <ArrowDown size={15} />
        </Link>
      </div>
    </section>
  )
}
