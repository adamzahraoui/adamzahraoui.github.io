import { useEffect, useState } from 'react'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { GithubIcon } from './BrandIcons'
import { portfolio } from '../data/portfolio'
import { useTheme } from '../hooks/useTheme'
import { useActiveSection } from '../hooks/useActiveSection'

const sectionHashes = portfolio.nav.map((item) => item.href)

export function Nav() {
  const { theme, toggle } = useTheme()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const active = useActiveSection(sectionHashes)

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScrolled(window.scrollY > 12)
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
    }

    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update)
    }

    const desktop = window.matchMedia('(min-width: 768px)')
    const onBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    desktop.addEventListener('change', onBreakpoint)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      desktop.removeEventListener('change', onBreakpoint)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const nextLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? 'border-b border-line bg-bg/85 backdrop-blur-md'
          : 'border-b border-transparent'
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>

      <nav aria-label="Primary" className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-5 sm:px-8">
        <a href="#top" className="group flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="status-dot h-1.5 w-1.5 rounded-full" aria-hidden="true" />
          <span className="font-mono text-sm font-medium tracking-[0.2em] text-ink">
            {portfolio.brand.monogram}
          </span>
          <span className="hidden text-sm text-muted transition-colors group-hover:text-accent sm:inline">
            / {portfolio.brand.name}
          </span>
        </a>

        <ul className="ml-auto hidden items-center gap-1 md:flex">
          {portfolio.nav.map((item) => {
            const isActive = active === item.href
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  className={`relative rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive ? 'text-accent' : 'text-muted hover:text-ink'
                  }`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3 -bottom-0.5 h-px bg-accent transition-transform duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              </li>
            )
          })}
        </ul>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            type="button"
            onClick={toggle}
            aria-label={nextLabel}
            title={nextLabel}
            aria-pressed={theme === 'dark'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            {theme === 'dark' ? (
              <Sun size={16} aria-hidden="true" />
            ) : (
              <Moon size={16} aria-hidden="true" />
            )}
          </button>

          <a
            href={portfolio.hero.secondaryAction.href}
            target="_blank"
            rel="me noreferrer noopener"
            className="hidden h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm text-muted transition-colors hover:border-line-strong hover:text-ink sm:inline-flex"
          >
            <GithubIcon size={16} aria-hidden="true" />
            <span className="hidden lg:inline">GitHub</span>
          </a>

          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        hidden={!open}
        className="border-t border-line bg-bg-elevated md:hidden"
      >
        <ul className="mx-auto w-full max-w-6xl px-5 py-3 sm:px-8">
          {portfolio.nav.map((item, index) => {
            const isActive = active === item.href
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`flex items-center justify-between border-b border-line py-3 text-base last:border-b-0 ${
                    isActive ? 'text-accent' : 'text-ink'
                  }`}
                >
                  {item.label}
                  <span aria-hidden="true" className="font-mono text-xs text-muted">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </a>
              </li>
            )
          })}
          <li className="pt-3 pb-1">
            <a
              href={portfolio.hero.secondaryAction.href}
              target="_blank"
              rel="me noreferrer noopener"
              className="inline-flex items-center gap-2 text-sm text-accent"
              onClick={() => setOpen(false)}
            >
              <GithubIcon size={16} aria-hidden="true" />
              View GitHub profile
            </a>
          </li>
        </ul>
      </div>

      <span
        aria-hidden="true"
        className="progress-line absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
    </header>
  )
}
