import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: process.env.APP_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "pnpm build && pnpm start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      CAPTURE_EMAILS: "1",
      MOCK_EMAIL_SEND: "1",
      APP_URL: "http://localhost:3000",
      AUTH_SECRET: process.env.AUTH_SECRET ?? "e2e-test-secret-not-for-production",
      RESEND_FROM_EMAIL: "no-reply@customereta.com",
    },
  },
});
