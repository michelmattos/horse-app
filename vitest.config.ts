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
    exclude: [...configDefaults.exclude, "e2e/**", "build/**", ".react-router/**"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
