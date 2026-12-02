/**
 * Decorative atmosphere behind the whole page: drifting aurora blobs, a faint
 * engineering grid and a film-grain layer. It has no content and no
 * interactions, so it is hidden from assistive technology.
 */
export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="ambient-orb ambient-orb-a" />
      <div className="ambient-orb ambient-orb-b" />
      <div className="ambient-orb ambient-orb-c" />
      <div className="ambient-grid" />
      <div className="ambient-noise" />
    </div>
  )
}
