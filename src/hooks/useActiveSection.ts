import { useEffect, useState } from 'react'

export function useActiveSection(hashes: string[], path: string) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    if (path !== '/') return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) setActive('#' + visible.target.id)
        else
          setActive((previous) =>
            entries.some((entry) => '#' + entry.target.id === previous) ? null : previous,
          )
      },
      { rootMargin: '-32% 0px -61% 0px' },
    )
    const observed = new Set<HTMLElement>()
    function connect() {
      for (const hash of hashes) {
        const section = document.getElementById(hash.slice(1))
        if (section && !observed.has(section)) {
          observed.add(section)
          observer.observe(section)
        }
      }
      if (observed.size === hashes.length) changes.disconnect()
    }
    const changes = new MutationObserver(connect)
    changes.observe(document.getElementById('main')!, { childList: true, subtree: true })
    connect()
    return () => {
      changes.disconnect()
      observer.disconnect()
    }
  }, [hashes, path])
  return active
}
