import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, SquareTerminal } from 'lucide-react'
import { BrowserRouter, Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { Header } from './components/Header'
import { Brand } from './components/Identity'
import { Intro } from './components/Intro'
import { local, profile, projects } from './data/portfolio'
import { LocaleProvider, useLocale } from './locales/useLocale'
import { Cursor } from './components/Cursor'
import { structuredData } from './lib/metadata'

const Home = lazy(() => import('./pages/Home'))
const ProjectPage = lazy(() => import('./pages/ProjectPage'))
const Terminal = lazy(() => import('./features/Terminal'))
function ProjectRoute() {
  const { slug } = useParams()
  const project = projects.find((item) => item.id === slug)
  return project ? <ProjectPage key={project.id} project={project} /> : <Missing />
}
function Missing() {
  const { t } = useLocale()
  return (
    <div className="frame missing">
      <span className="eyebrow">404</span>
      <h1>{t('Page not found.')}</h1>
      <Link className="button primary" to="/">
        {t('Back to home')}
      </Link>
    </div>
  )
}
function NavigationEffects() {
  const { pathname, hash, key } = useLocation()
  const { lang, t } = useLocale()
  const previousPath = useRef(pathname)
  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/'
    const project = projects.find((item) => '/projects/' + item.id === path)
    const title = project
      ? project.name + ' · AKIRA'
      : path === '/'
        ? 'Adam Zahraoui — ' + local(profile.title, lang) + ' | AKIRA'
        : t('Page not found · AKIRA')
    const summary = project ? local(project.summary, lang) : local(profile.story[0], lang)
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', summary)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', summary)
    const image = profile.origin + (project?.shots?.[0].src || '/images/akira-social.jpg')
    document.querySelector('meta[property="og:image"]')?.setAttribute('content', image)
    document
      .querySelector('meta[property="og:image:alt"]')
      ?.setAttribute(
        'content',
        project ? project.name : 'AKIRA wordmark and blue contour portrait of Adam Zahraoui',
      )
    for (const [name, value] of Object.entries({ title, description: summary, image }))
      document.querySelector('meta[name="twitter:' + name + '"]')?.setAttribute('content', value)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', profile.origin + path)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', profile.origin + path)
    const schema = document.getElementById('structured-data')
    if (schema)
      schema.textContent = project || path === '/' ? JSON.stringify(structuredData(project, lang)) : ''
    let robots = document.querySelector('meta[name="robots"]')
    if (!project && path !== '/') {
      if (!robots) {
        robots = document.createElement('meta')
        robots.setAttribute('name', 'robots')
        document.head.append(robots)
      }
      robots.setAttribute('content', 'noindex')
    } else robots?.remove()
  }, [pathname, lang, t])
  useEffect(() => {
    const changedPath = previousPath.current !== pathname
    previousPath.current = pathname
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      if (changedPath) document.getElementById('main')?.focus({ preventScroll: true })
      return
    }
    const id = hash.slice(1)
    const targetIds = ['main', 'home', 'about', 'skills', 'work', 'journey', 'assistant', 'github', 'contact']
    if (!targetIds.includes(id)) return
    let observer: MutationObserver | undefined
    function find() {
      const element = document.getElementById(id)
      if (!element || element.closest('#static-preview') || element.getAttribute('aria-busy') === 'true')
        return false
      element.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
      observer?.disconnect()
      return true
    }
    if (!find()) {
      observer = new MutationObserver(find)
      observer.observe(document.getElementById('main')!, { childList: true, subtree: true })
    }
    return () => {
      observer?.disconnect()
    }
  }, [pathname, hash, key])
  return null
}
function Layout() {
  const { t } = useLocale()
  const { pathname } = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)
  const [opened, setOpened] = useState(false)
  const launcher = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const preview = document.getElementById('static-preview')
    if (preview && (pathname.replace(/\/$/, '') || '/') !== preview.dataset.route) preview.remove()
  }, [pathname])
  function open() {
    if (dialog.current?.open) return
    dialog.current?.showModal()
    setOpened(true)
  }
  function close() {
    dialog.current?.close()
    setOpened(false)
  }
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target?.matches('input,textarea,[contenteditable="true"]') && !dialog.current?.open) return
      if (document.querySelector('dialog[open]') && !dialog.current?.open) return
      event.preventDefault()
      if (dialog.current?.open) close()
      else open()
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  return (
    <>
      <a className="skip" href="#main">
        {t('Skip to content')}
      </a>
      <Header terminal={open} />
      <main id="main" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="route-fallback" role="status">
              {t('Loading…')}
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects/:slug" element={<ProjectRoute />} />
            <Route path="*" element={<Missing />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="footer frame">
        <Brand />
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <Link
          to="/"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            })
          }
        >
          {t('Back to top')} <ArrowUp size={15} />
        </Link>
      </footer>
      <button
        ref={launcher}
        type="button"
        className="terminal-launch"
        onClick={open}
        aria-label={t('Open terminal')}
        title={t('Open terminal · Ctrl / Cmd + K')}
      >
        <SquareTerminal size={21} />
      </button>
      <dialog
        ref={dialog}
        className="terminal-dialog"
        aria-labelledby="terminal-title"
        onClose={() => {
          setOpened(false)
          launcher.current?.focus()
        }}
        onClick={(event) => {
          if (event.target === dialog.current) close()
        }}
      >
        {opened && (
          <div className="terminal-content">
            <Suspense fallback={<p id="terminal-title">{t('Loading terminal…')}</p>}>
              <Terminal close={close} />
            </Suspense>
          </div>
        )}
      </dialog>
      {pathname === '/' && <Intro />}
      <Cursor />
      <NavigationEffects />
    </>
  )
}
export default function App() {
  return (
    <BrowserRouter>
      <LocaleProvider>
        <Layout />
      </LocaleProvider>
    </BrowserRouter>
  )
}
