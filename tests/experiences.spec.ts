import { test, expect } from '@playwright/test'

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader'] } })

test('photographic portrait uses cursor lighting and resets when the pointer leaves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => sessionStorage.setItem('akira-intro', '1'))
  await page.goto('/')
  const stage = page.locator('.portrait-stage')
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

test('normal motion technical orbit retains its accessible fallback on context loss', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => sessionStorage.setItem('akira-intro', '1'))
  await page.goto('/')
  const skills = page.locator('#skills')
  await skills.scrollIntoViewIfNeeded()
  const orbit = skills.locator('canvas')
  await expect(orbit).toBeVisible()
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
  await expect(page.locator('.portrait-stage canvas')).toHaveCount(0)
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
