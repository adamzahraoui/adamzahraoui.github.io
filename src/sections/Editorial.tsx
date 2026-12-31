import { ArrowUpRight, CornerDownRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { Label, Out } from '../components/Identity'
import { local, profile, journey, projects } from '../data/portfolio'
import { ProjectVisual } from '../components/ProjectVisual'
import { useLocale } from '../locales/useLocale'
import { useReduced } from '../lib/motion'

export function useReveals() {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReduced()
  useEffect(() => {
    if (reduced) return
    let cleanup: (() => void) | undefined
    let cancelled = false
    const request = window.setTimeout(async () => {
      const motion = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).catch(() => null)
      if (cancelled || !motion) return
      const [{ default: gsap }, { ScrollTrigger }] = motion
      gsap.registerPlugin(ScrollTrigger)
      const scope = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((node) => {
          gsap.fromTo(
            node,
            { y: 18 },
            {
              y: 0,
              duration: 0.76,
              ease: 'power2.out',
              scrollTrigger: { trigger: node, start: 'top 90%', once: true },
            },
          )
        })
        gsap.utils.toArray<HTMLElement>('[data-project-preview]').forEach((node) => {
          gsap.fromTo(
            node,
            { clipPath: 'inset(0 8% 0 0)' },
            {
              clipPath: 'inset(0)',
              duration: 0.92,
              ease: 'power3.out',
              clearProps: 'clipPath',
              scrollTrigger: { trigger: node, start: 'top 83%', once: true },
            },
          )
        })
        const line = ref.current?.querySelector('.timeline-line')
        if (line)
          gsap.fromTo(
            line,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: { trigger: '.timeline', start: 'top 80%', end: 'bottom 70%', scrub: true },
            },
          )
      }, ref)
      cleanup = () => scope.revert()
    }, 1150)
    return () => {
      cancelled = true
      window.clearTimeout(request)
      cleanup?.()
    }
  }, [reduced])
  return ref
}
export function About() {
  const { lang, t } = useLocale()
  return (
    <section className="section frame about" id="about">
      <div className="about-copy" data-reveal>
        <Label>{t('ABOUT ME')}</Label>
        <h2 className="section-title">
          {t('Behind the')} <em>{t('code.')}</em>
        </h2>
        {profile.story.map((paragraph) => (
          <p key={paragraph[0]}>{local(paragraph, lang)}</p>
        ))}
        <p className="about-interests">{local(profile.interests, lang)}</p>
        <dl className="about-facts">
          <div>
            <dt>{t('Based in')}</dt>
            <dd>{local(profile.location, lang)}</dd>
          </div>
          <div>
            <dt>{t('Education')}</dt>
            <dd>1337 School · 42 Network</dd>
          </div>
          <div>
            <dt>{t('Languages')}</dt>
            <dd>{local(profile.languages, lang)}</dd>
          </div>
        </dl>
        <details className="about-sharing">
          <summary>{t('Community presentation')}</summary>
          <p>{t('Sharing programming concepts, discussing ideas and learning together.')}</p>
          <img
            src="/images/knowledge-presentation.jpg"
            alt={t('Audience in front of the presentation slides')}
            width="1179"
            height="750"
            loading="lazy"
          />
        </details>
      </div>
      <figure className="about-photo" data-reveal>
        <img
          src="/images/knowledge-speaking.webp"
          alt={t('Adam presenting beside a whiteboard at 1337')}
          width="800"
          height="1000"
          loading="lazy"
        />
        <figcaption className="mono">
          <span>+</span> {t('Sharing knowledge at 1337')}
        </figcaption>
      </figure>
    </section>
  )
}
export function Work() {
  const { lang, t } = useLocale()
  const reduced = useReduced()
  const [lead, ...rest] = projects
  const [leadShot, setLeadShot] = useState(0)
  const [cardShots, setCardShots] = useState<Record<string, number>>({})
  return (
    <section className="section frame" id="work">
      <div className="section-heading" data-reveal>
        <div>
          <Label>{t('PORTFOLIO')}</Label>
          <h2 className="section-title">
            {t('Selected')} <em>{t('work.')}</em>
          </h2>
        </div>
        <Out href={profile.github}>{t('More on GitHub')}</Out>
      </div>
      <article className="work-lead" data-reveal>
        <div className="lead-visual" data-project-preview="">
          <Link to={'/projects/' + lead.id} className="lead-shot" data-cursor={t('View')}>
            <motion.div
              className="lead-shot-image"
              key={leadShot}
              initial={reduced ? false : { opacity: 0, scale: 1.018 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reduced ? 0 : 0.42, ease: 'easeOut' }}
            >
              <ProjectVisual project={lead} shot={leadShot} />
            </motion.div>
          </Link>
          {(lead.shots?.length ?? 0) > 1 && (
            <div className="lead-gallery" role="group" aria-label={t('Project screenshots')}>
              <span className="mono">
                {String(leadShot + 1).padStart(2, '0')} / {String(lead.shots?.length).padStart(2, '0')}
              </span>
              <div>
                {lead.shots?.map((shot, index) => (
                  <button
                    key={shot.src}
                    type="button"
                    aria-label={local(shot.alt, lang)}
                    aria-pressed={leadShot === index}
                    onClick={() => setLeadShot(index)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="lead-copy">
          <span className="mono project-index">01 / {local(lead.status, lang)}</span>
          <h3>
            {lead.name}
            <span>.</span>
          </h3>
          <span className="project-role">{local(lead.role, lang)}</span>
          <p>{local(lead.summary, lang)}</p>
          <ul className="tags">
            {lead.tech.slice(0, 4).map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
          <Link className="text-link" to={'/projects/' + lead.id}>
            {t('Read case study')}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </article>
      <div className="project-grid">
        {rest.map((project, index) => (
          <article
            className={
              'project-card ' +
              (project.shots ? 'project-screen' : 'project-system') +
              (index === 0 ? ' project-card-wide' : '')
            }
            data-project={project.id}
            key={project.id}
            data-reveal
          >
            <div className="project-card-media" data-project-preview={project.shots ? '' : undefined}>
              <Link to={'/projects/' + project.id} className="project-card-visual" data-cursor={t('View')}>
                <span className="project-card-index mono">
                  0{index + 2} <i>/</i> {local(project.type, lang)}
                </span>
                <motion.div
                  className="project-card-image"
                  key={cardShots[project.id] ?? 0}
                  initial={reduced ? false : { opacity: 0, scale: 1.018 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: reduced ? 0 : 0.38, ease: 'easeOut' }}
                >
                  <ProjectVisual project={project} shot={cardShots[project.id] ?? 0} />
                </motion.div>
                <span className="project-card-open" aria-hidden="true">
                  <ArrowUpRight size={20} />
                </span>
              </Link>
              {(project.shots?.length ?? 0) > 1 && (
                <div className="project-card-gallery" role="group" aria-label={t('Project screenshots')}>
                  <span className="mono">
                    {String((cardShots[project.id] ?? 0) + 1).padStart(2, '0')} /{' '}
                    {String(project.shots?.length).padStart(2, '0')}
                  </span>
                  {project.shots?.map((shot, shotIndex) => (
                    <button
                      key={shot.src}
                      type="button"
                      aria-label={local(shot.alt, lang)}
                      aria-pressed={(cardShots[project.id] ?? 0) === shotIndex}
                      onClick={() => setCardShots((current) => ({ ...current, [project.id]: shotIndex }))}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="project-card-copy">
              <span className="project-role">
                {local(project.role, lang)}{' '}
                <span className="project-status">· {local(project.status, lang)}</span>
              </span>
              <h3>
                <Link to={'/projects/' + project.id}>
                  {project.name}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              </h3>
              <p>{local(project.summary, lang)}</p>
              <ul className="tags">
                {project.tech.slice(0, 3).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <Link className="text-link" to={'/projects/' + project.id}>
                {t('Read case study')}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
export function Journey() {
  const { lang, t } = useLocale()
  return (
    <section className="section frame journey" id="journey">
      <div className="journey-heading" data-reveal>
        <Label>{t('EDUCATION')}</Label>
        <h2 className="section-title">
          {t('From C to')} <em>full-stack.</em>
        </h2>
        <p>{t('My path through systems programming, web applications and infrastructure.')}</p>
      </div>
      <div className="timeline">
        <div className="timeline-line" aria-hidden="true" />
        {journey.map((entry) => (
          <details
            className="milestone"
            key={entry.year}
            open={entry === journey[0] || undefined}
            data-reveal
          >
            <summary>
              <span className="mono">{entry.year}</span>
              <h3>{local(entry.name, lang)}</h3>
              <span className="expand" aria-hidden="true" />
            </summary>
            <div className="milestone-body">
              <p>{local(entry.text, lang)}</p>
              {entry.projects.length > 0 && (
                <ul>
                  {entry.projects.map((id) => (
                    <li key={id}>
                      <Link to={'/projects/' + id}>
                        <CornerDownRight size={13} />
                        {projects.find((project) => project.id === id)?.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
