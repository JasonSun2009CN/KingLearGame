import { expect, type Page } from '@playwright/test'
import qs from '../src/content/questions.json' with { type: 'json' }
import story from '../src/content/scenes.json' with { type: 'json' }
export const btn = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })
export const click = (page: Page, name: string | RegExp) => btn(page, name).first().click()
export const state = async (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('king-lear-quest:v1')!))
export const shot = async (page: Page, id: string) => {
  if (!process.env.SHOTS) return
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(450)
  await page.screenshot({ path: 'tmp/checks/' + id + '.png', fullPage: true })
}
export async function start(page: Page) {
  page.on('pageerror', (err) => {
    throw err
  })
  await page.goto('/')
  await expect(page.getByText('The Sky Archive', { exact: true }).first()).toBeVisible()
}
export async function prologue(page: Page) {
  await page.locator('[data-archive="0"]').click()
  await shot(page, 'timeline')
  await click(page, 'The company becomes the King’s Men')
  await click(page, 'Shakespeare dies')
  await click(page, 'Shakespeare is born')
  await click(page, 'Check order')
  await expect(page.getByText(/Start with Shakespeare/)).toBeVisible()
  await click(page, 'Reset')
  await click(page, 'Shakespeare is born')
  await click(page, 'The company becomes the King’s Men')
  await click(page, 'Shakespeare dies')
  await click(page, 'Check order')
  await shot(page, 'seal')
  await click(page, 'King James')
  await shot(page, 'map')
  await click(page, 'Compare maps')
  await click(page, /One united state/)
  await click(page, 'Ideas of the Age')
  await click(page, 'Lear, king of Britain')
  await click(page, 'Kent, an earl')
  await click(page, 'Oswald, a steward')
  await click(page, 'Check order')
  await click(page, 'Jacobean English')
  await shot(page, 'match')
  for (const key of ['thou', 'you (singular)', 'hath', 'has', 'doth', 'does', 'thy', 'your'])
    await click(page, key)
  await click(page, 'The Play')
  await shot(page, 'editions')
  await click(page, 'Turn the page')
  await click(page, /The early texts differ/)
  await click(page, 'Archive check')
  await expect(page.locator('.quiz-title')).toBeVisible()
}
export async function quiz(page: Page, lane: string, miss: string[] = []) {
  const seen: string[] = []
  await expect(page.locator('.quiz-inner')).toBeVisible()
  for (let turn = 0; turn < 15; turn++) {
    const run = (await state(page)).quizzes[lane]
    if (run.done) break
    const id = run.queue[run.cursor]
    const q = qs.find((q) => q.id === id)!
    const ans = Array.isArray(q.answer) ? [...q.answer] : [q.answer]
    if (miss.includes(id) && !seen.includes(id)) {
      if (ans.length > 1) ans.reverse()
      else ans[0] = (ans[0] + 1) % 3
    }
    seen.push(id)
    const options = page.locator('.options button')
    for (const i of ans) await options.nth(i).click()
    await click(page, 'Check answer')
    if (lane === 'p' && turn === 0) await shot(page, 'quiz')
    await page.locator('.quiz-inner .actions .action').click()
  }
  await expect(page.getByText('Checkpoint passed')).toBeVisible()
  return seen
}
export async function seedCourt(page: Page, index = 0, phase = 'intro') {
  await start(page)
  await page.evaluate(
    ({ index, phase, story }) => {
      const key = 'king-lear-quest:v1'
      const s = JSON.parse(localStorage.getItem(key)!)
      s.seals = [0, 1, 2, 3, 4]
      s.courtOpen = true
      s.route = 'court'
      s.index = index
      s.quizzes.p = {
        key: 'p',
        queue: ['p1', 'p2', 'p3', 'p4', 'p5'],
        cursor: 5,
        selection: [],
        submitted: false,
        done: true,
        earned: ['p1', 'p2', 'p3', 'p4', 'p5'],
      }
      for (let i = 0; i < index; i++) {
        s.story[i].done = true
        s.cards.push(...story[i].cards.map((c) => c[0]))
      }
      s.story[index].phase = phase
      localStorage.setItem(key, JSON.stringify(s))
    },
    { index, phase, story },
  )
  await page.reload()
  await expect(page.locator('[data-route=court]')).toBeVisible()
}
