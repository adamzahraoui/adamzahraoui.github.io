import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { projects } from '../src/data/portfolio'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('home, anchors, all case studies and direct links', async ({ page, request }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'AKIRA.' })).toBeVisible()
  await page.getByRole('link', { name: 'Explore my work' }).click()
  await expect(page).toHaveURL(/#work$/)
  await expect(page.locator('.desktop-nav a[href="/#work"]')).toHaveAttribute('aria-current', 'location')
  await page.locator('.work-lead .lead-copy').getByRole('link', { name: 'Read case study' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'TalentFit.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'My responsibilities' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Repository' })).toHaveAttribute('href', projects[0].repo!)
  for (const [index, project] of projects.entries()) {
    if (index > 0) await page.getByRole('link', { name: /NEXT PROJECT/ }).click()
    await expect(page).toHaveURL(new RegExp('/projects/' + project.id + '$'))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.name + '.')
    for (const shot of project.shots ?? []) expect((await request.get(shot.src)).ok()).toBeTruthy()
  }
  await page.goto('/projects/zahraoui-cover')
  await page.getByRole('button', { name: /Staff dashboard/ }).click()
  await expect(page.getByRole('img', { name: /Staff dashboard/ })).toBeVisible()
  expect(errors).toEqual([])
})

test('AKIFIT is a truthful private in-development case study and recruiter shortcuts work', async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('.hero-buttons a[download]')).toHaveAttribute(
    'href',
    '/cv/adam-zahraoui-cv-en.pdf',
  )
  await page.locator('.hero-recruiter-links').getByRole('link', { name: 'Contact me' }).click()
  await expect(page).toHaveURL(/#contact$/)
  await page.goto('/#work')
  const card = page.locator('[data-project="akifit"]')
  await expect(card).toContainText('In development')
  await card.getByRole('link', { name: 'Read case study' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'AKIFIT.' })).toBeVisible()
  await expect(page.getByText('Private project · screenshots only')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Repository' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Live demo' })).toHaveCount(0)
  await expect(page.locator('#structured-data')).not.toContainText('github.com/adamzahraoui/akifit')
  await expect(
    page.getByRole('img', { name: 'AKIFIT active workout preview with fictional data' }),
  ).toBeVisible()
  await page.getByRole('button', { name: /AKIFIT mobile workout preview/ }).click()
  await expect(page.getByRole('img', { name: 'AKIFIT mobile workout preview in light theme' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  await expect(
    page
      .getByRole('navigation', { name: 'Project navigation' })
      .getByRole('link', { name: /Previous project: Akidoro/ }),
  ).toBeVisible()
  expect((await request.get('/images/projects/akifit-mobile.webp')).ok()).toBeTruthy()
  await page.getByRole('button', { name: 'Switch to French' }).click()
  await expect(page.getByText('Projet privé · captures uniquement')).toBeVisible()
  await expect(
    page
      .getByRole('navigation', { name: 'Navigation des projets' })
      .getByRole('link', { name: 'Me contacter' }),
  ).toBeVisible()
})

test('featured project screenshots and supporting showcases stay navigable', async ({ page }) => {
  await page.goto('/#work')
  const featured = page.locator('.work-lead')
  const views = featured.locator('.lead-gallery button')
  const image = featured.locator('.lead-shot img')
  const shots = projects[0].shots ?? []
  await expect(views).toHaveCount(shots.length)
  await expect(image).toHaveAttribute('src', shots[0].src)
  await views.nth(1).click()
  await expect(views.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await expect(image).toHaveAttribute('src', shots[1].src)
  await expect(featured.locator('.lead-shot')).toHaveAttribute('href', '/projects/talentfit')
  await expect(page.locator('.project-card')).toHaveCount(projects.length - 1)
  const cover = page.locator('.project-card-wide')
  const coverViews = cover.locator('.project-card-gallery button')
  await expect(coverViews).toHaveCount(projects[1].shots?.length ?? 0)
  await coverViews.nth(1).click()
  await expect(cover.locator('.project-card-image img')).toHaveAttribute(
    'src',
    projects[1].shots?.[1].src ?? '',
  )
  await expect(cover.locator('.project-card-visual')).toHaveAttribute('href', '/projects/' + projects[1].id)
})

test('French preference, mobile navigation and CV', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Switch to French' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  await page.reload()
  await expect(page.getByRole('link', { name: 'Voir mes projets' })).toBeVisible()
  await page.getByRole('button', { name: 'Ouvrir la navigation' }).click()
  await expect(page.getByRole('dialog', { name: 'Menu de navigation' })).toBeVisible()
  await page.getByRole('dialog').getByRole('link', { name: 'Parcours' }).click()
  await expect(page).toHaveURL(/#journey$/)
  await expect(page.getByRole('dialog')).not.toBeVisible()
  const link = page.locator('.resume')
  const download = page.waitForEvent('download')
  await link.click()
  expect((await download).suggestedFilename()).toBe('adam-zahraoui-cv-fr.pdf')
  await expect(page.locator('.portrait-stage canvas')).toHaveCount(0)
})

test('technical orbit, category and technology filters', async ({ page }) => {
  await page.goto('/#skills')
  const region = page.locator('#skills')
  await region.getByRole('button', { name: 'Rotate orbit right' }).click()
  await expect(region.locator('.orbit-rings')).toHaveAttribute('style', /rotate: 12deg/)
  await region.getByRole('button', { name: 'Data', exact: true }).click()
  await region.getByRole('button', { name: 'MariaDB', exact: true }).click()
  await expect(region.getByRole('link', { name: 'Inception' })).toBeVisible()
  await expect(region.getByRole('link', { name: 'TalentFit' })).toHaveCount(0)
  await region.getByRole('button', { name: 'List', exact: true }).click()
  await expect(region.getByRole('button', { name: 'Data', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('terminal keyboard commands, history and autocomplete', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog')
  const input = dialog.getByRole('textbox', { name: 'Terminal command' })
  await expect(input).toBeFocused()
  await input.fill('whoami')
  await input.press('Enter')
  await expect(dialog.getByRole('log')).toContainText('Adam Zahraoui')
  await input.press('ArrowUp')
  await expect(input).toHaveValue('whoami')
  await input.fill('projects tal')
  await input.press('Tab')
  await expect(input).toHaveValue('projects talentfit')
  await input.press('Enter')
  await expect(dialog).not.toBeVisible()
  await expect(page).toHaveURL(/projects\/talentfit$/)
})

test('local assistant answers in English, French and Darija', async ({ page }) => {
  await page.route('**/api/status', (route) =>
    route.fulfill({ json: { assistant: 'local', contact: 'mailto' } }),
  )
  await page.route('**/api/chat', (route) => route.abort())
  await page.goto('/#assistant')
  const assistant = page.locator('#assistant')
  await expect(assistant.getByText('Local knowledge base')).toBeVisible()
  await assistant.getByRole('button', { name: 'What was your role in TalentFit?' }).click()
  await expect(assistant.getByRole('log')).toContainText('Frontend Developer')
  await expect(assistant.getByRole('link', { name: 'TalentFit', exact: true })).toHaveAttribute(
    'href',
    '/projects/talentfit',
  )
  const field = assistant.getByRole('textbox', { name: 'Your question' })
  await field.fill('Es-tu disponible pour un stage ?')
  await field.press('Enter')
  await expect(assistant.getByRole('log')).toContainText('Disponible pour des stages rémunérés')
  await field.fill('واش كاين شي ستاج؟')
  await field.press('Enter')
  await expect(assistant.getByRole('log')).toContainText('ستاج مخلص')
  await assistant.getByRole('button', { name: 'Clear conversation' }).click()
  await expect(assistant.getByRole('log')).not.toContainText('Frontend Developer')
})

test('contact validates, copies email and opens an email draft', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.route('**/api/status', (route) =>
    route.fulfill({ json: { assistant: 'local', contact: 'mailto' } }),
  )
  await page.goto('/')
  const copyEmail = page.getByRole('button', { name: 'Copy email' })
  await copyEmail.scrollIntoViewIfNeeded()
  await copyEmail.click()
  await expect(page.getByText('Email copied')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('adamzahraoui1337@gmail.com')
  const contact = page.locator('#contact')
  const submit = contact.getByRole('button', { name: 'Open email draft' })
  await submit.click()
  await expect(contact.getByRole('textbox', { name: 'Name' })).toHaveJSProperty(
    'validationMessage',
    'Please fill out this field.',
  )
  await contact.getByRole('textbox', { name: 'Name' }).fill('Test Visitor')
  await contact.getByRole('textbox', { name: 'Email', exact: true }).fill('visitor@example.com')
  await contact.getByRole('textbox', { name: 'Subject' }).fill('Portfolio question')
  await contact.getByRole('textbox', { name: 'Message', exact: true }).fill('Testing the contact form.')
  await submit.click()
  await expect(contact.getByRole('link', { name: 'Reopen draft' })).toHaveAttribute(
    'href',
    /mailto:adamzahraoui1337@gmail.com\?subject=Portfolio%20question/,
  )
  await expect(contact.getByText('Message sent.')).toHaveCount(0)
})

test('intro can be skipped and stays dismissed for the session', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/', { waitUntil: 'commit' })
  const skip = page.getByRole('button', { name: /Skip intro/ })
  await skip.click()
  await expect(skip).not.toBeVisible()
  await page.reload()
  await expect(skip).toHaveCount(0)
})

test('no horizontal overflow at briefed widths in English and French', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560]
  for (const language of ['en', 'fr']) {
    if (language === 'fr') await page.getByRole('button', { name: 'Switch to French' }).click()
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 })
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth), {
          message: language + ' / ' + width,
        })
        .toBeLessThanOrEqual(width)
    }
  }
})

test('automated accessibility checks for home and a case study', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  const builder = () =>
    new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
  const home = await builder().analyze()
  expect(
    home.violations.map((violation) => ({
      id: violation.id,
      nodes: violation.nodes.map((node) => node.target),
    })),
  ).toEqual([])
  await page.goto('/projects/talentfit')
  await expect(page.locator('h1')).toBeVisible()
  const project = await builder().analyze()
  expect(project.violations).toEqual([])
})
