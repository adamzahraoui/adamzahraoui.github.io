import { local } from '../data/portfolio'
import type { Project } from '../data/portfolio'
import { useLocale } from '../locales/useLocale'

export function ProjectVisual({ project, shot = 0 }: { project: Project; shot?: number }) {
  const { lang, t } = useLocale()
  const picture = project.shots?.[shot]
  if (picture)
    return (
      <img
        src={picture.src}
        alt={local(picture.alt, lang)}
        loading="lazy"
        width={picture.width ?? 1400}
        height={picture.height ?? 900}
        className={
          picture.width && picture.height && picture.width < picture.height ? 'portrait-shot' : undefined
        }
      />
    )
  return (
    <div
      className="system-visual"
      role="img"
      aria-label={t('Architecture diagram: ') + project.diagram?.join(' → ')}
    >
      <span className="mono">
        {project.name.toUpperCase()} / {t('ARCHITECTURE')}
      </span>
      <div>
        {project.diagram?.map((step) => (
          <b key={step}>{step}</b>
        ))}
      </div>
    </div>
  )
}
