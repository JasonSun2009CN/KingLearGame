// A repeatable local measurement, not a guarantee about a student's hardware.
import { chromium } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { stat } from 'node:fs/promises'
const file = resolve('Play King Lear.html')
const url = process.env.GAME_URL || pathToFileURL(file).href
const browser = await chromium.launch({
  channel: process.env.CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(url)
  await page.waitForSelector('.tarot.current')
  await page.evaluate(() => document.fonts.ready)
  const size = (await stat(file)).size
  console.log('Portable game', (size / 1e6).toFixed(2), 'MB')
  if (url.startsWith('http')) {
    const total = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .concat(performance.getEntriesByType('navigation'))
        .reduce((sum, entry) => sum + entry.decodedBodySize, 0),
    )
    console.log('Initial hosted page with motion, audio off', (total / 1e6).toFixed(2), 'MB decoded')
    if (total > 10_000_000) throw Error('Hosted first load is over 10 MB.')
  }
  async function sample(label) {
    await page.waitForTimeout(600)
    const stats = await page.evaluate(
      () =>
        new Promise((resolve) => {
          let first = 0,
            last = 0
          const frames = []
          function measure(now) {
            if (!first) first = now
            if (last) frames.push(now - last)
            last = now
            if (now - first < 3200) {
              requestAnimationFrame(measure)
              return
            }
            frames.sort((a, b) => a - b)
            resolve({
              fps: +((frames.length * 1000) / (now - first)).toFixed(1),
              p95FrameMs: +frames[Math.floor(frames.length * 0.95)].toFixed(1),
            })
          }
          requestAnimationFrame(measure)
        }),
    )
    console.log(label, stats)
  }
  await sample('Sky Archive')
  for (const route of ['fall', 'court']) {
    await page.evaluate((route) => {
      const k = 'king-lear-quest:v1'
      const g = JSON.parse(localStorage.getItem(k))
      g.seals = [0, 1, 2, 3, 4]
      g.route = route
      g.index = 2
      g.courtOpen = true
      g.story[2].phase = 'watch'
      localStorage.setItem(k, JSON.stringify(g))
    }, route)
    await page.reload()
    await page.waitForSelector(route === 'fall' ? '.gateway' : '.cast')
    if (route === 'court') console.log('Stage', await page.locator('.cast').getAttribute('class'))
    await sample(route === 'fall' ? 'The Fall' : 'Love test')
  }
  if (errors.length) throw new Error(errors.join('\n'))
} finally {
  await browser.close()
}
