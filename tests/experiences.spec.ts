import { test, expect } from '@playwright/test'

test.use({ launchOptions: { args: ['--enable-unsafe-swiftshader'] } })

test('normal motion portrait and orbit recover to their accessible fallbacks on context loss', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => sessionStorage.setItem('akira-intro', '1'))
  await page.goto('/')
  const portrait = page.locator('.portrait-stage')
  await portrait.hover()
  const canvas = portrait.locator('canvas')
  await expect(canvas).toBeVisible()
  expect(
    await canvas.evaluate((element) => Boolean((element as HTMLCanvasElement).getContext('webgl2'))),
  ).toBe(true)
  await canvas.evaluate((element) => {
    const context = (element as HTMLCanvasElement).getContext('webgl2')
    const loss = context?.getExtension('WEBGL_lose_context')
    if (!loss) throw new Error('Context loss extension unavailable in test Chromium')
    loss.loseContext()
  })
  await expect(canvas).toHaveCount(0)
  await expect(portrait.locator('img')).toBeVisible()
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
