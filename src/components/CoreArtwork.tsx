import { useEffect, useId, useRef, useState } from 'react'
import { Mark } from './Identity'
import { useFieldSignals } from '../experiences/field-state'
import type { CorePhase } from '../experiences/field-state'
import { useLocale } from '../locales/useLocale'

const tau = Math.PI * 2
const coordinates = Array.from({ length: 32 }, (_, index) => {
  const longitude = (index * tau) / 32
  const radius = 109 + Math.cos(longitude * 3) * 18
  return {
    x: 150 + Math.cos(longitude) * radius,
    y: 150 + Math.sin(longitude) * radius,
    size: index % 6 === 0 ? 2.8 : 1.15,
  }
})
const connections = coordinates.map((point, index) => [
  point,
  coordinates[(index + 5 + (index % 3)) % coordinates.length],
])
const labels = {
  idle: 'Idle',
  listening: 'Input active',
  processing: 'Processing',
  responding: 'Responding',
} as const

export function CoreArtwork({ phase }: { phase: CorePhase }) {
  const { t } = useLocale()
  const signals = useFieldSignals()
  const ink = useId()
  const figure = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!figure.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(figure.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const field = signals?.current
    if (!field) return
    field.core = phase
    return () => {
      field.core = 'idle'
    }
  }, [phase, signals])
  return (
    <figure ref={figure} className="neural-core" data-phase={phase} data-visible={visible}>
      <div className="core-stage" aria-hidden="true">
        <div className="core-aura" />
        <svg viewBox="0 0 300 300" fill="none" className="core-woven">
          <defs>
            <linearGradient id={ink} x1="25" y1="300" x2="300" y2="0" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3755ff" stopOpacity=".17" />
              <stop offset=".58" stopColor="#73abff" />
              <stop offset="1" stopColor="#85e3ff" stopOpacity=".19" />
            </linearGradient>
          </defs>
          <g className="core-neural">
            {connections.map(([a, b], index) => (
              <path
                key={index}
                d={`M${a.x} ${a.y} Q150 150 ${b.x} ${b.y}`}
                stroke={`url(#${ink})`}
                strokeWidth=".6"
              />
            ))}
            {coordinates.map((point, index) => (
              <circle
                key={index}
                cx={point.x}
                cy={point.y}
                r={point.size}
                fill={index % 3 === 0 ? '#c7f4ff' : '#518eff'}
              />
            ))}
          </g>
        </svg>
        <div className="core-emblem">
          <Mark size={58} />
        </div>
      </div>
      <figcaption className="mono">
        <i aria-hidden="true" />
        {t(labels[phase])}
      </figcaption>
    </figure>
  )
}
