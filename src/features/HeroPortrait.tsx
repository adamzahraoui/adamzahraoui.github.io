import type { PointerEvent } from 'react'
import { useMedia, useReduced } from '../lib/motion'
import { useLocale } from '../locales/useLocale'

const sizes = '(max-width: 460px) 100vw, (max-width: 640px) 420px, 52vw'

export function HeroPortrait() {
  const { t } = useLocale()
  const interactive = useMedia('(hover: hover) and (pointer: fine)')
  const reduced = useReduced()

  function steer(event: PointerEvent<HTMLDivElement>) {
    if (!interactive || reduced || event.pointerType !== 'mouse') return
    const stage = event.currentTarget
    const bounds = stage.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width
    const y = (event.clientY - bounds.top) / bounds.height
    stage.style.setProperty('--portrait-x', String(x - 0.5))
    stage.style.setProperty('--portrait-y', String(y - 0.5))
  }

  function center(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty('--portrait-x')
    event.currentTarget.style.removeProperty('--portrait-y')
  }

  return (
    <div className="portrait-stage" onPointerMove={steer} onPointerLeave={center}>
      <div className="portrait-ambient" aria-hidden="true" />
      <div className="portrait-reveal">
        <div className="portrait-figure">
          <div className="portrait-subject">
            <img
              className="portrait-image"
              src="/images/hero-portrait-800.webp"
              srcSet="/images/hero-portrait-480.webp 480w, /images/hero-portrait-800.webp 800w, /images/hero-portrait-1120.webp 1120w"
              sizes={sizes}
              alt={t('Portrait of Adam Zahraoui')}
              width="800"
              height="800"
              fetchPriority="high"
            />
            <div className="portrait-key-light" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  )
}
