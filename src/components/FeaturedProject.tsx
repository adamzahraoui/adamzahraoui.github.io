import { useRef, useState, type KeyboardEvent } from 'react'
import { ArrowUpRight, GitFork, Maximize2 } from 'lucide-react'
import type { Project } from '../data/portfolio'
import { Reveal } from './Reveal'

interface FeaturedProjectProps {
  project: Project
}

/** Full-width showcase for the project flagged as `featured` in the data file. */
export function FeaturedProject({ project }: FeaturedProjectProps) {
  const previews = project.preview ?? []
  const [active, setActive] = useState(0)
  const current = previews[active] ?? previews[0]
  const switcherRef = useRef<Array<HTMLButtonElement | null>>([])

  const onSwitcherKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (previews.length < 2) return
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const step = event.key === 'ArrowRight' ? 1 : -1
    const next = (active + step + previews.length) % previews.length
    setActive(next)
    switcherRef.current[next]?.focus()
  }

  return (
    <Reveal>
      <div className="holo-frame rounded-[26px] p-px shadow-[var(--shadow)]">
        <div className="grid overflow-hidden rounded-[25px] bg-surface lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="relative border-b border-line p-6 sm:p-8 lg:border-r lg:border-b-0 lg:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft px-2.5 py-1 font-mono text-[11px] tracking-wide text-accent uppercase">
                <span aria-hidden="true">◈</span> Featured build
              </span>
              {project.status ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-2.5 py-1 font-mono text-[11px] tracking-wide text-muted">
                  <span className="status-dot h-1.5 w-1.5 rounded-full" aria-hidden="true" />
                  {project.status}
                </span>
              ) : null}
            </div>

            <h3 className="holo-text mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
              {project.name}
            </h3>
            <p className="mt-2 font-mono text-xs text-accent sm:text-sm">{project.tagline}</p>
            <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
              {project.description}
            </p>

            <ul className="mt-5 space-y-2.5">
              {project.details.map((detail) => (
                <li key={detail} className="flex gap-2.5 text-sm leading-relaxed text-muted">
                  <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>

            {project.tech.length > 0 ? (
              <ul className="mt-6 flex list-none flex-wrap gap-2 p-0">
                {project.tech.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-md border border-line bg-surface-2 px-2 py-1 font-mono text-[11px] text-ink"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            ) : null}

            {project.metrics?.length ? (
              <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-line pt-5">
                {project.metrics.map((metric) => (
                  <div key={metric.label}>
                    <dt className="font-mono text-[10px] tracking-[0.12em] text-muted uppercase">
                      {metric.label}
                    </dt>
                    <dd className="mt-1 text-lg font-semibold tracking-tight text-ink">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-accent-strong"
              >
                <GitFork size={15} aria-hidden="true" />
                Explore the repository
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              {project.role ? (
                <span className="font-mono text-[11px] text-muted">// {project.role}</span>
              ) : null}
            </div>
          </div>

          {current ? (
            <div className="relative isolate flex flex-col justify-center overflow-hidden bg-bg-elevated p-5 sm:p-7">
              <div className="preview-halo -z-10" aria-hidden="true" />

              <a
                href={current.src}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`Open the ${current.label} screenshot full size in a new tab`}
                className="group block overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow)] transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-elevated focus-visible:outline-none"
              >
                <div className="flex items-center gap-2 border-b border-line bg-surface-2 px-4 py-2.5">
                  <span className="flex gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-line-strong" />
                    <span className="h-2 w-2 rounded-full bg-line-strong" />
                    <span className="h-2 w-2 rounded-full bg-accent" />
                  </span>
                  <span className="truncate font-mono text-[11px] text-muted">
                    127.0.0.1:8088 / {current.label}
                  </span>
                  <span className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] tracking-wider text-accent uppercase">
                    <Maximize2 size={11} aria-hidden="true" />
                    <span className="hidden sm:inline">Open</span>
                  </span>
                </div>

                <div className="scanlines relative aspect-[144/100] w-full overflow-hidden bg-surface-2">
                  {previews.map((preview, index) => (
                    <img
                      key={preview.src}
                      src={preview.src}
                      srcSet={preview.srcSet}
                      sizes="(min-width: 1024px) 641px, calc(100vw - 42px)"
                      alt={preview.alt}
                      width={1280}
                      height={889}
                      loading="eager"
                      decoding="async"
                      fetchPriority={index === 0 ? 'high' : 'low'}
                      aria-hidden={index !== active}
                      className={`absolute inset-0 h-full w-full object-cover object-top transition-[opacity,transform] duration-500 ease-out group-hover:scale-[1.015] ${
                        index === active ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  ))}
                  <span className="hud-corners absolute inset-0" aria-hidden="true" />
                  <span className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-white uppercase opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 size={11} aria-hidden="true" /> View full size
                  </span>
                </div>
              </a>

              <div
                className="mt-4 flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Project screenshots"
                onKeyDown={onSwitcherKeyDown}
              >
                {previews.map((preview, index) => (
                  <button
                    key={preview.src}
                    type="button"
                    ref={(element) => {
                      switcherRef.current[index] = element
                    }}
                    onClick={() => setActive(index)}
                    aria-pressed={index === active}
                    className={`inline-flex min-h-10 items-center rounded-md border px-3 py-2 font-mono text-[11px] transition-colors ${
                      index === active
                        ? 'border-accent bg-accent-soft text-accent'
                        : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {preview.label}
                  </button>
                ))}
              </div>

              <p className="mt-3 font-mono text-[11px] text-muted">
                // click the preview for full size · screenshots from an isolated staging instance
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </Reveal>
  )
}
