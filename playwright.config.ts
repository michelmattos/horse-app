import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const baseURL = `http://localhost:${PORT}`;
const API_URL = "http://localhost:3016";

export default defineConfig({
  testDir: "app",
  testMatch: "**/*.e2e.@(ts|tsx)",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  globalTimeout: 60 * 60 * 1000,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "html",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: [
    {
      // Backend API (see compose.yaml). Runs in the foreground so Playwright
      // owns its lifecycle; SIGINT makes compose stop the container on exit.
      command: "docker compose up api",
      url: `${API_URL}/horse`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      gracefulShutdown: { signal: "SIGINT", timeout: 10_000 },
    },
    {
      // Test the production build on CI, the dev server locally.
      command: process.env.CI
        ? "bun run build && bun run start"
        : `bunx react-router dev --port ${PORT} --strictPort`,
      url: baseURL,
      env: { PORT: String(PORT), API_URL },
      reuseExistingServer: !process.env.CI,
    },
  ],
});
