import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { click, start, seedCourt } from './helpers'
import scenes from '../src/content/scenes.json' with { type: 'json' }

async function inspect(page: Page, label: string) {
  await page.evaluate(() => document.fonts.ready)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze()
  const issues = violations.map((v) => ({
    rule: v.id,
    severity: v.impact,
    examples: v.nodes.slice(0, 2).map((n) => n.target),
  }))
  expect.soft(issues, label).toEqual([])
}

test('accessible names, controls and reading order in the archive and notebook', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  await inspect(page, 'The Sky Archive')
  await click(page, 'Witness’s Notebook')
  await inspect(page, 'Notebook')
  await click(page, 'Find a quotation')
  await inspect(page, 'Quotation index')
  await click(page, 'Close')
  await page.locator('[data-archive="0"]').click()
  await inspect(page, 'Timeline')
  await click(page, 'Settings')
  await inspect(page, 'Settings')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Settings', exact: true })).toBeFocused()
})

test('accessible names, controls and reading order in the play and final challenge', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seedCourt(page, 0, 'watch')
  await inspect(page, 'Court')
  await click(page, 'Inspect Kent')
  await inspect(page, 'Inspect')
  await click(page, 'Close')
  for (const phase of ['explore', 'notes', 'quiz', 'write', 'boss']) {
    await page.evaluate(
      ({ phase, scenes }) => {
        const k = 'king-lear-quest:v1'
        const s = JSON.parse(localStorage.getItem(k)!)
        if (phase === 'boss') {
          s.route = 'boss'
          s.story.forEach((row: { done: boolean }) => (row.done = true))
          s.cards = scenes.flatMap((scene) => scene.cards.map((c) => c[0]))
        } else s.story[0].phase = phase
        localStorage.setItem(k, JSON.stringify(s))
      },
      { phase, scenes },
    )
    await page.reload()
    await page.waitForSelector(phase === 'quiz' ? '.quiz-inner' : 'main')
    await inspect(page, phase)
  }
})
