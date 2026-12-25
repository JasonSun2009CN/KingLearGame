// Reproduce branch/root hosting without Vite, including the repository URL prefix.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const root = resolve('.')
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost')
    if (!url.pathname.startsWith('/KingLearGame/')) {
      res.writeHead(404).end()
      return
    }
    const relative = decodeURIComponent(url.pathname.slice('/KingLearGame/'.length)) || 'index.html'
    const file = resolve(root, relative)
    if (!file.startsWith(root + sep)) {
      res.writeHead(404).end()
      return
    }
    const data = await readFile(file)
    res.setHeader(
      'Content-Type',
      file.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream',
    )
    res.end(data)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
let browser
try {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  const failures = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) failures.push(r.url())
  })
  const url = 'http://127.0.0.1:' + server.address().port + '/KingLearGame/'
  await page.goto(url)
  await page.waitForSelector('.tarot.current')
  assert(page.url().endsWith('/KingLearGame/Play%20King%20Lear.html'))
  await page.locator('[data-archive="0"]').click()
  for (const name of [
    'Shakespeare is born',
    'The company becomes the King’s Men',
    'Shakespeare dies',
    'Check order',
  ]) {
    await page.getByRole('button', { name, exact: true }).click()
  }
  await page.getByText('Seal I earned').waitFor()
  await page.reload()
  await page.getByText('Seal I earned').waitFor()
  assert.deepEqual(errors, [])
  assert.deepEqual(failures, [])
  console.log('Branch/root hosting passed under /KingLearGame/, including first activity and saved progress.')
} finally {
  await browser?.close()
  await new Promise((done) => server.close(done))
}
