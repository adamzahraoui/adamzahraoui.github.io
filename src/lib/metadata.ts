import { local, profile } from '../data/portfolio.ts'
import type { Locale, Project } from '../data/portfolio.ts'

export function structuredData(project?: Project, lang: Locale = 'en') {
  if (project) {
    return {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: project.name,
      url: profile.origin + '/projects/' + project.id,
      description: local(project.summary, lang),
      image: profile.origin + (project.shots?.[0].src || '/images/akira-social.jpg'),
      contributor: { '@type': 'Person', name: profile.name, url: profile.origin },
      ...(project.repo ? { sameAs: project.repo } : {}),
      keywords: project.tech.join(', '),
    }
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    alternateName: profile.alias,
    jobTitle: local(profile.title, lang),
    address: { '@type': 'PostalAddress', addressCountry: 'MA' },
    alumniOf: { '@type': 'EducationalOrganization', name: '1337 School (UM6P)' },
    url: profile.origin + '/',
    image: profile.origin + profile.portrait,
    sameAs: [profile.github, profile.linkedin],
  }
}
