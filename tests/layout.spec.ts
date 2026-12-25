import { test, expect } from '@playwright/test'
import { seedCourt, shot, click } from './helpers'
import scenes from '../src/content/scenes.json' with { type: 'json' }
test('cast and fixed camera layout across sizes', async ({ page }) => {
  await seedCourt(page, 2, 'watch')
  await expect(page.locator('.actor')).toHaveCount(4)
  await expect(page.locator('.cast.live')).toHaveCount(1, { timeout: 10000 })
  await shot(page, 'four')
  await click(page, 'Next')
  await click(page, 'Plain English')
  await click(page, 'Next')
  await shot(page, 'aside')
  await click(page, 'Inspect Cordelia')
  await shot(page, 'inspect')
  await click(page, 'Close')
  for (const [width, height] of [
    [844, 390],
    [390, 844],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await shot(page, 'court-' + width)
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width + 1)
  }
})
test('opening and puzzle layouts', async ({ page }) => {
  await seedCourt(page)
  await shot(page, 'opening')
  await click(page, 'Watch scene')
  await page.waitForSelector('.cast.live')
  await shot(page, 'gloucester')
  for (const [i, scene] of scenes.entries()) {
    await page.evaluate(
      ({ i, beat }) => {
        const key = 'king-lear-quest:v1'
        const s = JSON.parse(localStorage.getItem(key)!)
        s.index = i
        s.story[i].phase = 'watch'
        s.story[i].beat = beat
        localStorage.setItem(key, JSON.stringify(s))
      },
      { i, beat: scene.lines.findIndex((l) => l[0] === '!') },
    )
    await page.reload()
    await expect(page.locator('.puzzle')).toBeVisible()
    await shot(page, 'challenge-' + i)
  }
})
