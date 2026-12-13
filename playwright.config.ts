import { defineConfig, devices } from '@playwright/test';

/** Akıllı tahta ve tablet için kısa duman testleri yalnız kendi projelerinde çalışır. */
const DEVICE_SMOKE = /cihaz_profilleri\.spec\.ts/;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: DEVICE_SMOKE,
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
      testIgnore: DEVICE_SMOKE,
    },
    // Sınıftaki akıllı tahta: 1920×1080, dokunmatik, Chrome tabanlı tarayıcı.
    {
      name: 'akilli-tahta',
      testMatch: DEVICE_SMOKE,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1920, height: 1080 },
        hasTouch: true,
      },
    },
    // Öğrenci tableti: yatay 10 inç Android tablet boyutu, Chrome.
    {
      name: 'tablet',
      testMatch: DEVICE_SMOKE,
      use: {
        ...devices['Galaxy Tab S4 landscape'],
      },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: true,
    timeout: 120000,
  },
});
