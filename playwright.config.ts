import { defineConfig, devices } from '@playwright/test';


const testRunId = process.env.TEST_RUN_ID || `pw-${Date.now()}`;
process.env.TEST_RUN_ID = testRunId;
process.env.TEST_WORKER_ID = 'playwright-server';

export default defineConfig({
  globalSetup: require.resolve('./test/playwright-global-setup'),
  globalTeardown: require.resolve('./test/playwright-global-teardown'),
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'off',
    video: 'off',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: /future-phase\/.*/,
    },
    {
      name: 'future-phase',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /future-phase\/.*/,
    }
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
    env: {
      APP_ENV: 'test',
      DATABASE_URL: process.env.DATABASE_URL || 'postgresql://zooma:zooma_password@localhost:5432/zooma_test?schema=public',
      TEST_RUN_ID: testRunId,
      TEST_WORKER_ID: 'playwright-server',
      CRON_SECRET: process.env.CRON_SECRET || 'test_cron_secret',
    }
  },
});
