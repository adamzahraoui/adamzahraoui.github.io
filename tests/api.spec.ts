import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import express from 'express'
import { expect, test } from '@playwright/test'
import { api } from '../server/src/api'

test('chat validates requests and the contact honeypot rejects bots', async ({ request }) => {
  test.skip(process.env.PLAYWRIGHT_STATIC === '1', 'Static server has no API')
  const chat = await request.post('/api/chat', {
    data: { messages: [{ role: 'system', content: 'Invalid role' }], locale: 'en' },
  })
  expect(chat.status()).toBe(400)
  const contact = await request.post('/api/contact', {
    data: {
      name: 'Test',
      email: 'visitor@example.com',
      subject: 'Test',
      message: 'Test',
      website: 'https://spam.example',
    },
  })
  expect(contact.status()).toBe(400)
})

test('live integration contract streams provider tokens over SSE', async () => {
  const upstream = createServer(async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    const parsed = JSON.parse(body)
    expect(req.url).toBe('/v1/chat/completions')
    expect(req.headers.authorization).toBe('Bearer fixture-key')
    expect(parsed.messages[0].content).toContain('Adam Zahraoui')
    expect(parsed.stream).toBe(true)
    res.writeHead(200, { 'Content-Type': 'text/event-stream' })
    res.write('data: {"choices":[{"delta":{"content":"Adam "}}]}\n\n')
    res.end('data: {"choices":[{"delta":{"content":"built TalentFit."}}]}\n\ndata: [DONE]\n\n')
  }).listen(0, '127.0.0.1')
  const site = express().use('/api', api).listen(0, '127.0.0.1')
  await Promise.all([once(upstream, 'listening'), once(site, 'listening')])
  const original = { key: process.env.OPENAI_API_KEY, base: process.env.OPENAI_BASE_URL }
  process.env.OPENAI_API_KEY = 'fixture-key'
  process.env.OPENAI_BASE_URL = 'http://127.0.0.1:' + (upstream.address() as AddressInfo).port + '/v1'
  try {
    const response = await fetch('http://127.0.0.1:' + (site.address() as AddressInfo).port + '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        locale: 'en',
        messages: [{ role: 'user', content: 'What did you do on TalentFit?' }],
      }),
    })
    expect(response.headers.get('content-type')).toContain('text/event-stream')
    const output = await response.text()
    expect(output).toContain('"delta":"Adam "')
    expect(output).toContain('"delta":"built TalentFit."')
    expect(output).toContain('"actions":["talentfit"]')
  } finally {
    if (original.key === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = original.key
    if (original.base === undefined) delete process.env.OPENAI_BASE_URL
    else process.env.OPENAI_BASE_URL = original.base
    upstream.close()
    site.close()
  }
})

test('contact reports delivery only after Resend accepts the message', async () => {
  const site = express().use('/api', api).listen(0, '127.0.0.1')
  await once(site, 'listening')
  const nativeFetch = globalThis.fetch
  const original = { key: process.env.RESEND_API_KEY, from: process.env.CONTACT_FROM_EMAIL }
  process.env.RESEND_API_KEY = 'fixture-key'
  process.env.CONTACT_FROM_EMAIL = 'portfolio@example.com'
  let accepted = false
  globalThis.fetch = async (url, init) => {
    if (String(url) !== 'https://api.resend.com/emails') return nativeFetch(url, init)
    const payload = JSON.parse(String(init?.body))
    expect(payload.reply_to).toBe('visitor@example.com')
    expect(payload.to).toEqual(['adamzahraoui1337@gmail.com'])
    expect(payload.subject).toBe('[Portfolio] A project')
    return Response.json(accepted ? { id: 'fixture' } : { error: 'unavailable' }, {
      status: accepted ? 200 : 502,
    })
  }
  const url = 'http://127.0.0.1:' + (site.address() as AddressInfo).port + '/api/contact'
  const send = () =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Visitor',
        email: 'visitor@example.com',
        subject: 'A project',
        message: 'Hello Adam.',
      }),
    })
  try {
    const rejected = await send()
    expect(rejected.status).toBe(502)
    expect(await rejected.json()).toEqual({ error: 'delivery_failed' })
    accepted = true
    const delivered = await send()
    expect(delivered.status).toBe(200)
    expect(await delivered.json()).toEqual({ mode: 'sent' })
  } finally {
    globalThis.fetch = nativeFetch
    if (original.key === undefined) delete process.env.RESEND_API_KEY
    else process.env.RESEND_API_KEY = original.key
    if (original.from === undefined) delete process.env.CONTACT_FROM_EMAIL
    else process.env.CONTACT_FROM_EMAIL = original.from
    site.close()
  }
})

test('provider faults, truncated streams and missing credentials produce explicit states', async () => {
  let scenario = 'unavailable'
  const upstream = createServer(async (req, res) => {
    for await (const _chunk of req) {
      void _chunk
    }
    if (scenario === 'unavailable') {
      res.writeHead(503).end()
      return
    }
    res.writeHead(200, { 'Content-Type': 'text/event-stream' })
    if (scenario === 'invalid') {
      res.end('data: {unknown}\r\n\r\n')
      return
    }
    res.write('data: {"choices":[{"delta":{"content":"Adam"}}]}\r')
    setTimeout(() => {
      res.write('\n\r')
      setTimeout(() => {
        res.write('\n')
        if (scenario === 'complete') res.write('data: [DONE]\r\n\r\n')
        res.end()
      }, 8)
    }, 8)
  }).listen(0, '127.0.0.1')
  const app = express().use('/api', api).listen(0, '127.0.0.1')
  await Promise.all([once(upstream, 'listening'), once(app, 'listening')])
  const saved = { key: process.env.OPENAI_API_KEY, base: process.env.OPENAI_BASE_URL }
  const chatRequest = () =>
    fetch('http://127.0.0.1:' + (app.address() as AddressInfo).port + '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        locale: 'en',
        messages: [{ role: 'user', content: 'What was your role in TalentFit?' }],
      }),
    })
  try {
    process.env.OPENAI_BASE_URL = 'http://127.0.0.1:' + (upstream.address() as AddressInfo).port
    delete process.env.OPENAI_API_KEY
    expect(await (await chatRequest()).json()).toMatchObject({ mode: 'local', actions: ['talentfit'] })
    process.env.OPENAI_API_KEY = 'fixture-key'
    for (const caseName of ['unavailable', 'invalid']) {
      scenario = caseName
      expect(await (await chatRequest()).json()).toMatchObject({ mode: 'local' })
    }
    scenario = 'truncated'
    expect(await (await chatRequest()).text()).toContain('"interrupted":true')
    scenario = 'complete'
    const body = await (await chatRequest()).text()
    expect(body).toContain('"delta":"Adam"')
    expect(body).toContain('"interrupted":false')
  } finally {
    if (saved.key === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = saved.key
    if (saved.base === undefined) delete process.env.OPENAI_BASE_URL
    else process.env.OPENAI_BASE_URL = saved.base
    upstream.close()
    app.close()
  }
})

test('allowed split origin receives preflight and unknown origins are rejected', async () => {
  const app = express().use('/api', api).listen(0, '127.0.0.1')
  await once(app, 'listening')
  const base = 'http://127.0.0.1:' + (app.address() as AddressInfo).port
  const previous = process.env.API_CORS_ORIGINS
  process.env.API_CORS_ORIGINS = 'https://portfolio.example'
  try {
    const headers = {
      Origin: 'https://portfolio.example',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    }
    const approved = await fetch(base + '/api/chat', { method: 'OPTIONS', headers })
    expect(approved.status).toBe(204)
    expect(approved.headers.get('access-control-allow-origin')).toBe(headers.Origin)
    const denied = await fetch(base + '/api/status', { headers: { Origin: 'https://other.example' } })
    expect(denied.status).toBe(403)
    expect(denied.headers.get('access-control-allow-origin')).toBe(null)
  } finally {
    if (previous === undefined) delete process.env.API_CORS_ORIGINS
    else process.env.API_CORS_ORIGINS = previous
    app.close()
  }
})

test('upstream timeout returns a local answer and releases the provider connection', async () => {
  let closed!: () => void
  const disconnected = new Promise<void>((resolve) => {
    closed = resolve
  })
  const provider = createServer(async (req, res) => {
    res.once('close', closed)
    for await (const chunk of req) {
      void chunk
    }
    // Keep the provider pending so the route's real timeout signal fires.
  }).listen(0, '127.0.0.1')
  const app = express().use('/api', api).listen(0, '127.0.0.1')
  await Promise.all([once(provider, 'listening'), once(app, 'listening')])
  const saved = { key: process.env.OPENAI_API_KEY, base: process.env.OPENAI_BASE_URL }
  const timeout = AbortSignal.timeout
  process.env.OPENAI_API_KEY = 'fixture-key'
  process.env.OPENAI_BASE_URL = 'http://127.0.0.1:' + (provider.address() as AddressInfo).port
  AbortSignal.timeout = (ms) => timeout(ms === 18_000 ? 500 : ms)
  try {
    const response = await fetch('http://127.0.0.1:' + (app.address() as AddressInfo).port + '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        locale: 'en',
        messages: [{ role: 'user', content: 'What was your role in TalentFit?' }],
      }),
    })
    expect(await response.json()).toMatchObject({ mode: 'local', actions: ['talentfit'] })
    expect(
      await Promise.race([
        disconnected.then(() => true),
        new Promise((resolve) => setTimeout(() => resolve(false), 1500)),
      ]),
    ).toBe(true)
  } finally {
    AbortSignal.timeout = timeout
    if (saved.key === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = saved.key
    if (saved.base === undefined) delete process.env.OPENAI_BASE_URL
    else process.env.OPENAI_BASE_URL = saved.base
    provider.close()
    app.close()
  }
})
