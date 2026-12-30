import { test, expect } from '@playwright/test'

const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/programmes',
  '/programmes/data-protection',
  '/how-it-works',
  '/admissions',
  '/faculty',
  '/resources',
  '/career-centre',
  '/verify-certificate',
  '/privacy-notice',
  '/cookie-notice',
  '/terms',
  '/refund-policy',
  '/faqs',
  '/contact',
]

test.describe('public routes render visible body content', () => {
  for (const route of PUBLIC_ROUTES) {
    test(`renders visible body on ${route}`, async ({ page }) => {
      await page.goto(route)
      await page.waitForLoadState('networkidle')

      const main = page.locator('main')
      await expect(main).toBeVisible()

      // The body should not be empty below header/mock banner
      const html = await main.innerHTML()
      expect(html.trim().length).toBeGreaterThan(0)
    })
  }
})
