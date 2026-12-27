import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { Header } from './components/Header'
import { LocaleProvider } from './locales/useLocale'
import { Hero } from './sections/Hero'
import ProjectPage from './pages/ProjectPage'
import type { Project } from './data/portfolio'

export function renderPreview(project?: Project) {
  const route = project ? '/projects/' + project.id : '/'
  return renderToStaticMarkup(
    <div id="static-preview" data-route={route}>
      <StaticRouter location={route}>
        <LocaleProvider>
          <Header preview terminal={() => {}} />
          <main>
            {project ? (
              <ProjectPage project={project} preview />
            ) : (
              <div className="v3-experience">
                <Hero />
              </div>
            )}
          </main>
        </LocaleProvider>
      </StaticRouter>
    </div>,
  )
}
