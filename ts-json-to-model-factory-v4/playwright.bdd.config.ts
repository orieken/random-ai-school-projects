import { defineConfig } from 'playwright-bdd';
import { devices } from '@playwright/test';

export default defineConfig({
  features: ['bdd/features/**/*.feature'],
  steps: ['bdd/steps/**/*.ts'],
  use: { trace: 'on-first-retry' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
