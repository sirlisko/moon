import { defineConfig } from "vitest/config";

// Day-boundary tests (e.g. moonTransit) depend on the local timezone; pin it
// to match the London observer they use so results don't vary by host (CI is UTC).
process.env.TZ = "Europe/London";

// Scoped to the *.test.ts files in src and scripts — tests/*.spec.js is the separate
// Playwright E2E suite (different test API, run via `pnpm test`) and must
// never be picked up by Vitest's own runner.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    exclude: ["tests/**", "node_modules/**"],
  },
});
