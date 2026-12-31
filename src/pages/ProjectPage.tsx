import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useLayoutEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Label, Out } from '../components/Identity'
import { local, projects } from '../data/portfolio'
import type { Project } from '../data/portfolio'
import { useLocale } from '../locales/useLocale'
import { ProjectVisual } from '../components/ProjectVisual'

export default function ProjectPage({ project, preview = false }: { project: Project; preview?: boolean }) {
  const { t, lang } = useLocale()
  const [shot, setShot] = useState(0)
  useLayoutEffect(() => {
    if (!preview) document.getElementById('static-preview')?.remove()
  }, [preview])
  const index = projects.findIndex((item) => item.id === project.id)
  const previous = projects[(index + projects.length - 1) % projects.length]
  const next = projects[(index + 1) % projects.length]
  const facts = [
    [t('The problem'), project.problem],
    [t('The solution'), project.solution],
    [t('Architecture'), project.architecture],
    [t('Technical decisions and challenges'), project.decisions],
    [t('What I learned'), project.lesson],
  ] as const
  return (
    <article className="frame case-study">
      <Link to="/#work" className="text-link case-back">
        <ArrowLeft size={17} />
        {t('All projects')}
      </Link>
      <div className="case-heading">
        <Label>
          {String(index + 1).padStart(2, '0')} / {local(project.type, lang)}
        </Label>
        <h1>
          {project.name}
          <span>.</span>
        </h1>
        <p>{local(project.summary, lang)}</p>
        <div className="case-meta">
          <span>{local(project.role, lang)}</span>
          <span>{local(project.status, lang)}</span>
          {project.repo ? (
            <Out href={project.repo}>{t('Repository')}</Out>
          ) : (
            <span>{t('Private project · screenshots only')}</span>
          )}
          {project.demo && <Out href={project.demo}>{t('Live demo')}</Out>}
        </div>
      </div>
      <figure className="case-visual">
        <ProjectVisual project={project} shot={shot} />
        {project.shots && project.shots.length > 1 && (
          <figcaption>
            {project.shots.map((item, i) => (
              <button key={item.src} aria-pressed={shot === i} disabled={preview} onClick={() => setShot(i)}>
                {String(i + 1).padStart(2, '0')} · {local(item.alt, lang)}
              </button>
            ))}
          </figcaption>
        )}
      </figure>
      <div className="case-body">
        <aside>
          <div className="eyebrow">
            <span />
            {t('TECHNOLOGY STACK')}
          </div>
          <ul className="tags">
            {project.tech.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </aside>
        <div>
          {facts.slice(0, 2).map(([title, copy]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{local(copy, lang)}</p>
            </section>
          ))}
          <section>
            <h2>{t('My responsibilities')}</h2>
            <ul className="case-features">
              {project.features.map((item) => (
                <li key={item[0]}>{local(item, lang)}</li>
              ))}
            </ul>
          </section>
          {facts.slice(2).map(([title, copy]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{local(copy, lang)}</p>
            </section>
          ))}
        </div>
      </div>
      <nav className="case-project-nav" aria-label={t('Project navigation')}>
        <Link className="text-link" to={'/projects/' + previous.id}>
          <ArrowLeft size={17} /> {t('Previous project')}: {previous.name}
        </Link>
        <Link className="text-link" to="/#work">
          {t('All projects')}
        </Link>
        <Link className="text-link" to="/#contact">
          {t('Contact me')}
        </Link>
      </nav>
      <Link className="case-next" to={'/projects/' + next.id}>
        <div>
          <span className="mono">{t('NEXT PROJECT')}</span>
          <strong>{next.name}</strong>
        </div>
        <ArrowRight size={32} />
      </Link>
    </article>
  )
}
