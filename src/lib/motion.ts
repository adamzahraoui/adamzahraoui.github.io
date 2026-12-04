import type { CSSProperties } from 'react'

/**
 * Returns the inline style used to stagger an entrance animation.
 * Shared by `Reveal` and the hero so the custom property is written once.
 */
export function revealDelay(delayMs: number): CSSProperties {
  return { '--reveal-delay': `${delayMs}ms` } as CSSProperties
}
