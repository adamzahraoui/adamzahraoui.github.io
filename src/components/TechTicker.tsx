import { portfolio } from '../data/portfolio'

/**
 * Seamless marquee of the technologies behind the projects. Pauses on hover
 * and stops completely when reduced motion is requested.
 */
export function TechTicker() {
  const { ticker } = portfolio

  return (
    <div
      role="group"
      className="ticker border-y border-line bg-surface/60"
      aria-label={`Tech stack: ${ticker.items.join(', ')}`}
    >
      <div className="ticker-track py-3">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 ? 'true' : undefined}
            className="flex shrink-0 items-center gap-6 pr-6 font-mono text-[11px] tracking-[0.16em] text-muted uppercase sm:gap-9 sm:pr-9"
          >
            <li className="flex items-center gap-2 font-semibold text-accent">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
              {ticker.label}
            </li>
            {ticker.items.map((item) => (
              <li key={item} className="flex items-center gap-6 sm:gap-9">
                <span>{item}</span>
                <span aria-hidden="true" className="text-line-strong">
                  /
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
