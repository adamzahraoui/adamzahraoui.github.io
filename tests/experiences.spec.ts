import { test, expect } from '@playwright/test'

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader'] } })

test('photographic portrait uses cursor lighting and resets when the pointer leaves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => sessionStorage.setItem('akira-intro', '1'))
  await page.goto('/')
  const stage = page.locator('#root .portrait-stage')
  const photo = stage.getByRole('img', { name: 'Portrait of Adam Zahraoui' })
  await expect(photo).toBeVisible()
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
  const bounds = (await stage.boundingBox())!
  await page.mouse.move(bounds.x + bounds.width * 0.7, bounds.y + bounds.height * 0.3)
  await expect
    .poll(() => stage.evaluate((element) => element.style.getPropertyValue('--portrait-x')))
    .not.toBe('')
  await expect(stage.locator('canvas')).toHaveCount(0)
  await page.mouse.move(1, 1)
  await expect
    .poll(() => stage.evaluate((element) => element.style.getPropertyValue('--portrait-x')))
    .toBe('')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(stage.locator('.portrait-reveal')).toHaveCSS('animation-name', 'none')
  await expect(stage.locator('.portrait-figure')).toHaveCSS('transform', 'none')
})

test('one desktop field persists across chapters and the graph survives context loss', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => sessionStorage.setItem('akira-intro', '1'))
  await page.goto('/')
  const orbit = page.locator('.world-field canvas')
  await expect(orbit).toBeVisible()
  await orbit.evaluate((canvas) => {
    canvas.dataset.testInstance = 'original'
  })
  const skills = page.locator('#skills')
  await skills.scrollIntoViewIfNeeded()
  await expect(orbit).toHaveAttribute('data-test-instance', 'original')
  await expect(page.locator('canvas')).toHaveCount(1)
  await skills.getByRole('button', { name: 'Rotate orbit right' }).click()
  await orbit.evaluate((element) =>
    (element as HTMLCanvasElement).getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(),
  )
  await expect(orbit).toHaveCount(0)
  await skills.getByRole('button', { name: 'List', exact: true }).click()
  await expect(skills.getByRole('button', { name: 'Frontend', exact: true })).toBeVisible()
})

test('WebGL-unavailable desktop keeps the portrait and navigation usable', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind: string, ...options: unknown[]) {
      return kind.startsWith('webgl') ? null : Reflect.apply(get, this, [kind, ...options])
    } as typeof get
    sessionStorage.setItem('akira-intro', '1')
  })
  await page.goto('/')
  await page.locator('.portrait-stage').hover()
  await expect(page.locator('.portrait-stage img')).toBeVisible()
  await expect(page.locator('.world-field canvas')).toHaveCount(0)
  await page.getByRole('link', { name: 'Explore my work' }).click()
  await expect(page).toHaveURL(/#work$/)
})

test('browser back and forward, English CV, and sharing metadata', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const record = page.waitForEvent('download')
  await page.locator('.hero-buttons a[download]').click()
  expect((await record).suggestedFilename()).toBe('adam-zahraoui-cv-en.pdf')
  await page.getByRole('link', { name: 'Explore my work' }).click()
  await page.locator('.work-lead').getByRole('link', { name: 'Read case study' }).click()
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', 'TalentFit · AKIRA')
  await page.goBack()
  await expect(page).toHaveURL(/#work$/)
  await page.goForward()
  await expect(page.getByRole('heading', { level: 1, name: 'TalentFit.' })).toBeVisible()
})

test('the AI core reflects actual input, request and streaming states', async ({ page }) => {
  test.skip(process.env.PLAYWRIGHT_STATIC === '1', 'Provider SSE requires a connected build')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const original = window.fetch
    window.fetch = (input, options) => {
      const source = input instanceof Request ? input.url : String(input)
      if (!source.endsWith('/api/chat')) return original(input, options)
      const write = new TextEncoder()
      const stream = new ReadableStream({
        start(controller) {
          window.setTimeout(() => controller.enqueue(write.encode('data: {"delta":"TalentFit"}\n\n')), 650)
          window.setTimeout(() => {
            controller.enqueue(write.encode('data: {"done":true,"actions":["talentfit"]}\n\n'))
            controller.close()
          }, 1450)
        },
      })
      return Promise.resolve(new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } }))
    }
  })
  await page.goto('/#assistant')
  const core = page.locator('.neural-core')
  await expect(core).toHaveAttribute('data-phase', 'idle')
  const question = page.getByRole('textbox', { name: 'Your question' })
  await question.fill('Show me TalentFit.')
  await expect(core).toHaveAttribute('data-phase', 'listening')
  await question.press('Enter')
  await expect(core).toHaveAttribute('data-phase', 'processing')
  await expect(core).toHaveAttribute('data-phase', 'responding')
  await expect(
    page.locator('#assistant').getByRole('link', { name: 'TalentFit', exact: true }),
  ).toHaveAttribute('href', '/projects/talentfit')
})

test('assistant guides the visitor to the verified DevOps graph', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/chat', (r) => r.abort())
  await page.goto('/#assistant')
  const field = page.getByRole('textbox', { name: 'Your question' })
  await field.fill('Show his DevOps skills.')
  await field.press('Enter')
  await page.locator('#assistant').getByRole('link', { name: 'Skills', exact: true }).click()
  await expect(page).toHaveURL(/#skills$/)
  await expect(page.locator('#skills').getByRole('button', { name: 'DevOps', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await field.fill("Explain Adam's frontend experience.")
  await field.press('Enter')
  const frontendReply = page.getByRole('log').locator('.chat-bubble.bot').filter({
    hasText: 'I build interfaces with React and TypeScript.',
  })
  await frontendReply.getByRole('link', { name: 'Skills', exact: true }).click()
  await expect(
    page.locator('#skills').getByRole('button', { name: 'Frontend', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await field.fill('Show projects using React.')
  await field.press('Enter')
  const reply = page.getByRole('log').locator('.chat-bubble.bot').last()
  await expect(reply).toContainText('Projects using React')
  await expect(reply.getByRole('link', { name: 'TalentFit' })).toHaveAttribute('href', '/projects/talentfit')
})

test('touch and reduced motion preserve the artwork without allocating WebGL', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    await page.goto(baseURL!)
    await expect(page.locator('.aperture')).toBeVisible()
    await expect(page.locator('.world-field canvas')).toHaveCount(0)
    await page.getByRole('link', { name: 'Explore my work' }).tap()
    await expect(page).toHaveURL(/#work$/)
    await page.goto(baseURL! + '/#assistant')
    await expect(page.locator('#assistant .neural-core')).toBeVisible()
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    await expect(page.locator('.world-field canvas')).toHaveCount(0)
  } finally {
    await context.close()
  }
})

test('the hidden phase changes the artwork and open navigates only to known sections', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.keyboard.press('Control+k')
  const prompt = page.getByRole('textbox', { name: 'Terminal command' })
  await prompt.fill('phase')
  await prompt.press('Enter')
  await expect(page.locator('html')).toHaveAttribute('data-phase-field', 'ion')
  await prompt.fill('open skills')
  await prompt.press('Enter')
  await expect(page).toHaveURL(/#skills$/)
})
