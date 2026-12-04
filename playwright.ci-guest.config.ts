import { defineConfig } from '@playwright/test';

const baseURL = process.env.BASE_URL ?? 'https://www.sangeetha.com';
const target = new URL(baseURL);

if (target.protocol !== 'https:' || target.hostname !== 'www.sangeetha.com') {
  throw new Error(
    'Guest CI is restricted to https://www.sangeetha.com. ' +
    'Authenticated or non-production targets require a separately reviewed configuration.',
  );
}

export default defineConfig({
  testDir: './tests/ci-guest',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  workers: 1,
  forbidOnly: true,
  retries: 0,
  timeout: 60_000,
  reporter: [['list']],
  outputDir: 'test-results/ci-guest',
  use: {
    baseURL,
    headless: true,
    storageState: { cookies: [], origins: [] },
    screenshot: 'off',
    trace: 'off',
    video: 'off',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },
});
