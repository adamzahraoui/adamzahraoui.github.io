import express from 'express'
import compression from 'compression'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { projects } from '../../src/data/portfolio.ts'
import { browserHeaders } from './browser-policy.ts'
import { api } from './api.ts'

const app = express()
const dist = resolve('dist')
app.disable('x-powered-by')
const proxyHops = Number(process.env.TRUST_PROXY_HOPS || 0)
if (Number.isSafeInteger(proxyHops) && proxyHops > 0) app.set('trust proxy', proxyHops)
app.use(browserHeaders)
app.use(compression())
app.use('/api', api)
if (process.env.API_ONLY !== '1' && existsSync(dist)) {
  app.use(
    express.static(dist, {
      index: false,
      redirect: false,
      maxAge: '1h',
      setHeaders(res, path) {
        if (path.includes('/assets/')) res.setHeader('Cache-Control', 'public,max-age=31536000,immutable')
      },
    }),
  )
  app.get(/.*/, (req, res) => {
    const path = req.path.replace(/\/$/, '')
    if (path === '' || projects.some((project) => path === '/projects/' + project.id)) {
      res.set('Cache-Control', 'no-cache').sendFile(resolve(dist, '.' + path, 'index.html'))
      return
    }
    res.status(404).sendFile(resolve(dist, '404.html'))
  })
}
const port = Number(process.env.PORT || process.env.API_PORT || 8787)
app.listen(port, process.env.API_HOST || '127.0.0.1', () => console.log(`AKIRA API on port ${port}`))
