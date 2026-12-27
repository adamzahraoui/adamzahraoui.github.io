import { GitFork, Star, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { GithubIcon } from '../components/BrandIcons'
import { Label, Out } from '../components/Identity'
import { profile } from '../data/portfolio'
import { apiFetch, staticOnly } from '../lib/runtime'
import { useLocale } from '../locales/useLocale'

type Feed = {
  asOf: string
  stale?: boolean
  repos: number
  followers: number
  stars: number
  languages: { name: string; count: number }[]
  featured: { name: string; url: string }[]
  activity: { type: string; name: string; date: string }[] | null
  calendar: null | {
    totalContributions: number
    days: { date: string; contributionCount: number; contributionLevel: string }[]
  }
}
const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']
const events: Record<string, readonly [string, string]> = {
  PushEvent: ['Pushed commits', 'Commits envoyés'],
  CreateEvent: ['Created a ref', 'Référence créée'],
  PullRequestEvent: ['Pull request activity', 'Activité de pull request'],
  IssuesEvent: ['Issue activity', 'Activité sur un ticket'],
  WatchEvent: ['Starred a repository', 'Dépôt ajouté aux favoris'],
  ForkEvent: ['Forked a repository', 'Dépôt dupliqué'],
}

export default function GitHubSection() {
  const { t, lang } = useLocale()
  const section = useRef<HTMLElement>(null)
  const [data, setData] = useState<Feed>()
  const [state, setState] = useState<'waiting' | 'loading' | 'ok' | 'empty' | 'snapshot'>('waiting')
  const [attempt, setAttempt] = useState(0)
  const [selectedDay, setSelectedDay] = useState(0)
  useEffect(() => {
    if (!section.current) return
    const controller = new AbortController()
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setState('loading')
        try {
          if (!staticOnly) {
            const response = await apiFetch('/github', { signal: controller.signal }, 13_000)
            if (!response.ok) throw new Error('GitHub unavailable')
            const feed = (await response.json()) as Feed
            if (!Array.isArray(feed.languages) || !Array.isArray(feed.featured) || !feed.asOf)
              throw new Error('Invalid GitHub feed')
            if (!controller.signal.aborted) {
              setData(feed)
              setState('ok')
            }
            return
          }
        } catch {
          if (controller.signal.aborted) return
        }
        try {
          const { default: snapshot } = await import('../data/github-snapshot.json')
          if (!controller.signal.aborted) {
            setData(snapshot)
            setState('snapshot')
          }
        } catch {
          if (!controller.signal.aborted) setState('empty')
        }
      },
      { rootMargin: '260px' },
    )
    observer.observe(section.current)
    return () => {
      observer.disconnect()
      controller.abort()
    }
  }, [attempt])
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' })
  const cells = data?.calendar?.days ?? []
  const chosen = cells[selectedDay]
  const day = chosen ? date.format(new Date(chosen.date)) + ' · ' + chosen.contributionCount : ''
  return (
    <section id="github" ref={section} className="section frame github-section">
      <div className="section-heading">
        <div>
          <Label>{t('OPEN SOURCE')}</Label>
          <h2 className="section-title">
            GitHub <em>{t('activity.')}</em>
          </h2>
        </div>
        <Out href={profile.github}>@adamzahraoui</Out>
      </div>
      {!data ? (
        <div className="github-empty">
          <GithubIcon size={24} />
          <p role="status">
            {state === 'empty'
              ? t('Public activity is temporarily unavailable.')
              : t('Loading public GitHub activity…')}
          </p>
          {state === 'empty' && (
            <button className="button secondary" onClick={() => setAttempt((a) => a + 1)}>
              {t('Retry')}
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="github-stats">
            {[
              [data.repos, t('Public repositories'), GitFork],
              [data.followers, t('Followers'), Users],
              [data.stars, t('Stars received'), Star],
            ].map(([value, name, Icon]) => {
              const StatIcon = Icon as typeof Star
              return (
                <div key={String(name)}>
                  <StatIcon size={21} />
                  <strong>{Number(value).toLocaleString(lang)}</strong>
                  <span>{String(name)}</span>
                </div>
              )
            })}
          </div>
          <div className="github-detail">
            <div>
              <h3>{t('Primary languages')}</h3>
              <p className="small-muted">{t('By public repository, excluding forks')}</p>
              {data.languages.length ? (
                <ul className="languages">
                  {data.languages.map((item) => (
                    <li key={item.name}>
                      <span>{item.name}</span>
                      <div>
                        <i
                          style={{ width: Math.round((100 * item.count) / data.languages[0].count) + '%' }}
                        />
                      </div>
                      <b>{item.count}</b>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{t('No languages reported.')}</p>
              )}
            </div>
            <div>
              <h3>{t('Recent public activity')}</h3>
              {data.activity?.length ? (
                <ul className="activity">
                  {data.activity.map((event, index) => (
                    <li key={event.date + index}>
                      <span>{events[event.type]?.[lang === 'fr' ? 1 : 0] ?? t('Repository activity')}</span>
                      <a href={'https://github.com/' + event.name}>{event.name}</a>
                      <time dateTime={event.date}>{date.format(new Date(event.date))}</time>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="small-muted">{t('No recent public events available.')}</p>
              )}
              <div className="featured-repos">
                {data.featured.map((repo) => (
                  <Out key={repo.name} href={repo.url}>
                    {repo.name}
                  </Out>
                ))}
              </div>
            </div>
          </div>
          {data.calendar ? (
            <div className="calendar">
              <h3>
                {data.calendar.totalContributions.toLocaleString(lang)} {t('contributions in the last year')}
              </h3>
              <div className="heatmap" role="img" aria-label={t('Contribution calendar')}>
                {cells.map((cell, index) => {
                  const label = date.format(new Date(cell.date)) + ' · ' + cell.contributionCount
                  const dateValue = new Date(cell.date + 'T00:00Z'),
                    first = new Date(cells[0].date + 'T00:00Z')
                  const week =
                    Math.floor(
                      ((dateValue.getTime() - first.getTime()) / 86_400_000 + first.getUTCDay()) / 7,
                    ) + 1
                  return (
                    <span
                      className={selectedDay === index ? 'calendar-selected' : ''}
                      key={cell.date}
                      style={
                        {
                          '--cell-level': Math.max(0, levels.indexOf(cell.contributionLevel)),
                          gridColumn: week,
                          gridRow: dateValue.getUTCDay() + 1,
                        } as React.CSSProperties
                      }
                      title={label}
                      onPointerEnter={(event) => {
                        if (event.pointerType === 'mouse') setSelectedDay(index)
                      }}
                    />
                  )
                })}
              </div>
              <div className="calendar-controls">
                <label className="sr-only" htmlFor="calendar-day">
                  {t('Explore contribution days')}
                </label>
                <input
                  id="calendar-day"
                  type="range"
                  min={0}
                  max={cells.length - 1}
                  value={selectedDay}
                  aria-valuetext={day}
                  onChange={(event) => setSelectedDay(event.currentTarget.valueAsNumber)}
                />
                <output className="small-muted" htmlFor="calendar-day">
                  {day}
                </output>
              </div>
              <Out href={profile.github + '#contribution-activity'}>{t('Open on GitHub')}</Out>
            </div>
          ) : (
            <Out href={profile.github + '#contribution-activity'}>{t('Contribution calendar on GitHub')}</Out>
          )}
          <p className="mono github-time">
            {state === 'snapshot'
              ? t('Published snapshot')
              : data.stale
                ? t('Cached snapshot')
                : t('Fetched')}{' '}
            {date.format(new Date(data.asOf))}
          </p>
        </>
      )}
    </section>
  )
}
