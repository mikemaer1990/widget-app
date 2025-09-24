import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/integration',
  timeout: 30 * 1000,
  expect: {
    timeout: 5000,
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    actionTimeout: 0,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'electron',
      use: {
        ...devices['Desktop Chrome'],
        // Electron specific configuration
        launchOptions: {
          executablePath: require('electron'), // path to electron executable
          args: ['./build/main/main.js'], // electron app entry point
        },
      },
    },
  ],
  webServer: {
    command: 'npm run dev:renderer',
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
});