import { defineConfig } from '@playwright/test'

const url = 'http://127.0.0.1:4173'

export default defineConfig({
  testDir: './e2e',
  projects: ['chromium', 'firefox', 'webkit'].map(browserName => ({
    name: browserName,
    use: { browserName },
  })),
  webServer: {
    command: 'npm run preview:test',
    url,
  },
  use: { baseURL: url, trace: 'retain-on-failure' },
  workers: 3,
  retries: 0,
  forbidOnly: true,
  reporter: [['list'], ['./e2e/summary.mjs']],
})
