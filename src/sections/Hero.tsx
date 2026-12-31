import { ArrowDown, ArrowDownToLine, ArrowUpRight, Mail, MapPin, Sparkles } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { local, profile } from '../data/portfolio'
import { useLocale } from '../locales/useLocale'
import { useReduced } from '../lib/motion'
import { Label } from '../components/Identity'

import { HeroPortrait } from '../features/HeroPortrait'
import { Aperture } from '../components/FieldArtwork'

export function Hero() {
  const { t, lang } = useLocale()
  const ref = useRef<HTMLElement>(null)
  const reduced = useReduced()
  useLayoutEffect(() => {
    document.getElementById('static-preview')?.remove()
  }, [])
  useEffect(() => {
    if (reduced) return
    let cleanup: (() => void) | undefined
    let cancelled = false
    const request = window.setTimeout(async () => {
      const motion = await import('gsap').catch(() => null)
      if (cancelled || !motion) return
      const { default: gsap } = motion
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
          <Label>{t('BEYOND THE INTERFACE')}</Label>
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
          <div className="hero-recruiter-links">
            <Link className="inline-ask" to="/#contact">
              <Mail size={15} /> {t('Contact me')} <ArrowUpRight size={13} />
            </Link>
            <Link className="inline-ask" to="/#assistant">
              <Sparkles size={14} />
              {t('Ask AKIRA')} <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
        <div className="hero-art">
          <Aperture />
          <HeroPortrait />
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
