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
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Link, useLocation } from 'react-router-dom'
import { Mark, Label } from '../components/Identity'
import { local, projects, skills, technologyNotes } from '../data/portfolio'
import { useLocale } from '../locales/useLocale'
import { useReduced } from '../lib/motion'
import { techIcons } from '../data/techIcons'
import { useFieldSignals } from '../experiences/field-state'

const icons = [Code2, Network, Database, TerminalIcon, Box, Layers]

const links = skills.flatMap((source, a) =>
  skills.flatMap((target, b) =>
    b > a &&
    projects.some(
      (project) =>
        source.items.some((item) => project.tech.includes(item)) &&
        target.items.some((item) => project.tech.includes(item)),
    )
      ? [[a, b]]
      : [],
  ),
)
export default function Technical() {
  const { lang, t } = useLocale()
  const [selected, setSelected] = useState(0)
  const [tech, setTech] = useState('')
  const [mode, setMode] = useState<'orbit' | 'list'>('orbit')
  const [angle, setAngle] = useState(0)
  const reduced = useReduced()
  const signals = useFieldSignals()
  const location = useLocation()
  const nodes = skills.map((_, index) => {
    const phase = (index * Math.PI) / 3 - Math.PI / 2 + (angle * Math.PI) / 15
    return { x: 50 + Math.cos(phase) * 32, y: 50 + Math.sin(phase) * 33, depth: Math.cos(phase + 0.64) }
  })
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
    if (!signals) return
    signals.current.category = selected
    signals.current.angle = angle
    signals.current.list = mode === 'list'
  }, [signals, selected, angle, mode])
  useEffect(() => {
    const index = skills.findIndex((item) => item.id === location.state?.skill)
    if (location.hash === '#skills' && index >= 0) {
      setSelected(index)
      setTech('')
    }
  }, [location])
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
          <div className="orbit" aria-label={t('Technology categories')}>
            <div className="orbit-rings" aria-hidden="true" style={{ rotate: (angle % 12) * 12 + 'deg' }} />
            <svg
              className="knowledge-edges"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              {links.map(([a, b]) => (
                <line
                  key={a + '-' + b}
                  x1={nodes[a].x}
                  y1={nodes[a].y}
                  x2={nodes[b].x}
                  y2={nodes[b].y}
                  data-highlight={a === selected || b === selected}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            <div className="orbit-core">
              <Mark size={43} />
            </div>
            {skills.map((item, index) => {
              const Icon = icons[index]
              return (
                <button
                  key={item.id}
                  style={
                    {
                      '--node-x': nodes[index].x + '%',
                      '--node-y': nodes[index].y + '%',
                      '--node-scale': 1 + nodes[index].depth * 0.07,
                    } as React.CSSProperties
                  }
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
