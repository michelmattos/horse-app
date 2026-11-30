import { configDefaults, defineConfig } from "vitest/config";

// Kept separate from vite.config.ts so the React Router Vite plugin
// (which expects to run inside `react-router dev/build`) isn't loaded in tests.
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    include: ["**/*.test.{ts,tsx}"],
    exclude: [...configDefaults.exclude, "build/**", ".react-router/**"],
    setupFiles: ["./vitest.setup.ts"],
    // `--changed` (used on PRs in CI) only follows the import graph; changes to
    // these files run the whole suite since they affect every test without being imported.
    forceRerunTriggers: [
      ...configDefaults.forceRerunTriggers,
      "**/tsconfig.json",
      "**/bun.lock",
      "**/.github/workflows/ci.yml",
    ],
  },
});
