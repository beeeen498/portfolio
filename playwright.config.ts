import { defineConfig, devices } from "@playwright/test";

/* ========================
   END-TO-END TESTS — a real browser clicks through the built site.
   run: npm run test:e2e   (docs: node_modules/next/dist/docs/app/guides/testing/playwright.md)
   tests the production build, because some bugs only happen there
   (e.g. the React #300 crash after sending the contact form)
======================== */
const PORT = 3100;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  /* fail if test.only is left in by accident */
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    /* keep a trace when a test fails, to see what happened */
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
