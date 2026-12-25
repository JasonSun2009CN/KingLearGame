import { test, expect } from '@playwright/test'
import records from '../src/content/quotes.json' with { type: 'json' }
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { click, prologue, quiz, shot, state } from './helpers'

test('double-click HTML opens, plays and saves without an internet connection', async ({ page, context }) => {
  const requests: string[] = [],
    errors: string[] = []
  page.on('request', (req) => {
    if (req.url().startsWith('http')) requests.push(req.url())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await context.setOffline(true)
  await page.goto(pathToFileURL(resolve('Play King Lear.html')).href)
  await expect(page.locator('h1').first()).toHaveText('The Sky Archive')
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.fonts.check('600 22px "Cormorant Garamond"'))).toBe(true)
  await shot(page, 'offline')
  await click(page, 'Witness’s Notebook')
  await click(page, 'Find a quotation')
  await expect(page.locator('.line-result')).toHaveCount(66)
  const rendered = await page
    .locator('.line-result')
    .evaluateAll((items) =>
      items.map((item) => [
        item.querySelector('blockquote')!.textContent,
        item.querySelector('figcaption')!.textContent,
      ]),
    )
  const expected = Object.values(records).map(([who, pageNo, quote]) => {
    const speaker = who === 'Lear' ? 'King Lear' : who === 'France' ? 'King of France' : who
    return ['“' + quote + '”', speaker + ' · 1.1 · PDF p. ' + pageNo]
  })
  expect(rendered).toEqual(expected)
  await click(page, 'Close')
  await click(page, 'Enable sound')
  await expect(page.getByRole('button', { name: 'Mute sound' })).toBeVisible()
  await click(page, 'Settings')
  await page.getByRole('switch', { name: 'Motion' }).click()
  await click(page, 'Close')
  await prologue(page)
  await quiz(page, 'p')
  await click(page, 'Begin the Fall')
  await click(page, 'Enter the palace')
  await click(page, 'Watch scene')
  await expect(page.locator('.cast.live')).toBeVisible()
  await click(page, 'Next')
  await click(page, 'Mute sound')
  await page.reload()
  await expect(page.locator('.reading blockquote')).toContainText('Is not this your son')
  expect((await state(page)).prefs.sound).toBe(false)
  expect(requests).toEqual([])
  expect(errors).toEqual([])
})
