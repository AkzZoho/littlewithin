import { expect, test } from '@playwright/test'

test('browses all 40 weeks with keyboard navigation and an honest model fallback', async ({ page }) => {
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

test('renders and rotates the week 20 figure and works offline', async ({ page, context }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  const canvas = page.locator('#viewer canvas')
  const viewport = page.locator('.viewer-stage')
  await expect(page.getByText('Week 20 · illustrative model')).toBeVisible()
  await expect(canvas).toBeVisible()
  await expect(page.getByRole('button', { name: 'Toggle idle motion' })).toHaveAttribute('aria-pressed', 'false')
  // Rotating changes the picture only once the figure has been sculpted and drawn.
  async function expectRotatableFigure() {
    await expect.poll(async () => {
      const before = await canvas.screenshot()
      await viewport.focus()
      await viewport.press('ArrowRight')
      return (await canvas.screenshot()).equals(before)
    }, { timeout: 15_000 }).toBe(false)
    await page.getByRole('button', { name: 'Reset camera' }).click()
  }
  await expectRotatableFigure()
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Week 20', exact: true })).toBeVisible()
  await expectRotatableFigure()
  expect(errors).toEqual([])
})

test('renders a stage illustration for each stage', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  for (const week of [4, 7, 12, 36]) {
    await page.locator(`[data-week="${week}"]`).click()
    await expect(page.getByText(`Week ${week} · illustrative model`)).toBeVisible()
    await expect(page.locator('#viewer canvas')).toBeVisible()
  }
  await page.locator('[data-week="2"]').click()
  await expect(page.getByText('The earliest weeks')).toBeVisible()
  expect(errors).toEqual([])
})

test('fits a mobile viewport and keeps informational browsing available without WebGL', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
      if (kind === 'webgl2') return null
      return Reflect.apply(getContext, this, [kind, ...args])
    } as typeof getContext
  })
  await page.goto('/')
  await expect(page.getByText('3D is unavailable on this device')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Week 20', exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})
