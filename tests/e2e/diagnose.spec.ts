import { test, expect } from '@playwright/test'
import * as fs from 'fs'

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

fs.mkdirSync('./tests/screenshots', { recursive: true })

test.describe('public routes visual diagnostic', () => {
  for (const route of PUBLIC_ROUTES) {
    test(`diagnose ${route}`, async ({ page }) => {
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(1000)

      // Screenshot full page
      const safeName = route.replace(/\//g, '_') || 'home'
      await page.screenshot({ path: `./tests/screenshots/${safeName}.png`, fullPage: true })

      // Log main content details
      const main = page.locator('main')
      const isVisible = await main.isVisible()
      const html = await main.innerHTML()
      const text = await main.innerText()
      const bounds = await main.boundingBox()

      console.log(`\n=== ${route} ===`)
      console.log('main visible:', isVisible)
      console.log('main innerHTML length:', html.trim().length)
      console.log('main innerText length:', text.trim().length)
      console.log('main boundingBox:', JSON.stringify(bounds))
      console.log('main first 200 chars:', html.trim().slice(0, 200))
    })
  }
})
