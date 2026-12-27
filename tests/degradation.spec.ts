import { test, expect } from '@playwright/test'
import { answerLocally, detectChatLanguage } from '../src/data/knowledge'

test('local answers support Latin Darija and follow-ups about a named project', () => {
  expect(detectChatLanguage('Wach kayn chi stage?', 'en')).toBe('ary')
  expect(answerLocally('Wach kayn chi stage?', 'en').text).toContain('ستاج')
  expect(answerLocally('What was your role?', 'en', ['Tell me about TalentFit']).actions).toEqual([
    'talentfit',
  ])
  expect(answerLocally('Show me Docker projects', 'en').actions).toContain('inception')
})

test('provider cancellation leaves the conversation usable', async ({ page }) => {
  test.skip(process.env.PLAYWRIGHT_STATIC === '1', 'Backend transport is disabled in this build')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/status', (r) => r.fulfill({ json: { assistant: 'ai', contact: 'mailto' } }))
  let release: () => void = () => {}
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/chat', async (r) => {
    await held
    await r.abort().catch(() => {})
  })
  await page.goto('/#assistant')
  await page.getByRole('button', { name: 'What was your role in TalentFit?' }).click()
  await page.getByRole('button', { name: 'Stop response' }).click()
  await expect(page.getByText('Response stopped.')).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Your question' })).toBeFocused()
  release()
})

test('contact preserves input and offers an explicit draft when the API fails', async ({ page }) => {
  test.skip(process.env.PLAYWRIGHT_STATIC === '1', 'Backend transport is disabled in this build')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/status', (r) => r.fulfill({ json: { assistant: 'local', contact: 'email' } }))
  await page.route('**/api/contact', (r) => r.fulfill({ status: 502, json: { error: 'delivery_failed' } }))
  await page.goto('/#contact')
  const contact = page.locator('#contact')
  await contact.getByRole('textbox', { name: 'Name' }).fill('Visitor')
  await contact.getByRole('textbox', { name: 'Email', exact: true }).fill('visitor@example.com')
  await contact.getByRole('textbox', { name: 'Subject' }).fill('Work')
  await contact.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello Adam')
  await contact.getByRole('button', { name: 'Send message' }).click()
  await expect(contact.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue('Hello Adam')
  await expect(contact.getByText('Delivery could not be confirmed.', { exact: false })).toBeVisible()
  await expect(contact.getByRole('link', { name: 'Open email draft' })).toHaveAttribute('href', /^mailto:/)
  await expect(contact.getByText('Message sent.')).toHaveCount(0)
})
