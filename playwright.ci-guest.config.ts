import { defineConfig } from '@playwright/test';

const baseURL = process.env.BASE_URL ?? 'https://www.sangeetha.com';
const target = new URL(baseURL);

if (
  target.origin !== 'https://www.sangeetha.com' ||
  target.username.length > 0 ||
  target.password.length > 0 ||
  target.search.length > 0 ||
  target.hash.length > 0
) {
  throw new Error(
    'Guest CI is restricted to https://www.sangeetha.com with no URL credentials, query, or fragment.',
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
    serviceWorkers: 'block',
    screenshot: 'off',
    trace: 'off',
    video: 'off',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },
});
