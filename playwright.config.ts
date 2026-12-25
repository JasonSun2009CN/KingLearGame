import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  timeout: 170000,
  expect: { timeout: 6500 },
  workers: 1,
  reporter: 'list',
  use: {
    actionTimeout: 8500,
    channel: process.env.CHANNEL || 'chrome',
    headless: true,
    baseURL: process.env.QUEST_URL || 'http://127.0.0.1:5187',
    viewport: { width: 1366, height: 840 },
    screenshot: 'only-on-failure',
    launchOptions: { args: ['--disable-background-timer-throttling', '--enable-unsafe-swiftshader'] },
  },
  webServer: process.env.QUEST_URL
    ? undefined
    : {
        command: 'npm run dev -- --port 5187 --strictPort',
        url: 'http://127.0.0.1:5187',
        reuseExistingServer: true,
      },
})
