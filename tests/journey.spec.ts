import { expect, test } from '@playwright/test'

test('browses all 40 weeks with keyboard navigation', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'A little life. A beautiful journey.' })).toBeVisible()
  const active = page.getByRole('button', { name: 'Week 20', exact: true })
  await active.focus()
  await active.press('Home')
  await expect(page.getByRole('heading', { name: 'Week 1', exact: true })).toBeVisible()
  await expect(page.getByText('An embryo is not yet present.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Week 1', exact: true }).press('End')
  await expect(page.getByRole('heading', { name: 'Week 40', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next week' })).toBeDisabled()
})

test('persists pregnancy dates, restores them after reload, and removes them', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 5, 2, 12))
  await page.goto('/')
  await page.getByRole('button', { name: 'Set my dates' }).click()
  await page.locator('#pregnancy-date').fill('2026-10-17')
  await page.getByRole('button', { name: 'Save my date' }).click()
  await expect(page.getByText('20 weeks, 3 days')).toBeVisible()
  await page.reload()
  await expect(page.getByText('20 weeks, 3 days')).toBeVisible()
  await page.getByRole('button', { name: 'Edit my dates' }).click()
  await page.getByRole('button', { name: 'Remove saved date' }).click()
  await expect(page.getByText('20 weeks, 3 days')).toHaveCount(0)
})

test('shows the week illustration, turns it between views, and works offline after caching', async ({ page, context }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  await expect(page.getByRole('button', { name: 'Motion', exact: true })).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByRole('img', { name: 'Week 20, three-quarter view' })).toBeVisible()
  await page.getByRole('button', { name: 'Side view' }).click()
  await expect(page.getByRole('img', { name: 'Week 20, side view' })).toBeVisible()
  const stage = page.locator('.viewer-stage')
  await stage.focus()
  await stage.press('ArrowRight')
  await expect(page.getByRole('img', { name: 'Week 20, back view' })).toBeVisible()
  await stage.press('0')
  await expect(page.getByRole('img', { name: 'Week 20, three-quarter view' })).toBeVisible()
  await expect.poll(() => page.evaluate(async () => {
    const cache = await caches.open('littlewithin-weeks-v1')
    return Boolean(await cache.match('/weeks/week-20-quarter.webp'))
  })).toBe(true)
  await context.setOffline(true)
  const offlineImage = page.waitForResponse((response) => response.url().endsWith('/weeks/week-20-quarter.webp') && response.ok())
  await page.reload()
  expect((await offlineImage).fromServiceWorker()).toBe(true)
  await expect(page.getByRole('heading', { name: 'Week 20', exact: true })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Week 20, three-quarter view' })).toBeVisible()
  expect(errors).toEqual([])
})

test('shows the matching illustration for each week and explains the earliest weeks', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  for (const week of [4, 7, 12, 36]) {
    await page.locator(`[data-week="${week}"]`).click()
    const image = page.getByRole('img', { name: `Week ${week}, three-quarter view` })
    await expect(image).toBeVisible()
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true)
    await expect(page.getByText(`Week ${week} · three-quarter view · illustrative`)).toBeVisible()
  }
  await page.locator('[data-week="2"]').click()
  await expect(page.getByText('The earliest weeks')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Side view' })).toBeDisabled()
  expect(errors).toEqual([])
})

test('fits a mobile viewport and shows the illustration without WebGL', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
      if (kind === 'webgl2') return null
      return Reflect.apply(getContext, this, [kind, ...args])
    } as typeof getContext
  })
  await page.goto('/')
  await expect(page.getByRole('img', { name: 'Week 20, three-quarter view' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Week 20', exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

test('plans the pregnancy, keeps the plan after reload, and finds guides', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 5, 2, 12))
  await page.goto('/')
  await page.getByRole('button', { name: 'Set my dates' }).click()
  await page.locator('#pregnancy-date').fill('2026-10-17')
  await page.getByRole('button', { name: 'Save my date' }).click()
  await page.getByRole('link', { name: 'Plan', exact: true }).click()

  const checklistTab = page.getByRole('tab', { name: 'Checklist' })
  await expect(checklistTab).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#task-birth-plan').locator('..').getByText('Week 30 · from Aug 8')).toBeVisible()
  await page.getByLabel('Take folic acid every day').check()
  await page.getByLabel('Add your own task').fill('Tell my employer')
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(page.getByRole('checkbox', { name: 'Tell my employer' })).toBeVisible()

  await checklistTab.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Appointments' })).toBeFocused()
  await expect(page.locator('.appointment-list li.is-now').getByRole('heading', { name: /20-week scan/ })).toBeVisible()

  await page.getByRole('tab', { name: 'Birth plan' }).click()
  await page.getByLabel('Who would you like with you?').fill('Sam')
  await page.getByRole('radio', { name: /Midwifery unit/ }).check()
  await expect(page.getByRole('status').filter({ hasText: 'Saved on this device' })).toBeVisible()
  await page.waitForTimeout(900)

  await page.reload()
  await expect(page.getByLabel('Take folic acid every day')).toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'Tell my employer' })).toBeVisible()
  await page.getByRole('tab', { name: 'Birth plan' }).click()
  await expect(page.getByLabel('Who would you like with you?')).toHaveValue('Sam')
  await expect(page.getByRole('radio', { name: /Midwifery unit/ })).toBeChecked()

  const guides = page.locator('#guides')
  await expect(guides.getByRole('heading', { name: 'Get help straight away if you notice' })).toBeVisible()
  await expect(guides.getByText('Scans and screening tests')).toBeVisible()
  await expect(guides.getByText('Signs that labour has started')).toHaveCount(0)
  await guides.getByRole('searchbox', { name: 'Search guides' }).fill('caffeine')
  await expect(guides.locator('.guide')).toHaveCount(1)
  await guides.getByText('Food and drink safety').click()
  await expect(guides.getByText('Limit caffeine to 200 mg a day', { exact: false })).toBeVisible()
})
