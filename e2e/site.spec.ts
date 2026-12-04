import { expect, test, type Page } from "@playwright/test";

/* ========================
   SMOKE TESTS — the main things a visitor does
======================== */

const EMAILJS = "https://api.emailjs.com/**";

/* every test: block the third-party accessibility widget (keeps tests fast
   and offline-safe) and fail on any uncaught JS error (e.g. React crashes) */
test.beforeEach(async ({ page }) => {
  await page.route("**/negishot.co.il/**", (route) => route.abort());
  page.on("pageerror", (err) => {
    throw new Error(`Uncaught error in the page: ${err.message}`);
  });
});

/* pretend the intro already played this session → page shows at once */
async function skipIntro(page: Page) {
  await page.addInitScript(() =>
    sessionStorage.setItem("loaderPlayed", "true"),
  );
}

async function fillContactForm(page: Page) {
  await page.locator("#contact-fullName").fill("  Test Visitor ");
  await page.locator("#contact-email").fill(" visitor@example.com ");
  await page.locator("#contact-message").fill("Hello from Playwright");
}

test.describe("intro loader", () => {
  test("first visit: shows the loader, then the page", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/loading/);
    await expect(page.getByText('console.log("')).toBeVisible();
    /* min 3 s, max 6 s — give a little extra */
    await expect(page.locator("html")).not.toHaveClass(/loading/, {
      timeout: 8_000,
    });
    await expect(page.locator("#pre-loader")).toBeHidden();
  });

  test("repeat visit: no loader, no grey cover", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveClass(/loading/);
    await expect(page.locator("#pre-loader")).toBeHidden();
  });
});

test.describe("navigation and language", () => {
  test.beforeEach(async ({ page }) => {
    await skipIntro(page);
    await page.goto("/");
  });

  test("menu link scrolls to its section", async ({ page }) => {
    await page.locator("nav").first().getByRole("link", { name: "Contact" }).click();
    await expect(page.locator("#contact")).toBeInViewport();
  });

  test("language toggle switches to Hebrew and back", async ({ page }) => {
    const toggle = page.getByRole("button", { name: /EN\s*\/\s*HE/ });
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("lang", "he");
    await expect(page.locator("nav").first().getByRole("link", { name: "בית" })).toBeVisible();

    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("carousel images load", async ({ page }) => {
    await page.locator("#projects").scrollIntoViewIfNeeded();
    const images = page.locator("#projects img");
    await expect(images).toHaveCount(5);
    /* every image downloaded and decoded (catches 404 / 402) */
    await expect
      .poll(() =>
        images.evaluateAll((imgs) =>
          (imgs as HTMLImageElement[]).every((img) => img.naturalWidth > 0),
        ),
      )
      .toBe(true);
  });
});

test.describe("contact form", () => {
  test.beforeEach(async ({ page }) => {
    await skipIntro(page);
    await page.goto("/#contact");
  });

  test("empty form shows an error for each field", async ({ page }) => {
    let sent = false;
    await page.route(EMAILJS, (route) => {
      sent = true;
      return route.fulfill({ status: 200, body: "OK" });
    });

    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText("Full name is required")).toBeVisible();
    await expect(page.getByText("Please enter a valid email")).toBeVisible();
    await expect(page.getByText("Message is required")).toBeVisible();
    expect(sent).toBe(false);
  });

  /* regression: the live site crashed here with React error #300 */
  test("successful send shows the success message (no crash)", async ({ page }) => {
    let body = "";
    await page.route(EMAILJS, (route) => {
      body = route.request().postData() ?? "";
      return route.fulfill({ status: 200, body: "OK" });
    });

    await fillContactForm(page);
    await page.getByRole("button", { name: "Send" }).click();

    await expect(page.getByText("Message sent successfully!")).toBeVisible();
    /* trimmed values are sent */
    expect(body).toContain('"user_email":"visitor@example.com"');
    expect(body).toContain('"from_name":"Test Visitor"');
  });

  test("failed send shows an error and keeps the form", async ({ page }) => {
    await page.route(EMAILJS, (route) =>
      route.fulfill({ status: 500, body: "Server error" }),
    );

    await fillContactForm(page);
    await page.getByRole("button", { name: "Send" }).click();

    /* filter: Next.js also adds an empty role="alert" (route announcer) */
    await expect(
      page.getByRole("alert").filter({ hasText: "Something went wrong" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Send" })).toBeEnabled();
  });

  test("Hebrew success message is right-to-left", async ({ page }) => {
    await page.route(EMAILJS, (route) => route.fulfill({ status: 200, body: "OK" }));
    await page.getByRole("button", { name: /EN\s*\/\s*HE/ }).click();

    await fillContactForm(page);
    await page.getByRole("button", { name: "שליחה" }).click();

    const success = page.getByText("ההודעה נשלחה בהצלחה!");
    await expect(success).toBeVisible();
    await expect(success).toHaveAttribute("dir", "rtl");
  });
});

test("unknown page shows the 404 page with a link home", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByText("Page not found")).toBeVisible();
  await page.getByRole("link", { name: "Back to homepage" }).click();
  await expect(page).toHaveURL("/");
});
