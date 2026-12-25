import { test, expect, type Page } from '@playwright/test'
import { btn, click, shot, start, state } from './helpers'
import scenes from '../src/content/scenes.json' with { type: 'json' }
import questions from '../src/content/questions.json' with { type: 'json' }
import boss from '../src/content/boss.json' with { type: 'json' }
import { readFile } from 'node:fs/promises'

async function seedBoss(page: Page, limited = false) {
  await start(page)
  await page.evaluate(
    ({ scenes, limited, questions }) => {
      const key = 'king-lear-quest:v1'
      const g = JSON.parse(localStorage.getItem(key)!)
      g.seals = [0, 1, 2, 3, 4]
      g.courtOpen = true
      g.route = 'boss'
      g.prefs.motion = false
      g.story.forEach(
        (s: { done: boolean; phase: string; reviewed: boolean; writing: string }, i: number) => {
          s.done = true
          s.reviewed = true
          s.phase = 'write'
          s.writing = 'A short reflection on ' + scenes[i].title + '.'
        },
      )
      g.cards = scenes.flatMap((s) => s.cards.slice(0, limited ? 1 : 4).map((c) => c[0]))
      for (const q of questions) {
        const a = Array.isArray(q.answer) ? q.answer : [q.answer]
        g.attempts[q.id] = ['c1', 'b2', 'e3'].includes(q.id) ? [[(a[0] + 1) % 3], a] : [a]
      }
      localStorage.setItem(key, JSON.stringify(g))
    },
    { scenes, limited, questions },
  )
  await page.reload()
  await expect(page.locator('.stance-list')).toBeVisible()
}
const routes = [
  [
    ['test', 'most'],
    ['family', 'law'],
    ['power', 'dragon'],
  ],
  [
    ['power', 'better'],
    ['flatter', 'words'],
    ['plan', 'heat'],
  ],
  [
    ['family', 'blush'],
    ['insight', 'slender'],
    ['pressure', 'nothing'],
  ],
]
async function strike(page: Page, point: string, id: string, negative: boolean) {
  await page.locator('[data-point="' + point + '"]').click()
  if (negative) {
    await shot(page, 'choose-quote')
    const links = boss.points.find((p) => p.id === point)!.links
    const keys = await page
      .locator('[data-quote]')
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-quote')!))
    const wrong = keys.find((k) => !links.includes(k))!
    await page.locator('[data-quote="' + wrong + '"]').click()
    await page.locator('[data-reading]').first().click()
    await click(page, 'Strike shield')
    await expect(page.getByText('Point and quotation do not match.')).toBeVisible()
    await click(page, 'Change quotation')
  }
  await page.locator('[data-quote="' + id + '"]').click()
  if (negative) {
    await page
      .locator('[data-reading]:not([data-reading="' + id + '"])')
      .first()
      .click()
    await click(page, 'Strike shield')
    await expect(page.getByText('Check the analysis.')).toBeVisible()
    await shot(page, 'wrong-link')
  }
  await page.locator('[data-reading="' + id + '"]').click()
  if (negative) await page.reload()
  await click(page, 'Strike shield')
}
for (const [n, route] of routes.entries()) {
  test('shields and export · ' + boss.positions[n].label, async ({ page }) => {
    await seedBoss(page)
    if (n === 0) await shot(page, 'boss')
    await page.locator('.stance-list .option').nth(n).click()
    for (const [i, [point, quote]] of route.entries()) {
      const negative = n === 0 && i === 0
      await strike(page, point, quote, negative)
      if (negative) await shot(page, 'shield')
      await click(page, i === 2 ? 'See results' : 'Next shield')
    }
    const data = await state(page)
    expect(data.chains).toHaveLength(3)
    expect(data.route).toBe('results')
    await expect(page.locator('.stats strong').nth(0)).toHaveText('17 / 20')
    await expect(page.locator('.stats strong').nth(1)).toHaveText('3')
    await page.locator('textarea').fill('My essay for a practice reading.')
    const downloading = page.waitForEvent('download')
    await btn(page, 'Download plan & draft').first().click()
    const file = await downloading
    const text = await readFile(await file.path(), 'utf8')
    expect(text).toContain('My essay for a practice reading.')
    expect(text).toContain(boss.prompt)
    expect(text).toContain(boss.positions[n].label)
    for (const [point, quote] of route) {
      expect(text).toContain(boss.points.find((p) => p.id === point)!.text)
      expect(text).toContain(boss.readings[quote as keyof typeof boss.readings])
    }
    if (n === 0) {
      await shot(page, 'results')
      await page.pdf({ path: 'tmp/pdfs/notes.pdf', format: 'A4', preferCSSPageSize: true })
      await click(page, 'Witness’s Notebook 20 of 20 cards collected')
      await page.pdf({ path: 'tmp/pdfs/notes-dialog.pdf', format: 'A4', preferCSSPageSize: true })
      await click(page, 'Close')
      await click(page, 'Try another argument')
      await click(page, 'Restore shields')
      await expect(page.locator('.stance-list')).toBeVisible()
      expect((await state(page)).cards).toHaveLength(20)
    }
  })
}
test('find an uncollected card without losing the argument', async ({ page }) => {
  await seedBoss(page, true)
  await page.locator('.stance-list .option').first().click()
  await page.locator('[data-point="test"]').click()
  await expect(page.locator('.recover')).toBeVisible()
  await page.locator('.recover button').first().click()
  await page.locator('.modal-body .missing').filter({ hasText: 'Love in competition' }).click()
  await click(page, 'Collect card')
  await click(page, 'Close')
  await page.locator('[data-quote="most"]').click()
  await page.locator('[data-reading="most"]').click()
  await click(page, 'Strike shield')
  await click(page, 'Next shield')
  const s = await state(page)
  expect(s.chains[0]).toEqual({ point: 'test', quote: 'most', analysis: 'most' })
})
