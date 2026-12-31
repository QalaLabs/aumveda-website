import assert from 'node:assert/strict'
import { chromium, request as playwrightRequest } from 'playwright'

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3000'

function attachErrorCollector(page, { allow404 = false } = {}) {
  const consoleErrors = []
  const pageErrors = []
  const serverErrors = []
  const notFoundErrors = []

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text()
      if (!text.includes('favicon.ico')) {
        consoleErrors.push(text)
      }
    }
  })

  page.on('pageerror', (err) => {
    pageErrors.push(err.message)
  })

  page.on('response', (res) => {
    const status = res.status()
    const url = res.url()
    if (status >= 500) {
      serverErrors.push(`${status} ${url}`)
    } else if (status === 404 && !allow404 && !url.includes('favicon.ico')) {
      notFoundErrors.push(`${status} ${url}`)
    }
  })

  return {
    assertClean(label) {
      assert.deepEqual(pageErrors, [], `[${label}] Uncaught page errors: ${pageErrors.join(' | ')}`)
      assert.deepEqual(serverErrors, [], `[${label}] HTTP 5xx responses: ${serverErrors.join(' | ')}`)
      assert.deepEqual(notFoundErrors, [], `[${label}] Unexpected 404 responses: ${notFoundErrors.join(' | ')}`)
      assert.deepEqual(consoleErrors, [], `[${label}] Console errors: ${consoleErrors.join(' | ')}`)
    },
  }
}

async function launchBrowser() {
  for (const channel of ['chrome', 'msedge', undefined]) {
    try {
      return await chromium.launch({ headless: true, ...(channel ? { channel } : {}) })
    } catch {
      // Try next browser channel
    }
  }
  throw new Error('No Chromium/Chrome/Edge browser executable found for Playwright')
}

async function run() {
  const browser = await launchBrowser()
  const apiContext = await playwrightRequest.newContext({ baseURL: BASE_URL })

  try {
    // 1. Lead Avatar
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
      const page = await context.newPage()
      page.setDefaultTimeout(180_000)
      page.setDefaultNavigationTimeout(180_000)
      const collector = attachErrorCollector(page)

      await page.goto(`${BASE_URL}/`, { waitUntil: 'load' })

      // Dismiss preloader if active
      const skipPreloader = page.getByRole('button', { name: /skip|enter/i }).first()
      if (await skipPreloader.isVisible({ timeout: 3000 }).catch(() => false)) {
        await skipPreloader.click().catch(() => {})
      }
      await page.locator('h1').first().waitFor({ state: 'attached' })
      assert.equal(await page.locator('h1').count(), 1, 'Homepage should have 1 h1')

      // Mobile menu check
      await page.setViewportSize({ width: 390, height: 844 })
      const menuBtn = page.getByRole('button', { name: /open navigation menu/i })
      await menuBtn.waitFor({ state: 'visible' })
      await menuBtn.click()
      await page.getByRole('link', { name: 'Services' }).first().waitFor({ state: 'visible' })

      // Step-1 portal check
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(`${BASE_URL}/step-1`, { waitUntil: 'load' })
      await page.locator('h1').first().waitFor({ state: 'attached' })
      assert.equal(await page.locator('h1').count(), 1, 'Step-1 should have 1 h1')

      // Services booking modal + negative date check
      await page.goto(`${BASE_URL}/services`, { waitUntil: 'domcontentloaded' })
      await page.getByRole('button', { name: /Select Date & Book/i }).first().click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor({ state: 'visible' })
      await dialog.getByLabel(/Select Consultation Date/i).fill('2020-01-01')
      const modalAlert = await dialog.getByRole('alert').textContent()
      assert.match(modalAlert || '', /future consultation date/i)
      await dialog.getByRole('button', { name: /Close booking modal/i }).click()

      // Contact form negative validation
      await page.goto(`${BASE_URL}/contact`, { waitUntil: 'domcontentloaded' })
      await page.getByRole('button', { name: /Send Message/i }).click()
      const contactAlert = await page.getByRole('alert').textContent()
      assert.match(contactAlert || '', /full name/i)

      collector.assertClean('Lead Avatar')
      await context.close()
      console.log('PASS: Lead Avatar')
    }

    // 2. Product Buyer Avatar
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
      const page = await context.newPage()
      page.setDefaultTimeout(180_000)
      page.setDefaultNavigationTimeout(180_000)
      const collector = attachErrorCollector(page)

      await page.goto(`${BASE_URL}/shop`, { waitUntil: 'domcontentloaded' })
      assert.equal(await page.locator('h1').count(), 1, 'Shop should have 1 h1')

      const pkgRes = await apiContext.get('/api/products/pkg-1')
      assert.equal(pkgRes.status(), 200, '/api/products/pkg-1 should return 200')

      await page.goto(`${BASE_URL}/checkout`, { waitUntil: 'domcontentloaded' })
      assert.match(page.url(), /\/auth\/login\?callbackUrl=%2Fcheckout/)

      collector.assertClean('Product Buyer Avatar')
      await context.close()
      console.log('PASS: Product Buyer Avatar')
    }

    // 3. Client Avatar
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
      const page = await context.newPage()
      page.setDefaultTimeout(180_000)
      page.setDefaultNavigationTimeout(180_000)
      const collector = attachErrorCollector(page)

      const coursesRes = await apiContext.get('/api/courses')
      assert.equal(coursesRes.status(), 200, '/api/courses should return 200 for public catalog')

      await page.goto(`${BASE_URL}/courses`, { waitUntil: 'domcontentloaded' })
      assert.equal(await page.locator('h1').count(), 1, 'Courses should have 1 h1')

      await page.goto(`${BASE_URL}/auth/login`, { waitUntil: 'domcontentloaded' })
      await page.getByRole('tab', { name: 'Password' }).click()
      await page.getByRole('button', { name: /Sign in/i }).click()
      const loginAlert = await page.getByRole('alert').textContent()
      assert.match(loginAlert || '', /valid email/i)

      await page.goto(`${BASE_URL}/auth/register`, { waitUntil: 'domcontentloaded' })
      await page.getByLabel('Name').fill('QA Tester')
      await page.getByLabel('Email').fill('qa@example.com')
      await page.getByLabel('Password').fill('123')
      await page.getByRole('button', { name: /Create account/i }).click()
      const regAlert = await page.getByRole('alert').textContent()
      assert.match(regAlert || '', /at least 8 characters/i)

      await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'domcontentloaded' })
      assert.match(page.url(), /\/auth\/login/)

      collector.assertClean('Client Avatar')
      await context.close()
      console.log('PASS: Client Avatar')
    }

    // 4. Coach Avatar & Branded 404
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
      const page = await context.newPage()
      page.setDefaultTimeout(180_000)
      page.setDefaultNavigationTimeout(180_000)
      const collector = attachErrorCollector(page, { allow404: true })

      const apiRes = await apiContext.get('/api/practitioner/clients')
      assert.equal(apiRes.status(), 401, '/api/practitioner/clients must fail closed with 401')

      await page.goto(`${BASE_URL}/practitioner`, { waitUntil: 'domcontentloaded' })
      assert.match(page.url(), /\/auth\/login/)

      const res404 = await page.goto(`${BASE_URL}/nonexistent-qa-test-404`, { waitUntil: 'domcontentloaded' })
      assert.equal(res404?.status(), 404)
      const h1Text = await page.getByRole('heading', { level: 1 }).textContent()
      assert.match(h1Text || '', /wandered off the map/i)

      collector.assertClean('Coach Avatar & 404')
      await context.close()
      console.log('PASS: Coach Avatar & Branded 404')
    }
  } finally {
    await apiContext.dispose()
    await browser.close()
  }
}

run().catch((err) => {
  console.error('QA SUITE FAILED:', err)
  process.exit(1)
})
