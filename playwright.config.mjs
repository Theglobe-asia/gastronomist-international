import { defineConfig } from "@playwright/test"
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.mjs",
  timeout: 90000,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3415",
    locale: "en-GB",
    reducedMotion: "reduce",
    launchOptions: {
      executablePath: process.env.GI_CHROMIUM || undefined,
      args: ["--disable-dev-shm-usage", "--disable-gpu"],
    },
  },
  webServer: {
    command: "node tests/serve.mjs",
    url: "http://127.0.0.1:3415/portal",
    timeout: 90000,
    reuseExistingServer: false,
    stdout: "pipe",
  },
})
