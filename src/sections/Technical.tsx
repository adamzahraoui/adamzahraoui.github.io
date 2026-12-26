import {
  ArrowUpRight,
  Box,
  CircleDot,
  Code2,
  Database,
  Layers,
  List,
  Network,
  RotateCcw,
  RotateCw,
  Terminal as TerminalIcon,
} from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { Mark, Label } from '../components/Identity'
import { local, projects, skills, technologyNotes } from '../data/portfolio'
import { useLocale } from '../locales/useLocale'
import { useMedia, useReduced } from '../lib/motion'
import { techIcons } from '../data/techIcons'

const icons = [Code2, Network, Database, TerminalIcon, Box, Layers]
const Orbit = lazy(() => import('../experiences/Orbit'))
export default function Technical() {
  const { lang, t } = useLocale()
  const [selected, setSelected] = useState(0)
  const [tech, setTech] = useState('')
  const [mode, setMode] = useState<'orbit' | 'list'>('orbit')
  const [near, setNear] = useState(false)
  const [angle, setAngle] = useState(0)
  const frame = useRef<HTMLDivElement>(null)
  const reduced = useReduced()
  const desktop = useMedia('(min-width: 850px) and (pointer: fine)')
  const group = skills[selected]
  function uses(techName: string, technologies: string[]) {
    if (['HTML5', 'CSS3', 'JavaScript'].includes(techName)) return technologies.includes('React')
    if (techName === 'GitHub') return true
    return technologies.includes(techName)
  }
  const related = projects.filter((project) =>
    tech ? uses(tech, project.tech) : group.items.some((item) => uses(item, project.tech)),
  )
  useEffect(() => {
    if (!frame.current || mode !== 'orbit') return
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting))
    observer.observe(frame.current)
    return () => observer.disconnect()
  }, [mode])
  function select(index: number) {
    setSelected(index)
    setTech('')
  }
  return (
    <section id="skills" className="section frame">
      <div className="section-heading" data-reveal>
        <div>
          <Label>{t('SKILLS')}</Label>
          <h2 className="section-title">
            {t('Technical')} <em>{t('universe.')}</em>
          </h2>
        </div>
        <div className="view-switch" aria-label={t('Skills view')}>
          <button aria-pressed={mode === 'orbit'} onClick={() => setMode('orbit')}>
            <CircleDot size={15} />
            {t('Orbit')}
          </button>
          <button aria-pressed={mode === 'list'} onClick={() => setMode('list')}>
            <List size={15} />
            {t('List')}
          </button>
        </div>
      </div>
      <div className="technical" data-reveal>
        {mode === 'orbit' && (
          <div ref={frame} className="orbit" aria-label={t('Technology categories')}>
            {desktop && near && !reduced && 'WebGL2RenderingContext' in window && (
              <Suspense fallback={null}>
                <Orbit selected={selected} angle={angle} />
              </Suspense>
            )}
            <div className="orbit-rings" aria-hidden="true" style={{ rotate: (angle % 12) * 12 + 'deg' }} />
            <div className="orbit-core">
              <Mark size={43} />
            </div>
            {skills.map((item, index) => {
              const Icon = icons[index]
              return (
                <button
                  key={item.id}
                  style={{ '--orbit-index': index } as React.CSSProperties}
                  className="orbit-node"
                  aria-pressed={selected === index}
                  onClick={() => select(index)}
                  aria-label={local(item.name, lang)}
                >
                  <Icon size={20} />
                  <span>{local(item.name, lang)}</span>
                </button>
              )
            })}
            <div className="orbit-controls">
              <button
                className="icon-button"
                onClick={() => setAngle(angle - 1)}
                aria-label={t('Rotate orbit left')}
              >
                <RotateCcw size={16} />
              </button>
              <button
                className="icon-button"
                onClick={() => setAngle(angle + 1)}
                aria-label={t('Rotate orbit right')}
              >
                <RotateCw size={16} />
              </button>
            </div>
          </div>
        )}
        {mode === 'list' && (
          <div className="skill-list" aria-label={t('Technology categories')}>
            {skills.map((item, index) => {
              const Icon = icons[index]
              return (
                <button key={item.id} aria-pressed={selected === index} onClick={() => select(index)}>
                  <Icon size={19} />
                  {local(item.name, lang)}
                  <ArrowUpRight size={15} />
                </button>
              )
            })}
          </div>
        )}
        <motion.div
          className="skill-info"
          key={group.id}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.24, ease: 'easeOut' }}
        >
          <span className="mono project-index">{String(selected + 1).padStart(2, '0')} / 06</span>
          <h3>{local(group.name, lang)}</h3>
          <p>{local(group.text, lang)}</p>
          <div className="tech-buttons">
            {group.items.map((item) => (
              <button
                key={item}
                aria-pressed={tech === item}
                data-related={
                  tech && tech !== item && related.some((project) => uses(item, project.tech))
                    ? true
                    : undefined
                }
                onClick={() => setTech(tech === item ? '' : item)}
              >
                {techIcons[item] && (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={techIcons[item]} fill="currentColor" />
                  </svg>
                )}
                {item}
              </button>
            ))}
          </div>
          {tech && (
            <p className="tech-description">
              {technologyNotes[tech] ? local(technologyNotes[tech], lang) : tech}
            </p>
          )}
          <div className="skill-related">
            <b className="mono">{t('RELATED PROJECTS')}</b>
            {related.length ? (
              related.map((project) => (
                <Link key={project.id} to={'/projects/' + project.id}>
                  {project.name}
                  <ArrowUpRight size={14} />
                </Link>
              ))
            ) : (
              <p>{t('Used in my development workflow.')}</p>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
