import { test, expect } from '@playwright/test'
import { btn, click, seedCourt, shot, start, state } from './helpers'
import records from '../src/content/quotes.json' with { type: 'json' }

test('search the edition and copy the exact text with a citation', async ({ page }) => {
  await page.addInitScript(() => {
    let copied = ''
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          copied = text
        },
        readText: async () => copied,
      },
    })
  })
  await start(page)
  await click(page, 'Witness’s Notebook')
  await click(page, 'Find a quotation')
  await expect(page.locator('.line-result')).toHaveCount(Object.keys(records).length)
  const input = page.getByRole('searchbox')
  await input.fill('more than WORDS')
  await expect(page.locator('.line-result')).toHaveCount(1)
  await expect(page.locator('.line-result blockquote')).toHaveText('“' + records.words[2] + '”')
  await page.locator('.line-result summary').click()
  await shot(page, 'index')
  await click(page, /Copy quote from Goneril/)
  await expect(page.getByText('Copied', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    '“' + records.words[2] + '” — Goneril, King Lear 1.1 (NoSweatShakespeare PDF, p. 4)',
  )
  await page.getByLabel('Speaker', { exact: true }).selectOption('Kent')
  await expect(page.getByText(/No extracts match/)).toBeVisible()
  await click(page, 'Clear filters')
  await input.fill('think’st thou')
  await expect(page.locator('.line-result')).toHaveCount(1)
  await click(page, 'Clear filters')
  await page.getByLabel('Speaker', { exact: true }).selectOption('Cordelia')
  await page.getByLabel('Scene section', { exact: true }).selectOption('c')
  await expect(page.locator('.line-result blockquote').filter({ hasText: 'So young' })).toHaveCount(1)
  for (const [width, height] of [
    [844, 390],
    [390, 844],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await shot(page, 'index-' + width)
    expect(await page.locator('.modal-body').evaluate((n) => n.scrollWidth - n.clientWidth)).toBeLessThan(2)
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toHaveCount(0)
  expect((await state(page)).cards).toHaveLength(0)
})

test('reduced motion, larger text, fallback portraits and keyboard reading', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...args: unknown[]
    ) {
      if (kind.startsWith('webgl')) return null
      return Reflect.apply(original, this, [kind, ...args])
    } as typeof original
  })
  await seedCourt(page, 2, 'watch')
  expect((await state(page)).prefs.motion).toBe(false)
  await expect(page.locator('.cast.fallback .portrait')).toHaveCount(4)
  await click(page, 'Settings')
  await page.getByRole('switch', { name: 'Larger text' }).click()
  await page.getByRole('switch', { name: 'Plain English' }).click()
  await click(page, 'Close')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.gloss')).toBeVisible()
  await expect(page.locator('.reading blockquote')).toHaveText('“' + records.eyesight[2] + '”')
  await click(page, 'Inspect Cordelia')
  await page.keyboard.press('ArrowRight')
  expect((await state(page)).story[2].beat).toBe(1)
  await page.keyboard.press('Escape')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('.reading blockquote')).toHaveText('“' + records.words[2] + '”')
  for (const [width, height] of [
    [1280, 720],
    [844, 390],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await shot(page, 'fallback-' + width)
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width + 1)
    await expect(btn(page, 'Guide')).toBeVisible()
  }
})
