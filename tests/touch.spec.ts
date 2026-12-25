import { test, expect } from '@playwright/test'
import { btn, seedCourt, shot, start, state } from './helpers'

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 }, deviceScaleFactor: 1.5 })

test('landscape phone taps reach the timeline, notebook and first seal', async ({ page }) => {
  await start(page)
  await shot(page, 'phone-home')
  const tap = async (name: string) => btn(page, name).first().tap()
  await page.locator('[data-archive="0"]').tap()
  for (const item of [
    'Shakespeare is born',
    'The company becomes the King’s Men',
    'Shakespeare dies',
    'Check order',
  ])
    await tap(item)
  await expect(page.getByText('Seal I earned')).toBeVisible()
  await expect(btn(page, 'King James')).toBeInViewport({ ratio: 1 })
  await shot(page, 'phone-earned')
  await tap('Back to sky')
  expect((await state(page)).seals).toEqual([0])
  await tap('Witness’s Notebook')
  await tap('Find a quotation')
  await page.getByRole('searchbox').fill('heave')
  await expect(page.locator('.line-result')).toHaveCount(1)
  await tap('Close')
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(845)
})

test('tablet touch can inspect the cast, then compare Cordelia’s choices', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await seedCourt(page, 2, 'watch')
  await btn(page, 'Inspect Regan').tap()
  await btn(page, 'Back to the scene').tap()
  await btn(page, 'Plain English').tap()
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(btn(page, 'Next')).toBeInViewport({ ratio: 1 })
  await page.setViewportSize({ width: 1024, height: 768 })
  for (let i = 0; i < 20 && !(await page.locator('.puzzle').count()); i++) {
    await page.locator('.transport .action').tap()
  }
  await expect(page.locator('.puzzle h1')).toHaveText('Step into Cordelia’s place')
  await btn(page, /Refuse to compete/).tap()
  await expect(page.locator('.reveal blockquote')).toHaveText('“Nothing, my lord.”')
  await btn(page, 'Return to the play').tap()
  await expect(page.locator('.reading blockquote')).toHaveText('“Nothing, my lord.”')
})
