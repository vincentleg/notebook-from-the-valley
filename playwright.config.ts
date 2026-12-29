import { defineConfig, devices } from '@playwright/test';
const PORT = 4399;
export default defineConfig({
  testDir: 'tests/e2e', fullyParallel: true, workers: process.env.CI ? 2 : 6, reporter: [['list']], timeout: 30_000,
  use: { baseURL: process.env.BASE_URL ?? `http://localhost:${PORT}` },
  webServer: process.env.BASE_URL ? undefined : { command: `PORT=${PORT} node scripts/serve.mjs`, port: PORT, reuseExistingServer: false },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'], testMatch: /(journeys|layout|motion|california|magazine|profile|essays)\.spec/ },
    { name: 'webkit', use: devices['Desktop Safari'], testMatch: /(journeys|layout|motion|california|magazine|profile|essays)\.spec/ },
  ],
});
