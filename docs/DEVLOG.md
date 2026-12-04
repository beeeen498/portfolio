# Dev log

## 2026-12-03 — Project review fixes (branch `chore/review-improvements`)

- **Contact form**: shows a translated error when sending fails (it used to
  fail silently). Fixed a hook called after an early return, wrong error
  styling on email/message, and linked labels to inputs.
  (`components/homepage/Contact/*`, `translations/translations.ts`)
- **Translations**: "In Progress" label and carousel arrow labels now in EN/HE.
  (`Carousel.tsx`)
- **Loader**: no grey flash on repeat visits; a `<head>` script decides before
  first paint. (`app/layout.tsx`, `app/main.scss`, `Loader.tsx`) — see ADR 0002.
- **Images**: carousel uses `next/image` (2.4 MB PNG → ~9 KB WebP per card).
- **SEO**: OG image is now `app/opengraph-image.jpg` (1200×630, 85 KB, was a
  2.3 MB PNG with wrong size in metadata). Added `metadataBase`, sitemap,
  robots, Twitter card. (`app/*`, `lib/site.ts`)
- **Config**: EmailJS service/template IDs moved to env vars; added
  `.env.example`. npm only — removed pnpm files (ADR 0001).
- **Cleanup**: removed unused `hasPlayed` from LoaderContext; fixed all 25
  ESLint errors (next/link, escaped apostrophes, derived state in Hero,
  LanguageContext saves only on user choice); menu button aria attributes.
- **Docs**: real README (setup, structure, how to add a project), this DEVLOG,
  DEBUG, ADRs 0001–0003, project notes in CLAUDE.md.
- **Process**: all work on a branch, nothing committed to `main`.
- **Review fixes** (after code review): trimmed contact values, env check
  before "Sending...", shared constants in `lib/loader.ts` and `lib/site.ts`,
  `sessionStorage` guarded in Loader.
- Not done on purpose: `dir="rtl"` on `<html>` (would mirror LTR-only parts
  like the header rows; sections already set `dir`) — ADR 0003. Two `exhaustive-deps`
  warnings left in Hero/Carousel (fixing needs a refactor of the intro
  animations).

## 2026-12-04 — Tests and lint warnings

- **Tests**: added Vitest (`vitest.config.mts`, scripts `test`, `test:watch`,
  `typecheck`). 17 unit tests: contact validation + trimming
  (`lib/contact.test.ts`), loader storage flag incl. blocked storage
  (`lib/loader.test.ts`), EN/HE translation keys in sync
  (`translations/translations.test.ts`). Contact rules moved to `lib/contact.ts`.
- `@types/node` ^20 → ^22 to match Node 22 (vitest 5 requires it).
- **Lint warnings → 0**: Hero effect now lists all its values (safe: it returns
  early after the intro). Carousel uses `useEffectEvent` so the entrance
  animation plays once without hiding dependencies.

## 2026-12-04 — Security updates

- `npm audit fix` on dev dependencies; Next.js 16.2.12 → 16.5.0 (and
  `eslint-config-next`) — fixes critical advisories incl. image optimization,
  which the carousel uses. `npm audit`: 0 vulnerabilities.
- No config changes needed (`next.config.ts` is empty). Note: from 16.3 the
  new scroll handler is the default (focus unchanged after navigation).
- Next's bundled docs moved from `docs/01-app/...` to `docs/app/...`.
- Removed unused `header.email` translation; Carousel `pageshow` listener is
  now removed on unmount.

## 2026-12-04 — Preview fixes

- Carousel images: pre-resized WebP (7–12 KB, `npm run images`,
  `scripts/optimize-images.mjs`), `<Image unoptimized />`; PNGs removed;
  `sharp` added as dev dependency (same version as Next's). ADR 0004.
- New test `lib/projects.test.ts`: each project image is an existing WebP.
- Docs: README "Adding a project", CLAUDE.md notes, DEBUG entries for the
  Preview env vars and the 402.
- Loader: capped at 6 s when the page is slow to load (`waitForLoaderExit`,
  3 tests); normal loads unchanged. Contact: the "missing env" error now
  names the missing variables.

## 2026-12-04 — Playwright e2e tests (branch `test/playwright-e2e`)

- Added `@playwright/test` (Chromium), `playwright.config.ts` (tests the
  production build on port 3100), script `npm run test:e2e`.
- `e2e/site.spec.ts`: 10 tests — loader first/repeat visit, menu link scroll,
  EN/HE toggle, carousel images load, contact validation / success (React #300
  regression) / failure / Hebrew RTL, 404. EmailJS mocked, Negishot blocked,
  any uncaught page error fails the test.
- Vitest now ignores `e2e/`; Playwright output in `.gitignore` and ESLint ignores.
- Docs: README "Testing" section, CLAUDE.md.
- Found (not fixed yet): header LinkedIn and email icon links have no
  accessible name.

## 2026-12-04 — Accessible names for icon links (branch `fix/icon-link-labels`)

- Header LinkedIn + email icons get translated `aria-label`s; Hero scroll
  arrow label translated (`Header.tsx`, `Hero.tsx`, `translations.ts`).
- New `e2e/accessibility.spec.ts` (3 tests): every visible link/button has a
  name on desktop and phone (menu open); labels switch to Hebrew. 13 e2e tests total.
