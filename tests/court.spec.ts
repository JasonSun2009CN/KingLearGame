import { test, expect } from '@playwright/test'
import { btn, click, prologue, quiz, shot, start, state } from './helpers'
import scenes from '../src/content/scenes.json' with { type: 'json' }
import quotes from '../src/content/quotes.json' with { type: 'json' }

test('witness journey through the five challenges, checkpoints, card recovery, reflections and echoes', async ({
  page,
}) => {
  test.setTimeout(330000)
  await start(page)
  await prologue(page)
  await quiz(page, 'p', ['p3'])
  await click(page, 'Begin the Fall')
  await shot(page, 'fall')
  await click(page, 'Enter the palace')
  await click(page, 'Settings')
  await page.getByRole('switch', { name: 'Motion' }).click()
  await click(page, 'Close')
  for (const [i, scene] of scenes.entries()) {
    await click(page, 'Watch scene')
    for (const [j, line] of scene.lines.entries()) {
      const id = line[0]
      if (id !== '!') {
        const q = quotes[id as keyof typeof quotes]
        await expect(page.locator('.reading blockquote')).toHaveText('“' + q[2] + '”')
        if (j === 0 && i === 0) {
          await click(page, 'Auto-play')
          await click(page, 'Inspect Kent')
          await expect(page.getByText('A witness’s reading')).toBeVisible()
          await click(page, 'Back to the scene')
          await expect(btn(page, 'Auto-play')).toBeVisible()
          await click(page, 'Plain English')
          await expect(page.locator('.gloss')).toBeVisible()
          await click(page, 'Plain English')
        }
        await page.locator('.transport .action').click()
      } else {
        await expect(page.locator('.puzzle h1')).toHaveText(scene.puzzle.title)
        switch (i) {
          case 0:
            await click(page, 'often')
            await expect(page.locator('.feedback.wrong')).toBeVisible()
            await click(page, 'blushed')
            break
          case 1:
            await click(page, 'Trace the right boundary')
            await click(page, 'Trace the left boundary')
            break
          case 2:
            await click(page, /Outdo my sisters/)
            await expect(page.locator('.reveal .quote blockquote')).toHaveText('“Nothing, my lord.”')
            await click(page, 'Try another choice')
            await click(page, /Refuse to compete/)
            await expect(page.locator('.reveal .quote blockquote')).toHaveText('“Nothing, my lord.”')
            break
          case 3:
            await click(page, 'Cordelia’s own worth')
            await click(page, 'The promised land')
            await click(page, 'Check weights')
            await expect(page.locator('.feedback.wrong')).toBeVisible()
            await click(page, 'Reset')
            await click(page, 'The promised land')
            await click(page, 'Cordelia’s own worth')
            await click(page, 'Check weights')
            break
          case 4:
            await page.locator('.compare-lines button').nth(3).click()
            await page.locator('.compare-lines button').nth(1).click()
            await click(page, 'Check lines')
            break
        }
        await click(page, 'Return to the play')
      }
    }
    await expect(page.locator('.collect-token')).toHaveCount(4)
    if (i === 0) {
      await shot(page, 'explore')
      await click(page, 'Inspect Gloucester')
      await page.locator('dialog .option').first().click()
      await shot(page, 'card')
      await click(page, 'Collect card')
      await click(page, 'Keep exploring')
      await click(page, 'Open scene notes')
      await expect(page.locator('.missing')).toHaveCount(3)
      await page.locator('.missing').first().click()
    }
    const first = i === 0 ? 1 : 0
    for (let n = first; n < 4; n++) {
      await page.locator('.collect-token').nth(n).click()
      await click(page, 'Collect card')
      await click(page, n === 3 ? 'Done' : 'Keep exploring')
    }
    await click(page, 'Open scene notes')
    if (i === 0) await shot(page, 'notes')
    await click(page, 'Start checkpoint')
    const seen = await quiz(page, scene.id, i === 0 ? ['a2', 'a3'] : i === 3 ? ['d1'] : [])
    if (i === 0) expect(seen).toEqual(['p3', 'a1', 'a2', 'a3', 'a2', 'a3'])
    if (i === 4) expect(seen).toEqual(['d1', 'e1', 'e2', 'e3'])
    await click(page, 'Try close reading')
    await page.locator('textarea').fill('An observation about ' + scene.title + '.')
    if (i === 0) {
      await page.reload()
      await expect(page.locator('textarea')).toHaveValue('An observation about In the Corridor.')
    }
    await click(page, 'Compare with a model')
    if (i === 0) await shot(page, 'transfer')
    await page.getByRole('checkbox').first().check()
    await page.locator('.transfer .action').click()
    expect((await state(page)).story[i].done).toBeTruthy()
  }
  const g = await state(page)
  expect(g.route).toBe('boss')
  expect(g.cards).toHaveLength(20)
  expect(Object.keys(g.attempts)).toHaveLength(20)
  expect(g.echoes).toHaveLength(0)
  await click(page, 'Witness’s Notebook 20 of 20 cards collected')
  await shot(page, 'notebook')
  await click(page, 'Quote practice')
  await click(page, 'Reveal answer')
  await click(page, 'I knew it')
  await expect(page.getByText('1 / 20 recalled')).toBeVisible()
  await click(page, 'Close')
  await page.reload()
  await page.locator('.stance-list button').nth(1).click()
  for (const [index, [point, quote]] of [
    ['power', 'better'],
    ['flatter', 'words'],
    ['plan', 'heat'],
  ].entries()) {
    await page.locator('[data-point="' + point + '"]').click()
    await page.locator('[data-quote="' + quote + '"]').click()
    await page.locator('[data-reading="' + quote + '"]').click()
    await click(page, 'Strike shield')
    await click(page, index === 2 ? 'See results' : 'Next shield')
  }
  await expect(page.locator('.stats strong')).toHaveText(['16 / 20', '4', '20 / 20', '20 / 20'])
  await page.locator('#essay').fill('My conclusion about responsibility.')
  await page.reload()
  await expect(page.locator('#essay')).toHaveValue('My conclusion about responsibility.')
  await expect(page.locator('.chain-summary:visible')).toHaveCount(3)
  await click(page, 'Mistakes (4)')
  await expect(page.locator('.corrections article:visible')).toHaveCount(4)
})
