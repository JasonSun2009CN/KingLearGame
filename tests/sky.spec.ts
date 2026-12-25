import { test, expect } from '@playwright/test'
import { prologue, quiz, state, start, click } from './helpers'
test('archive gates, chronology correction, save, retest and passage', async ({ page }) => {
  await start(page)
  await expect(page.locator('[data-archive="1"]')).toHaveAttribute('aria-disabled', 'true')
  await prologue(page)
  await page.reload()
  const seen = await quiz(page, 'p', ['p1', 'p4'])
  expect(seen).toEqual(['p1', 'p2', 'p3', 'p4', 'p5', 'p1', 'p4'])
  const data = await state(page)
  expect(data.seals).toEqual([0, 1, 2, 3, 4])
  expect(data.echoes).toHaveLength(0)
  await click(page, 'Begin the Fall')
  await expect(page.locator('[data-route=fall]')).toBeVisible()
})
