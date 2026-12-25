import { expect, test } from '@playwright/test'

test('home page renders, hydrates and stays error free', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))

  const response = await page.goto('/')
  expect(response?.status()).toBe(200)

  // Case-insensitive: the copy is sentence case, this only guards the SSR heading.
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    /Izzu\.\s+Learner\.\s+Engineer\./i,
  )

  // Only works once React has hydrated the server markup.
  const themeToggle = page.getByRole('button', { name: /^Theme: / })
  const before = await themeToggle.getAttribute('aria-label')
  await themeToggle.click()
  await expect(themeToggle).not.toHaveAttribute('aria-label', before ?? '')

  expect(errors).toEqual([])
})

test('reveals below-fold content on scroll', async ({ page }) => {
  await page.goto('/')
  const reveal = page
    .getByRole('heading', { name: 'Professional Experiences.' })
    .locator('..')

  await expect(reveal).toHaveAttribute('data-reveal', 'hidden')
  await reveal.scrollIntoViewIfNeeded()
  await expect(reveal).toHaveAttribute('data-reveal', 'shown')
  await expect
    .poll(() => reveal.evaluate((el) => getComputedStyle(el).opacity))
    .toBe('1')
})

test('hero scenery parallaxes on scroll', async ({ page }) => {
  await page.goto('/')
  const scenery = page.locator('.hero-scenery:visible').first()
  const before = await scenery.evaluate((el) => getComputedStyle(el).transform)

  await page.mouse.wheel(0, 400)

  await expect
    .poll(() => scenery.evaluate((el) => getComputedStyle(el).transform))
    .not.toBe(before)
})
