import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: 'example.spec.js',
  reporter: 'list',
  use: { ...devices['Desktop Chrome'] },
});
