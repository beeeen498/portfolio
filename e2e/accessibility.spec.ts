import { expect, test } from "@playwright/test";

/* ========================
   ACCESSIBILITY — screen readers need a name for every link and button.
   icon-only elements must get one via aria-label, in the page's language.
======================== */

test.beforeEach(async ({ page }) => {
  await page.route("**/negishot.co.il/**", (route) => route.abort());
  await page.addInitScript(() =>
    sessionStorage.setItem("loaderPlayed", "true"),
  );
  await page.goto("/");
});

/* only visible elements: hidden ones (e.g. the closed mobile menu on
   desktop) are skipped by screen readers too */
async function expectAllNamed(page: import("@playwright/test").Page) {
  const elements = page.locator("a:visible, button:visible");
  const count = await elements.count();
  expect(count).toBeGreaterThan(0);

  for (let i = 0; i < count; i++) {
    await expect(elements.nth(i)).toHaveAccessibleName(/\S/);
  }
}

test("every link and button has an accessible name (desktop)", async ({ page }) => {
  await expectAllNamed(page);
});

test("every link and button has an accessible name (phone, menu open)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Menu" }).click();
  await expectAllNamed(page);
});

test("icon labels switch to Hebrew", async ({ page }) => {
  await page.getByRole("button", { name: /EN\s*\/\s*HE/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "he");

  await expect(page.getByRole("link", { name: "פרופיל LinkedIn" })).toBeAttached();
  await expect(page.getByRole("link", { name: "גלילה למטה" })).toBeAttached();
});
