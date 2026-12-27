import { ArrowDownToLine, Menu, Sparkles, SquareTerminal, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { profile } from '../data/portfolio'
import { useActiveSection } from '../hooks/useActiveSection'
import { useLocale } from '../locales/useLocale'
import { Brand } from './Identity'

const sections = ['#about', '#skills', '#work', '#journey', '#contact']
export function Header({ terminal, preview = false }: { terminal: () => void; preview?: boolean }) {
  const { lang, setLang, t } = useLocale()
  const { pathname } = useLocation()
  const active = useActiveSection(sections, pathname)
  const dialog = useRef<HTMLDialogElement>(null)
  const menu = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    let frame = 0
    const paint = () => {
      frame = 0
      const length = document.documentElement.scrollHeight - innerHeight
      header.current?.style.setProperty('--read-progress', String(length > 0 ? scrollY / length : 0))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const close = () => {
      if (media.matches) dialog.current?.close()
    }
    media.addEventListener('change', close)
    return () => media.removeEventListener('change', close)
  }, [])
  const names = [t('About'), t('Skills'), t('Work'), t('Journey'), 'Contact']
  function links(close = false) {
    return sections.map((hash, index) => (
      <Link
        key={hash}
        to={'/' + hash}
        aria-current={pathname === '/' && active === hash ? 'location' : undefined}
        onClick={close ? () => dialog.current?.close() : undefined}
      >
        {names[index]}
      </Link>
    ))
  }
  const language = (
    <button
      className="language"
      type="button"
      disabled={preview}
      onClick={() => setLang(lang === 'en' ? 'fr' : 'en')}
      aria-label={lang.toUpperCase() + ' · ' + t('Switch to French')}
    >
      {lang.toUpperCase()} <span aria-hidden="true">⌄</span>
    </button>
  )
  return (
    <header className="header" ref={header}>
      <div className="header-inner frame">
        <Brand />
        <nav className="desktop-nav" aria-label={t('Main navigation')}>
          {links()}
        </nav>
        <div className="header-actions">
          <Link to="/#assistant" className="header-ask">
            <Sparkles size={15} /> {t('Ask AKIRA')}
          </Link>
          {language}
          <a href={profile.cv[lang]} className="resume" download>
            {t('Résumé')}
            <ArrowDownToLine size={14} />
          </a>
          <button
            ref={menu}
            className="icon-button mobile-trigger"
            disabled={preview}
            onClick={() => dialog.current?.showModal()}
            aria-label={t('Open navigation')}
          >
            <Menu size={22} />
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="mobile-menu"
        onClose={() => menu.current?.focus()}
        aria-label={t('Navigation menu')}
      >
        <div className="mobile-menu-top">
          <Brand />
          <button
            className="icon-button"
            autoFocus
            onClick={() => dialog.current?.close()}
            aria-label={t('Close navigation')}
          >
            <X />
          </button>
        </div>
        <nav>{links(true)}</nav>
        <div className="mobile-menu-actions">
          <Link to="/#assistant" onClick={() => dialog.current?.close()}>
            <Sparkles size={17} />
            {t('Ask AKIRA')}
          </Link>
          <a href={profile.cv[lang]} download>
            <ArrowDownToLine size={17} />
            CV
          </a>
          <button
            onClick={() => {
              dialog.current?.close()
              terminal()
            }}
          >
            <SquareTerminal size={17} />
            Terminal
          </button>
        </div>
      </dialog>
    </header>
  )
}
