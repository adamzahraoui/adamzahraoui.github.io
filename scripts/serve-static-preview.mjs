import express from 'express'
import { resolve } from 'node:path'

const app = express()
const dist = resolve('dist')
app.use(express.static(dist))
app.use((_request, response) => response.status(404).sendFile(resolve(dist, '404.html')))
app.listen(Number(process.env.PORT || 4176), '127.0.0.1')
