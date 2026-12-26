import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { profile, projects } from '../src/data/portfolio.ts'
import type { Project } from '../src/data/portfolio.ts'
import { structuredData } from '../src/lib/metadata.ts'

const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] || char,
  )
if ((await readdir('dist')).some((entry) => entry.toLowerCase() === 'akidoro'))
  throw new Error('The Akidoro Pages mount is reserved for its own repository')

const { renderPreview } = await import('../dist-ssr/entry-static.js')
const original = await readFile('dist/index.html', 'utf8')
const style = original.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+)">/)
const css = style ? await readFile('dist' + style[1], 'utf8') : ''
const template = style ? original.replace(style[0], () => '<style>' + css + '</style>') : original

const homeTitle = 'Adam Zahraoui — Full-Stack Developer | AKIRA'
const homeDescription =
  'Full-stack developer and DevOps enthusiast based in Morocco. Projects, coursework and contact information.'
function render(project: Project | null) {
  const title = project ? project.name + ' · AKIRA' : homeTitle
  const description = project ? project.summary[0] : homeDescription
  const url = profile.origin + (project ? '/projects/' + project.id : '/')
  const image = profile.origin + (project?.shots?.[0].src || '/images/akira-social.jpg')
  const schema = structuredData(project ?? undefined)
  const fallback = project
    ? ''
    : `<noscript><section id="work" class="frame section"><h2>Selected work</h2><ul>${projects.map((item) => `<li><a href="/projects/${item.id}">${escape(item.name)}</a></li>`).join('')}</ul><a href="mailto:${escape(profile.email)}">Email Adam</a></section></noscript>`
  let page = template.replace(/<title>.*?<\/title>/, `<title>${escape(title)}</title>`)
  const metadata = {
    description,
    'og:title': title,
    'og:description': description,
    'og:url': url,
    'og:image': image,
    'og:image:alt': project ? project.name : 'AKIRA wordmark and blue contour portrait of Adam Zahraoui',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
  }
  for (const [name, content] of Object.entries(metadata))
    page = page.replace(
      new RegExp(`(<meta (?:property|name)="${name}" content=")[^"]*`),
      (_match, start: string) => start + escape(content),
    )
  if (project) page = page.replace(/^.*rel="preload".*akira-contours.*\n/m, '')
  return page
    .replace(/(<link rel="canonical" href=")[^"]*/, (_match, start: string) => start + url)
    .replace(
      '</head>',
      `<script id="structured-data" type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>\n</head>`,
    )
    .replace(
      '<div id="root"></div>',
      () => renderPreview(project ?? undefined) + '<div id="root"></div>' + fallback,
    )
}
await writeFile('dist/index.html', render(null))
for (const project of projects) {
  const path = 'dist/projects/' + project.id
  await mkdir(path, { recursive: true })
  await writeFile(path + '/index.html', render(project))
}
const urls = ['/', ...projects.map((project) => '/projects/' + project.id), ...Object.values(profile.cv)]
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((path) => `  <url><loc>${profile.origin + path}</loc></url>`).join('\n')}\n</urlset>\n`,
)
