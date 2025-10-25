import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      reporter: ["text", "lcov"],
      all: true,
      lines: 0.85,
      branches: 0.85,
      functions: 0.85,
      statements: 0.85
    }
  }
});
