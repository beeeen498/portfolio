import { configDefaults, defineConfig } from "vitest/config";

/* unit tests — see docs: node_modules/next/dist/docs/app/guides/testing/vitest.md */
export default defineConfig({
  /* lets tests use "@/..." imports like the app does (reads tsconfig.json) */
  resolve: { tsconfigPaths: true },
  test: {
    /* jsdom: a fake browser, so sessionStorage / document exist */
    environment: "jsdom",
    /* e2e/ is for Playwright (npm run test:e2e), not Vitest */
    exclude: [...configDefaults.exclude, "e2e/**"],
  },
});
