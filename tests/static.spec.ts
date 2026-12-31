import { test, expect } from '@playwright/test'

test('static Pages withholds API requests and serves real snapshots and crawlable routes', async ({
  page,
  request,
  browser,
}) => {
  test.skip(process.env.PLAYWRIGHT_STATIC !== '1', 'Dedicated static deployment check')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const calls: string[] = []
  page.on('request', (entry) => {
    if (new URL(entry.url()).pathname.startsWith('/api/')) calls.push(entry.url())
  })
  expect((await request.get('/api/status')).status()).toBe(404)
  await page.goto('/#assistant')
  await page.getByRole('button', { name: 'What was your role in TalentFit?' }).click()
  await expect(page.getByText('Local answer', { exact: true })).toBeVisible()
  await page.locator('#github').scrollIntoViewIfNeeded()
  await expect(page.getByText('Published snapshot', { exact: false })).toBeVisible()
  await expect(page.locator('.heatmap span').first()).toBeAttached()
  await expect(page.getByRole('button', { name: 'Open email draft' })).toBeVisible()
  expect(calls).toEqual([])
  const context = await browser.newContext({ javaScriptEnabled: false })
  const caseStudy = await context.newPage()
  await caseStudy.goto(new URL('/projects/talentfit/', page.url()).href)
  await expect(caseStudy.getByRole('heading', { name: 'My responsibilities' })).toBeVisible()
  await expect(caseStudy.getByRole('heading', { name: 'Architecture' })).toBeVisible()
  expect(await caseStudy.locator('#structured-data').textContent()).toContain('CreativeWork')
  await caseStudy.goto(new URL('/projects/akifit/', page.url()).href)
  await expect(caseStudy.locator('.case-heading .eyebrow')).toContainText('04 /')
  await expect(caseStudy.getByRole('link', { name: /Previous project: Akidoro/ })).toBeVisible()
  await expect(caseStudy.getByRole('link', { name: 'Repository' })).toHaveCount(0)
  await context.close()
  expect(await (await request.get('/CNAME')).text()).toBe('adamzahraoui.me\n')
  expect((await request.get('/missing-page')).status()).toBe(404)
})
