import type { RequestHandler } from 'express'

export const apiOrigins: RequestHandler = (req, res, next) => {
  const origin = req.get('origin')
  res.vary('Origin')
  if (!origin) {
    next()
    return
  }
  const approved = (process.env.API_CORS_ORIGINS || '').split(',').map((value) => value.trim())
  const sameOrigin = origin === req.protocol + '://' + req.get('host')
  if (!sameOrigin && !approved.includes(origin)) {
    res.status(403).json({ error: 'origin_denied' })
    return
  }
  res.set('Access-Control-Allow-Origin', origin)
  if (req.method === 'OPTIONS') {
    const method = req.get('access-control-request-method')
    const headers = (req.get('access-control-request-headers') || '')
      .toLowerCase()
      .split(',')
      .map((value) => value.trim())
    if (
      !method ||
      !['GET', 'POST'].includes(method) ||
      headers.some((header) => header && header !== 'content-type')
    ) {
      res.sendStatus(403)
      return
    }
    res
      .set({
        'Access-Control-Allow-Methods': 'GET, POST',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
      })
      .sendStatus(204)
    return
  }
  next()
}

export const browserHeaders: RequestHandler = (req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  })
  // The printable CV editions have their own legacy inline print controls.
  if (!req.path.startsWith('/cv/')) {
    res.set(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "base-uri 'none'",
        "object-src 'none'",
        "frame-ancestors 'none'",
        "form-action 'self' mailto:",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
      ].join('; '),
    )
  }
  next()
}
