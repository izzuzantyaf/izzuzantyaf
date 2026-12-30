import { expect, test } from '@playwright/test'

test('home page renders, hydrates and stays error free', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))

  const response = await page.goto('/')
  expect(response?.status()).toBe(200)

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Izzu Z. Fawwas',
  )

  // Only works once React has hydrated the server markup.
  const themeToggle = page.getByRole('button', { name: /^Theme: / })
  const before = await themeToggle.getAttribute('aria-label')
  await themeToggle.click()
  await expect(themeToggle).not.toHaveAttribute('aria-label', before ?? '')

  expect(errors).toEqual([])
})

test('header navigation fits and reaches its sections at 320px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')

  const header = page.getByRole('banner')
  const nav = header.getByRole('navigation', { name: 'Portfolio' })
  const controlsFit = await header.evaluate((element) =>
    Array.from(element.querySelectorAll('a, button')).every((control) => {
      const rect = control.getBoundingClientRect()
      return rect.left >= 0 && rect.right <= window.innerWidth
    }),
  )
  expect(controlsFit).toBe(true)

  await nav.getByRole('link', { name: 'Work', exact: true }).click()
  await expect(page).toHaveURL(/#experience$/)
  await expect(
    page.getByRole('heading', { name: 'Professional Experiences.' }),
  ).toBeInViewport()

  await nav.getByRole('link', { name: 'Contact' }).click()
  await expect(page).toHaveURL(/#contact$/)
  await expect(page.getByRole('heading', { name: 'Contact' })).toBeInViewport()
})

test('share copies the page link when native sharing is unavailable', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined })
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (url: string) => {
          document.body.dataset.copiedUrl = url
        },
      },
    })
  })
  await page.goto('/#experience')
  await page.getByRole('button', { name: 'Share' }).click()
  await expect(
    page.getByRole('status').filter({ hasText: 'Link copied' }),
  ).toBeVisible()
  await expect(page.locator('body')).toHaveAttribute(
    'data-copied-url',
    new URL('/', page.url()).href,
  )
})

test('share exposes a selectable link if clipboard access is denied', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined })
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new DOMException('Clipboard access denied', 'NotAllowedError')
        },
      },
    })
  })
  await page.goto('/')

  const share = page.getByRole('button', { name: 'Share' })
  await share.click()
  const dialog = page.getByRole('dialog', { name: 'Share this page' })
  const input = dialog.getByRole('textbox', { name: 'Page link' })
  const url = new URL('/', page.url()).href
  await expect(input).toHaveValue(url)
  await expect(input).toBeFocused()
  expect(
    await input.evaluate((element: HTMLInputElement) => element.selectionEnd),
  ).toBe(url.length)

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(share).toBeFocused()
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
