import { defineConfig } from 'vitest/config';

// Vitest config: exclude Playwright e2e and BDD artifacts so Vitest runs only unit tests.
export default defineConfig({
  test: {
    // Don't pick up Playwright E2E specs or BDD artifacts.
    exclude: [
      'e2e/**',
      'bdd/**',
      'features/**',
      'playwright.bdd.config.ts',
      'node_modules/**'
    ],
    environment: 'node',
  },
});
