import { chromium } from '@playwright/test'
const browser = await chromium.launch({ headless: true, channel: process.env.CHANNEL || 'chrome' })
const page = await browser.newPage()
page.on('pageerror', (e) => console.error(e))
page.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text())
})
await page.goto(process.env.GAME_URL || 'http://127.0.0.1:5173/')
await page.evaluate(() => document.fonts.ready)
for (const pair of process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['1440x900', '1024x768', '834x390', '390x844']) {
  const [width, height] = pair.split('x').map(Number)
  await page.setViewportSize({ width, height })
  await page.waitForTimeout(320)
  await page.screenshot({ path: 'tmp/checks/' + pair + '.png', fullPage: true })
  console.log(
    pair,
    await page.evaluate(() => [
      document.body.scrollWidth,
      document.body.scrollHeight,
      document.querySelector('h1')?.textContent,
    ]),
  )
}
await browser.close()
