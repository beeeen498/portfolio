@AGENTS.md

## Project notes

- Package manager: **npm** only (see docs/decisions/0001-use-npm-only.md).
- Env vars: names in `.env.example` (EmailJS public key, service ID, template ID); values in `.env.local` and on Vercel. `NEXT_PUBLIC_*` values are baked in at build time — redeploy after changing them.
- Shared constants: `lib/site.ts` (URL, title, description), `lib/loader.ts` (loader storage key + `html.loading` class, used by the pre-paint script in `app/layout.tsx` and by `Loader.tsx`).
- Text lives in `translations/translations.ts` (en + he) — no hardcoded UI strings.
- RTL: set `dir` per section, not on `<html>` (docs/decisions/0003-rtl-per-section.md).
- Docs: `docs/DEVLOG.md`, `docs/DEBUG.md`, `docs/decisions/`.
- Checks before a PR: `npm run lint`, `npx tsc --noEmit`, `npm run build`. No test runner yet.
