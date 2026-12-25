import { test, expect } from '@playwright/test'
import { click, seedCourt, shot, start, state } from './helpers'
import { readFile } from 'node:fs/promises'

test('archive keeps partial and complete work, replay leaves the seal intact', async ({ page }) => {
  await start(page)
  await page.locator('[data-archive="0"]').click()
  await click(page, 'Shakespeare is born')
  await page.reload()
  await expect(page.locator('.order-slot').first()).toContainText('Shakespeare is born')
  await click(page, 'The company becomes the King’s Men')
  await click(page, 'Shakespeare dies')
  await click(page, 'Check order')
  await expect(page.getByText('Seal I earned')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Seal I earned')).toBeVisible()
  await click(page, 'Replay this activity')
  await expect(page.locator('.order-slot.filled')).toHaveCount(0)
  await click(page, 'Sky Archive')
  await expect(page.locator('.current')).toContainText('King James')
  expect((await state(page)).seals).toEqual([0])
})

test('backup restores a submitted answer and writing only after confirmation', async ({ page }) => {
  await seedCourt(page, 0, 'write')
  const line = 'His “blushed” suggests embarrassment at being seen as a father.'
  await page.locator('textarea').fill(line)
  await click(page, 'Scene notes')
  await click(page, 'Start checkpoint')
  await page.locator('.options button').nth(1).click()
  await click(page, 'Check answer')
  await expect(page.locator('.feedback.wrong')).toBeVisible()
  const saved = await state(page)
  await click(page, 'Settings')
  const download = page.waitForEvent('download')
  await click(page, 'Download backup')
  const file = await download
  const location = await file.path()
  expect(JSON.parse(await readFile(location, 'utf8'))).toEqual(saved)
  await click(page, 'Restart')
  await click(page, 'Keep progress')
  await click(page, 'Restart')
  await click(page, 'Erase and restart')
  await expect(page.locator('.sky-screen')).toBeVisible()
  await click(page, 'Settings')
  const picker = page.locator('input[type=file]')
  for (const content of [
    'not a file',
    JSON.stringify({ ...saved, cards: ['unknown'] }),
    JSON.stringify({ ...saved, story: null }),
    JSON.stringify({ ...saved, route: 'results' }),
  ]) {
    await picker.setInputFiles({
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from(content),
    })
    await expect(page.getByRole('alert')).toContainText('unchanged')
    expect((await state(page)).seals).toHaveLength(0)
  }
  await picker.setInputFiles(location)
  await expect(page.getByText('Replace current progress?')).toBeVisible()
  await shot(page, 'restore')
  await click(page, 'Cancel')
  expect((await state(page)).route).toBe('sky')
  await picker.setInputFiles(location)
  await click(page, 'Restore this save')
  await expect(page.locator('.feedback.wrong')).toBeVisible()
  expect(await state(page)).toEqual(saved)
  await page.reload()
  await expect(page.locator('.feedback.wrong')).toBeVisible()
  expect((await state(page)).story[0].writing).toEqual(line)
})

test('blocked storage keeps the game playable and exposes portable backup', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('Unavailable')
      },
    })
  })
  await start(page)
  await expect(page.getByText('Save unavailable')).toBeVisible()
  await page.locator('[data-archive="0"]').click()
  await click(page, 'Shakespeare is born')
  await click(page, 'Settings')
  await expect(page.getByText(/blocked saving/)).toBeVisible()
  const event = page.waitForEvent('download')
  await click(page, 'Download backup')
  const file = await event
  const backup = JSON.parse(await readFile(await file.path(), 'utf8'))
  expect(backup.work[0].order).toEqual([2])
})

test('unreadable local save stays untouched until an explicit restart', async ({ page }) => {
  await start(page)
  const partial = JSON.stringify({ version: 1, story: [1] })
  await page.evaluate((value) => localStorage.setItem('king-lear-quest:v1', value), partial)
  await page.reload()
  await click(page, 'Settings')
  await expect(page.getByText(/unreadable save/)).toBeVisible()
  expect(await state(page)).toEqual(JSON.parse(partial))
  await click(page, 'Restart')
  await click(page, 'Erase and restart')
  await expect(page.getByText('Save unavailable')).toHaveCount(0)
  expect((await state(page)).story).toHaveLength(5)
})

test('a repeated final miss can be mastered without overwriting the original attempt', async ({ page }) => {
  await seedCourt(page, 4, 'quiz')
  for (const n of [1, 1, 2, 1]) {
    await page.locator('.options button').nth(n).click()
    await click(page, 'Check answer')
    await click(page, 'Continue')
  }
  await expect(page.getByText('Checkpoint passed')).toBeVisible()
  expect((await state(page)).echoes).toEqual(['e1'])
  await click(page, 'Witness’s Notebook 16 of 20 cards collected')
  await click(page, 'Mistakes')
  await click(page, 'Retry missed questions')
  await page.locator('dialog .options button').nth(1).click()
  await click(page, 'Check answer')
  await click(page, 'Try again')
  await page.locator('dialog .options button').nth(0).click()
  await click(page, 'Check answer')
  await click(page, 'Finish')
  await expect(page.getByText('All caught up')).toBeVisible()
  await click(page, 'Back to mistakes')
  await expect(page.locator('.corrections')).toContainText('Recovered')
  const result = await state(page)
  expect(result.echoes).toEqual([])
  expect(result.attempts.e1).toEqual([[1], [1], [0]])
})
