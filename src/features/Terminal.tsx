import { useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { SquareTerminal, X } from 'lucide-react'
import { journey, local, profile, projects, skills } from '../data/portfolio'
import { useLocale } from '../locales/useLocale'

export const terminalCommands = [
  'help',
  'whoami',
  'about',
  'open',
  'skills',
  'projects',
  'education',
  'experience',
  'github',
  'contact',
  'resume',
  'socials',
  'clear',
  'history',
  'theme',
  'exit',
]
const destinations = ['about', 'skills', 'work', 'journey', 'assistant', 'github', 'contact']
type Entry = { command: string; output: string; links?: { label: string; href: string }[] }
export default function Terminal({ close }: { close: () => void }) {
  const { lang, t } = useLocale()
  const navigate = useNavigate()
  const [entries, setEntries] = useState<Entry[]>([])
  const [history, setHistory] = useState<string[]>([])
  const [position, setPosition] = useState(0)
  const [value, setValue] = useState('')
  const field = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const prompt = 'akira@portfolio:~$'
  function run(raw: string) {
    const command = raw.trim().toLowerCase()
    if (!command) return
    const next = [...history, command].slice(-60)
    setHistory(next)
    setPosition(next.length)
    setValue('')
    let entry: Entry = { command, output: '' }
    switch (command) {
      case 'phase': {
        const root = document.documentElement
        root.dataset.phaseField = root.dataset.phaseField === 'ion' ? 'default' : 'ion'
        entry.output = t('Phase field shifted.')
        break
      }
      case 'exit':
        close()
        return
      case 'clear':
        setEntries([])
        return
      case 'help':
        entry.output =
          terminalCommands.join('  ') +
          '\n' +
          t('Try projects talentfit to open a case study.') +
          '\n' +
          t('The field has another phase.')
        break
      case 'open':
        entry.output = destinations.map((destination) => 'open ' + destination).join('\n')
        break
      case 'whoami':
        entry.output = [
          profile.name,
          local(profile.title, lang),
          '1337 School · 42 Network',
          local(profile.location, lang),
        ].join('\n')
        break
      case 'about':
        entry.output = profile.story.map((line) => local(line, lang)).join('\n\n')
        break
      case 'skills':
        entry.output = skills
          .map((group) => local(group.name, lang) + ': ' + group.items.join(', '))
          .join('\n')
        break
      case 'projects':
        entry.output = projects.map((project) => project.id + '  /  ' + project.name).join('\n')
        break
      case 'education':
      case 'experience':
        entry.output = journey.map((item) => item.year + '  ' + local(item.name, lang)).join('\n')
        break
      case 'github':
        entry.links = [{ label: 'GitHub', href: profile.github }]
        break
      case 'contact':
        entry.links = [{ label: profile.email, href: 'mailto:' + profile.email }]
        break
      case 'resume':
        entry.links = [
          { label: 'CV · EN', href: profile.cv.en },
          { label: 'CV · FR', href: profile.cv.fr },
        ]
        break
      case 'socials':
        entry.links = [
          { label: 'GitHub', href: profile.github },
          { label: 'LinkedIn', href: profile.linkedin },
        ]
        break
      case 'history':
        entry.output = next.map((row, index) => index + 1 + '  ' + row).join('\n')
        break
      case 'theme': {
        const root = document.documentElement
        const icy = root.dataset.terminalTheme !== 'ice'
        root.dataset.terminalTheme = icy ? 'ice' : 'default'
        entry.output = icy ? t('Ice accent enabled.') : t('Electric-blue accent enabled.')
        break
      }
      default: {
        const destination = command.startsWith('open ') ? command.slice(5).trim() : ''
        if (destinations.includes(destination)) {
          close()
          void navigate('/#' + destination)
          return
        }
        const slug = command.startsWith('projects ') ? command.slice(9).trim() : ''
        if (projects.some((project) => project.id === slug)) {
          close()
          void navigate('/projects/' + slug)
          return
        }
        entry = { command, output: t('Unknown command. Type help for available commands.') }
      }
    }
    setEntries((old) => [...old, entry].slice(-35))
    requestAnimationFrame(() => {
      if (log.current) log.current.scrollTop = log.current.scrollHeight
    })
    field.current?.focus()
  }
  function key(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      const target = Math.max(0, Math.min(history.length, position + (event.key === 'ArrowUp' ? -1 : 1)))
      setPosition(target)
      setValue(history[target] || '')
    }
    if (event.key === 'Tab' && value.trim()) {
      const options = [...terminalCommands, ...projects.map((project) => 'projects ' + project.id)]
      const match = options.find((command) => command.startsWith(value.toLowerCase()) && command !== value)
      if (match) {
        event.preventDefault()
        setValue(match)
      }
    }
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    run(value)
  }
  return (
    <>
      <header className="terminal-head">
        <SquareTerminal size={19} />
        <h2 id="terminal-title">akira@portfolio</h2>
        <button className="icon-button" onClick={close} aria-label={t('Close terminal')}>
          <X size={20} />
        </button>
      </header>
      <div className="terminal-log mono" ref={log} role="log" aria-label={t('Terminal output')}>
        <pre aria-hidden="true">{'   /\\   K I R A\n  /__\\  ───────'}</pre>
        <p>{t('Simulated portfolio terminal. Type help to explore.')}</p>
        {entries.map((entry, index) => (
          <div key={index} className="terminal-entry">
            <b>{prompt} </b>
            {entry.command}
            <p>{entry.output}</p>
            {entry.links?.map((link) => (
              <a key={link.href} href={link.href} download={link.href.endsWith('.pdf') || undefined}>
                {link.label} ↗
              </a>
            ))}
          </div>
        ))}
      </div>
      <div className="terminal-suggestions">
        {['help', 'whoami', 'projects', 'resume'].map((command) => (
          <button key={command} onClick={() => run(command)}>
            {command}
          </button>
        ))}
      </div>
      <form className="terminal-form mono" onSubmit={submit}>
        <label htmlFor="terminal-command">{prompt}</label>
        <input
          ref={field}
          id="terminal-command"
          aria-label={t('Terminal command')}
          autoFocus
          value={value}
          onKeyDown={key}
          maxLength={100}
          onChange={(event) => setValue(event.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
        <button aria-label={t('Run command')}>↵</button>
      </form>
    </>
  )
}
