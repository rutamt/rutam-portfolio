import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  use: { baseURL: 'http://localhost:4321' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // --ignore-lock keeps Astro in the foreground (it self-daemonizes under AI agents)
    command: 'npm run preview -- --port 4321 --ignore-lock',
    port: 4321,
    reuseExistingServer: !process.env.CI,
  },
});
