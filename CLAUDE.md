@AGENTS.md

## Project notes

- Package manager: **npm** only (see docs/decisions/0001-use-npm-only.md).
- Env vars: names in `.env.example` (EmailJS public key, service ID, template ID); values in `.env.local` and on Vercel. `NEXT_PUBLIC_*` values are baked in at build time — redeploy after changing them.
- Shared constants: `lib/site.ts` (URL, title, description), `lib/loader.ts` (loader storage key + `html.loading` class, used by the pre-paint script in `app/layout.tsx` and by `Loader.tsx`).
- Text lives in `translations/translations.ts` (en + he) — no hardcoded UI strings.
- Icon-only links/buttons need a translated `aria-label` (checked by `e2e/accessibility.spec.ts`).
- RTL: set `dir` per section, not on `<html>` (docs/decisions/0003-rtl-per-section.md).
- Adding a project to the carousel: follow `docs/ADDING-A-PROJECT.md` (steps + troubleshooting table). Keep it updated when the process changes.
- Project images: small WebP made with `npm run images`, served with `<Image unoptimized />` — no Vercel image optimization (docs/decisions/0004-pre-resized-images.md).
- Env vars on Vercel must be enabled for **Preview** too, not only Production.
- Docs: `docs/DEVLOG.md`, `docs/DEBUG.md`, `docs/decisions/`.
- Checks before a PR: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run build`.
- E2E: Playwright in `e2e/`, runs against a production build (`playwright.config.ts`). Mock EmailJS with `page.route` — never send real emails. When adding a user-facing feature, add or extend an e2e test.
- Tests: Vitest unit tests next to the code (`*.test.ts`). Keep logic that needs testing in plain modules under `lib/` (e.g. `lib/contact.ts`), not inside components.
- Effects that must run once but call changing functions use `useEffectEvent` (see `Carousel.tsx`) instead of ignoring `exhaustive-deps`.
