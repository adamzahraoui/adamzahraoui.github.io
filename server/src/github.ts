import { profile } from '../../src/data/portfolio.ts'

const user = 'adamzahraoui'
const ttl = 30 * 60 * 1000
type Repo = {
  name: string
  html_url: string
  private: boolean
  fork: boolean
  language: string | null
  stargazers_count: number
}
type GitHubEvent = { public: boolean; type: string; repo: { name: string }; created_at: string }
type Day = { date: string; contributionCount: number; contributionLevel: string }
type Calendar = { totalContributions: number; days: Day[] }
const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']
let cache: { data: Awaited<ReturnType<typeof loadPublicGitHub>>; until: number } | undefined
let pending: Promise<Awaited<ReturnType<typeof loadPublicGitHub>> & { stale?: boolean }> | undefined
let retryAfter = 0

function get<T>(endpoint: string): Promise<T> {
  return fetch('https://api.github.com' + endpoint, {
    signal: AbortSignal.timeout(5500),
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'akira-portfolio',
    },
  }).then((response) => {
    if (!response.ok) {
      if (response.status === 429 || response.headers.get('x-ratelimit-remaining') === '0') {
        const retry = Number(response.headers.get('retry-after')) * 1000
        const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000 - Date.now()
        retryAfter = Math.max(retryAfter, Date.now() + Math.max(60_000, retry || reset))
      }
      throw new Error('GitHub HTTP ' + response.status)
    }
    return response.json() as Promise<T>
  })
}
async function publicCalendar(): Promise<Calendar | null> {
  const response = await fetch('https://github.com/users/' + user + '/contributions', {
    signal: AbortSignal.timeout(5500),
    headers: { 'Accept-Language': 'en', 'User-Agent': 'akira-portfolio' },
  })
  if (!response.ok) return null
  const markup = await response.text()
  if (markup.length > 1_000_000) return null
  const tooltips = new Map<string, number>()
  for (const match of markup.matchAll(
    /<tool-tip[^>]*for="(contribution-day-component-[\d-]+)"[^>]*>\s*(No|[\d,]+) contributions? on /g,
  )) {
    tooltips.set(match[1], match[2] === 'No' ? 0 : Number(match[2].replaceAll(',', '')))
  }
  const days: Day[] = []
  for (const cell of markup.matchAll(/<td\b[^>]*class="ContributionCalendar-day"[^>]*>/g)) {
    const date = cell[0].match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1]
    const id = cell[0].match(/id="(contribution-day-component-[\d-]+)"/)?.[1]
    const level = cell[0].match(/data-level="([0-4])"/)?.[1]
    const count = id ? tooltips.get(id) : undefined
    if (date && count !== undefined && level !== undefined)
      days.push({ date, contributionCount: count, contributionLevel: levels[Number(level)] })
  }
  days.sort((a, b) => a.date.localeCompare(b.date))
  return days.length >= 350 && new Set(days.map((day) => day.date)).size === days.length
    ? { days, totalContributions: days.reduce((sum, day) => sum + day.contributionCount, 0) }
    : null
}
export async function loadPublicGitHub() {
  const [account, firstPage, events, contributions] = await Promise.all([
    get<{ public_repos: number; followers: number }>('/users/' + user),
    get<Repo[]>('/users/' + user + '/repos?type=owner&per_page=100&sort=updated'),
    get<GitHubEvent[]>('/users/' + user + '/events/public?per_page=12').catch(() => null),
    publicCalendar().catch(() => null),
  ])
  const nextPages = await Promise.all(
    Array.from({ length: Math.max(0, Math.ceil(account.public_repos / 100) - 1) }, (_, index) =>
      get<Repo[]>('/users/' + user + '/repos?type=owner&per_page=100&sort=updated&page=' + String(index + 2)),
    ),
  )
  const repos = [...firstPage, ...nextPages.flat()].filter((repo) => !repo.private)
  const counts = new Map<string, number>()
  for (const repo of repos)
    if (repo.language && !repo.fork) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1)
  return {
    asOf: new Date().toISOString(),
    repos: account.public_repos,
    followers: account.followers,
    stars: repos.filter((repo) => !repo.fork).reduce((sum, repo) => sum + repo.stargazers_count, 0),
    languages: [...counts]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    featured: repos
      .filter((repo) => ['Akidoro', 'zahraoui-cover', '42-Inception', 'ft_IRC_server'].includes(repo.name))
      .map((repo) => ({ name: repo.name, url: repo.html_url })),
    activity:
      events
        ?.filter((event) => event.public === true && /^[\w.-]+\/[\w.-]+$/.test(event.repo.name))
        .slice(0, 4)
        .map((event) => ({ type: event.type, name: event.repo.name, date: event.created_at })) ?? null,
    calendar: contributions,
    url: profile.github,
  }
}
export async function githubActivity() {
  if (cache && cache.until > Date.now()) return cache.data
  if (retryAfter > Date.now()) {
    if (cache) return { ...cache.data, stale: true }
    throw new Error('GitHub refresh temporarily paused')
  }
  if (!pending)
    pending = loadPublicGitHub()
      .then((data) => {
        cache = { data, until: Date.now() + ttl }
        return data
      })
      .catch((error) => {
        retryAfter = Math.max(retryAfter, Date.now() + 60_000)
        if (!cache) throw error
        return { ...cache.data, stale: true }
      })
      .finally(() => {
        pending = undefined
      })
  return pending
}
