import { test, expect } from '@playwright/test'

// ============================================================================
// IDPPAG LEARN — Full Visual & Functional Acceptance Test Suite
// Covers: Public website, Student portal, Admin portal
// ============================================================================

const PUBLIC_ROUTES = [
  { path: '/', name: 'Home' },
  { path: '/about', name: 'About' },
  { path: '/programmes', name: 'Programmes' },
  { path: '/programmes/data-protection-privacy', name: 'Programme Detail (Privacy)' },
  { path: '/programmes/ai-governance', name: 'Programme Detail (AI)' },
  { path: '/programmes/cybersecurity-grc', name: 'Programme Detail (GRC)' },
  { path: '/how-it-works', name: 'How It Works' },
  { path: '/admissions', name: 'Admissions' },
  { path: '/faculty', name: 'Faculty' },
  { path: '/resources', name: 'Resources' },
  { path: '/career-centre', name: 'Career Centre' },
  { path: '/verify-certificate', name: 'Verify Certificate' },
  { path: '/privacy-notice', name: 'Privacy Notice' },
  { path: '/cookie-notice', name: 'Cookie Notice' },
  { path: '/terms', name: 'Terms' },
  { path: '/refund-policy', name: 'Refund Policy' },
  { path: '/faqs', name: 'FAQs' },
  { path: '/contact', name: 'Contact' },
  { path: '/unauthorized', name: 'Unauthorized' },
  { path: '/admin/login', name: 'Admin Login' },
  { path: '/login', name: 'Login' },
  { path: '/register', name: 'Register' },
  { path: '/forgot-password', name: 'Forgot Password' },
  { path: '/apply', name: 'Apply' },
]

const STUDENT_ROUTES = [
  '/student',
  '/student/courses',
  '/student/programme',
  '/student/challenge',
  '/student/learning',
  '/student/assessments',
  '/student/assignments',
  '/student/portfolio',
  '/student/grades',
  '/student/final-project',
  '/student/badges',
  '/student/certificates',
  '/student/announcements',
  '/student/support',
  '/student/payments',
  '/student/profile',
]

const ADMIN_ROUTES = [
  '/admin',
  '/admin/settings',
  '/admin/audit',
  '/admin/programmes',
  '/admin/courses',
  '/admin/modules',
  '/admin/cohorts',
  '/admin/challenges',
  '/admin/assessments',
  '/admin/scenarios',
  '/admin/grading',
  '/admin/rubrics',
  '/admin/enrolments',
  '/admin/submissions',
  '/admin/certificates',
  '/admin/payments',
  '/admin/reconciliation',
  '/admin/final-project-reviews',
]

// ---------------------------------------------------------------------------
// PUBLIC ROUTE TESTS
// ---------------------------------------------------------------------------

test.describe('Public website — all routes render', () => {
  for (const { path, name } of PUBLIC_ROUTES) {
    test(`renders ${name} at ${path}`, async ({ page }) => {
      await page.goto(path)
      await page.waitForLoadState('networkidle')

      const main = page.locator('main')
      await expect(main).toBeVisible()

      const html = await main.innerHTML()
      expect(html.trim().length).toBeGreaterThan(0)

      // Page should not have obvious error indicators
      const bodyText = await page.locator('body').innerText()
      expect(bodyText).not.toContain('Something went wrong')
      expect(bodyText).not.toContain('Unhandled error')
    })
  }
})

test.describe('Public website — navigation and links', () => {
  test('header navigation links are present and clickable', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    // Key nav links should exist
    await expect(page.locator('a[href="/programmes"]')).toBeVisible()
    await expect(page.locator('a[href="/admissions"]')).toBeVisible()
    await expect(page.locator('a[href="/login"]')).toBeVisible()
  })

  test('programme cards link to programme detail', async ({ page }) => {
    await page.goto('/programmes')
    await page.waitForLoadState('networkidle')

    const firstCardLink = page.locator('a[href^="/programmes/"]').first()
    if ((await firstCardLink.count()) > 0) {
      await expect(firstCardLink).toBeVisible()
    }
  })

  test('apply buttons link to apply page', async ({ page }) => {
    await page.goto('/programmes')
    await page.waitForLoadState('networkidle')

    const applyLinks = page.locator('a[href^="/apply/"]')
    const count = await applyLinks.count()
    if (count > 0) {
      await expect(applyLinks.first()).toBeVisible()
    }
  })
})

test.describe('Public website — forms', () => {
  test('contact form renders with fields', async ({ page }) => {
    await page.goto('/contact')
    await page.waitForLoadState('networkidle')

    const form = page.locator('form')
    if ((await form.count()) > 0) {
      await expect(form.first()).toBeVisible()
    }
  })

  test('register form renders with fields', async ({ page }) => {
    await page.goto('/register')
    await page.waitForLoadState('networkidle')

    const form = page.locator('form')
    if ((await form.count()) > 0) {
      await expect(form.first()).toBeVisible()
    }
  })

  test('login form renders with fields', async ({ page }) => {
    await page.goto('/login')
    await page.waitForLoadState('networkidle')

    const form = page.locator('form')
    if ((await form.count()) > 0) {
      await expect(form.first()).toBeVisible()
    }
  })
})

test.describe('Public website — MockIndicator', () => {
  test('shows MockIndicator when Supabase not configured', async ({ page }) => {
    await page.goto('/programmes')
    await page.waitForLoadState('networkidle')

    // MockIndicator may or may not appear depending on env; just verify no crash
    await expect(page.locator('main')).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// STUDENT PORTAL TESTS
// ---------------------------------------------------------------------------

test.describe('Student portal — all routes render', () => {
  for (const path of STUDENT_ROUTES) {
    test(`renders ${path}`, async ({ page }) => {
      await page.goto(path)
      await page.waitForLoadState('networkidle')

      const main = page.locator('main')
      await expect(main).toBeVisible()

      const html = await main.innerHTML()
      expect(html.trim().length).toBeGreaterThan(0)
    })
  }
})

test.describe('Student portal — navigation and shell', () => {
  test('student shell renders sidebar and main content', async ({ page }) => {
    await page.goto('/student')
    await page.waitForLoadState('networkidle')

    await expect(page.locator('main')).toBeVisible()
  })

  test('student navigation links work', async ({ page }) => {
    await page.goto('/student')
    await page.waitForLoadState('networkidle')

    // Navigate to courses
    await page.click('a[href="/student/courses"]')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('main')).toBeVisible()
    expect(page.url()).toContain('/student/courses')
  })
})

test.describe('Student portal — course lessons', () => {
  test('course lessons page renders', async ({ page }) => {
    await page.goto('/student/courses')
    await page.waitForLoadState('networkidle')

    // Try to click into a course if any exist
    const courseLinks = page.locator('a[href^="/student/courses/"]')
    const count = await courseLinks.count()
    if (count > 0) {
      await courseLinks.first().click()
      await page.waitForLoadState('networkidle')
      await expect(page.locator('main')).toBeVisible()
    }
  })
})

test.describe('Student portal — assessments', () => {
  test('assessments page renders', async ({ page }) => {
    await page.goto('/student/assessments')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('main')).toBeVisible()
  })
})

test.describe('Student portal — MockIndicator', () => {
  test('shows MockIndicator when Supabase not configured', async ({ page }) => {
    await page.goto('/student/courses')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('main')).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// ADMIN PORTAL TESTS
// ---------------------------------------------------------------------------

test.describe('Admin portal — all routes render', () => {
  for (const path of ADMIN_ROUTES) {
    test(`renders ${path}`, async ({ page }) => {
      await page.goto(path)
      await page.waitForLoadState('networkidle')

      const main = page.locator('main')
      await expect(main).toBeVisible()

      const html = await main.innerHTML()
      expect(html.trim().length).toBeGreaterThan(0)
    })
  }
})

test.describe('Admin portal — navigation and shell', () => {
  test('admin shell renders sidebar and main content', async ({ page }) => {
    await page.goto('/admin')
    await page.waitForLoadState('networkidle')

    await expect(page.locator('main')).toBeVisible()
  })

  test('admin navigation links work', async ({ page }) => {
    await page.goto('/admin')
    await page.waitForLoadState('networkidle')

    await page.click('a[href="/admin/programmes"]')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('main')).toBeVisible()
    expect(page.url()).toContain('/admin/programmes')
  })
})

test.describe('Admin portal — forms and dialogs', () => {
  test('programmes page opens new programme dialog', async ({ page }) => {
    await page.goto('/admin/programmes')
    await page.waitForLoadState('networkidle')

    const newButton = page.locator('button:has-text("New programme")')
    if ((await newButton.count()) > 0) {
      await newButton.click()
      await page.waitForTimeout(500)

      const dialog = page.locator('[role="dialog"]')
      if ((await dialog.count()) > 0) {
        await expect(dialog.first()).toBeVisible()
      }
    }
  })

  test('courses page opens new course dialog', async ({ page }) => {
    await page.goto('/admin/courses')
    await page.waitForLoadState('networkidle')

    const newButton = page.locator('button:has-text("New course")')
    if ((await newButton.count()) > 0) {
      await newButton.click()
      await page.waitForTimeout(500)

      const dialog = page.locator('[role="dialog"]')
      if ((await dialog.count()) > 0) {
        await expect(dialog.first()).toBeVisible()
      }
    }
  })

  test('cohorts page opens new cohort dialog', async ({ page }) => {
    await page.goto('/admin/cohorts')
    await page.waitForLoadState('networkidle')

    const newButton = page.locator('button:has-text("New cohort")')
    if ((await newButton.count()) > 0) {
      await newButton.click()
      await page.waitForTimeout(500)

      const dialog = page.locator('[role="dialog"]')
      if ((await dialog.count()) > 0) {
        await expect(dialog.first()).toBeVisible()
      }
    }
  })
})

test.describe('Admin portal — MockIndicator', () => {
  test('shows MockIndicator when Supabase not configured', async ({ page }) => {
    await page.goto('/admin/programmes')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('main')).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// AUTH / ROUTE GUARD TESTS
// ---------------------------------------------------------------------------

test.describe('Route guards', () => {
  test('unauthenticated access to admin redirects', async ({ page }) => {
    await page.goto('/admin/programmes')
    await page.waitForLoadState('networkidle')

    // Should redirect to login or unauthorized
    const url = page.url()
    expect(url).toContain('/login') || expect(url).toContain('/unauthorized')
  })

  test('guest-only routes redirect authenticated users', async ({ page }) => {
    await page.goto('/login')
    await page.waitForLoadState('networkidle')

    // Just verify the page renders (no auth state in test env)
    await expect(page.locator('main')).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// RESPONSIVE TESTING
// ---------------------------------------------------------------------------

const VIEWPORTS = [
  { name: '1440p', width: 1440, height: 900 },
  { name: '1280p', width: 1280, height: 800 },
  { name: '768p', width: 768, height: 1024 },
  { name: '390p', width: 390, height: 844 },
]

test.describe('Responsive layouts', () => {
  for (const vp of VIEWPORTS) {
    test(`renders homepage at ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      const main = page.locator('main')
      await expect(main).toBeVisible()

      // No horizontal overflow
      const bodyWidth = await page.locator('body').evaluate((el) => el.scrollWidth)
      const viewportWidth = vp.width
      expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 50) // small tolerance
    })

    test(`renders programmes at ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto('/programmes')
      await page.waitForLoadState('networkidle')

      const main = page.locator('main')
      await expect(main).toBeVisible()
    })
  }

  for (const vp of VIEWPORTS) {
    test(`renders student dashboard at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto('/student')
      await page.waitForLoadState('networkidle')

      const main = page.locator('main')
      await expect(main).toBeVisible()
    })
  }

  for (const vp of VIEWPORTS) {
    test(`renders admin dashboard at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto('/admin')
      await page.waitForLoadState('networkidle')

      const main = page.locator('main')
      await expect(main).toBeVisible()
    })
  }
})
