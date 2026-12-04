# Debug log

## 2026-12-03 — Contact form failed silently
- **Symptom**: if EmailJS failed, the form just reset; the user thought it was sent or nothing happened.
- **Cause**: `catch { setStatus("default") }` swallowed the error.
- **Fix**: new `"error"` status with a translated message (`role="alert"`), error logged to the console; missing env vars also show it.
- **Lesson**: every `catch` should tell the user something and keep the details.

## 2026-12-03 — Hook after early return in Contact
- **Symptom**: ESLint `react-hooks/rules-of-hooks`; risk of "Rendered fewer hooks than expected" after a successful send.
- **Cause**: a `useEffect` was placed after `if (status === "sent") return ...`.
- **Fix**: removed the effect — errors are stored as true/false and translated at render time.
- **Lesson**: all hooks go at the top, before any `return`.

## 2026-12-03 — Wrong error style on email/message fields
- **Symptom**: email/message fields didn't get the error border when they were invalid.
- **Cause**: copy-paste — all three used `errors.fullName`.
- **Fix**: each field uses its own error flag.
- **Lesson**: when copying JSX blocks, check every field name.

## 2026-12-03 — "In Progress" label always in English
- **Symptom**: in Hebrew, the WIP project card still said "In Progress"; arrow labels for screen readers were English too.
- **Cause**: strings hardcoded in `Carousel.tsx` instead of `translations.ts`.
- **Fix**: `projects.inProgress`, `projects.previous`, `projects.next` in both languages.
- **Lesson**: every visible or spoken string goes in translations.

## 2026-12-03 — Grey flash on repeat visits
- **Symptom**: returning visitors saw a grey screen until JS loaded; with JS off it never went away.
- **Cause**: `#pre-loader` was always rendered and only hidden in `useLayoutEffect` (after hydration).
- **Fix**: hidden by default in CSS; a `<head>` script adds `html.loading` on first visit only.
- **Lesson**: anything that must be right before first paint can't wait for React — see Next docs "Preventing flash before hydration".

## 2026-12-03 — Language saved as "en" on every load
- **Symptom**: none visible, but `localStorage.lang` was briefly overwritten with `"en"` on load, and the browser-detected language was saved as if the user chose it.
- **Cause**: a "save" effect ran with the initial `"en"` before the saved value was read.
- **Fix**: save inside `setLang` (only on a real user choice).
- **Lesson**: persist in the event that changes the value, not in an effect watching it.

## 2026-12-03 — Contact sent untrimmed values (found in code review)
- **Symptom**: an email with spaces around it passed validation but was sent with the spaces.
- **Cause**: validation used `.trim()`, the send call used the raw values.
- **Fix**: send the trimmed values.
- **Lesson**: send exactly what you validated.

## 2026-12-03 — One-off Turbopack build error (not reproduced)
- **Symptom**: `npm run build` failed once with `Error while looking up import map: next/font/google queries have exactly one entry` (x15).
- **Cause**: unknown. Happened right after reinstalling with npm; 3 rebuilds without changes passed. Likely stale `.next` cache.
- **Fix**: none needed. If it returns: delete `.next` and rebuild.
- **Lesson**: re-run once before debugging a build error that touches code you didn't change.

## 2026-12-04 — "!" on the wrong side of the Hebrew success message
- **Symptom**: after sending in Hebrew, "ההודעה נשלחה בהצלחה!" showed the "!" on the right.
- **Cause**: the success message had no `dir`, so it was laid out left-to-right. "!" has no direction of its own and follows the paragraph's.
- **Fix**: `dir={lang === "he" ? "rtl" : "ltr"}` on the success message (ADR 0003: dir per section).
- **Lesson**: any element showing translated text needs `dir`, including states that replace the main UI.

## 2026-12-04 — Vitest install failed with ERESOLVE
- **Symptom**: `npm install -D vitest ...` failed: `ERESOLVE could not resolve ... peerOptional @types/node@"^22.0.0 || >=24.0.0" from vitest@5.1.2`.
- **Cause**: the project still had `@types/node@^20` from create-next-app, but vitest 5 needs 22+. The machine runs Node 22.
- **Fix**: `@types/node` → `^22` (matches the real Node version). Did not use `--force` / `--legacy-peer-deps`, which skip the check.
- **Lesson**: `@types/node` should match the Node version you run; read peer-dependency errors instead of forcing them.

## 2026-12-04 — Preview: contact form "EmailJS env vars are missing"
- **Symptom**: on the Vercel preview, sending failed; console: `Contact form: EmailJS env vars are missing — see .env.example`.
- **Cause**: the env vars were enabled for the Production environment only. Preview builds didn't get them (and `NEXT_PUBLIC_*` values are baked in at build time).
- **Fix**: enable all three `NEXT_PUBLIC_EMAILJS_*` vars for Preview in Vercel, then redeploy.
- **Lesson**: Vercel has separate env values per environment. The explicit "missing env" error made this a 1-minute diagnosis.

## 2026-12-04 — Preview: carousel images 402
- **Symptom**: carousel images didn't load on the preview; Network: `/_next/image?url=%2Fprojects%2Fsmashd.png&w=640&q=75` → **402**.
- **Cause**: 402 = Payment Required — the Vercel free plan's image optimization quota was used up. Would have hit production too after merge.
- **Fix**: pre-resized WebP files (`npm run images`) served with `<Image unoptimized />` (ADR 0004). Test checks each image exists.
- **Lesson**: always test on the real host's preview — this never shows up on localhost.

## 2026-12-04 — Preview: loader stuck ~30 s
- **Symptom**: on the Vercel preview, the "Loading" intro stayed ~30 s.
- **Error**: Network: `feedback.js (failed) net::ERR_TIMED_OUT … 30.09 s` (Vercel's preview toolbar script).
- **Cause**: the loader waited for the window `load` event, which waits for every script — including a stuck third-party one.
- **Fix**: `waitForLoaderExit` in `lib/loader.ts`: min 3 s, exits on page load, but never later than 6 s. Normal loads behave exactly as before. Tests written first (3 cases).
- **Lesson**: never let UI wait on third-party resources without a time limit.

## 2026-12-04 — Live site: page crashes after a contact message is sent (React #300)
- **Symptom**: on `main` (live code) sending works — the email arrives — but the page then shows "This page couldn't load".
- **Error**: `Uncaught Error: Minified React error #300` = "Rendered fewer hooks than expected … accidental early return".
- **Cause**: the `useEffect` after `if (status === "sent") return` in the old `Contact.tsx` — the bug fixed in this branch's first commit.
- **Fix**: already fixed on `chore/review-improvements`; reaches benkedem.co when merged.
- **Lesson**: rules-of-hooks lint errors are real crashes, not style. Also: check the preview URL is the right branch.

## 2026-12-04 — Icon links without a name for screen readers
- **Symptom**: header LinkedIn and email icons were announced as just "link"; the Hero scroll arrow was "Scroll down" in English on the Hebrew page.
- **Error**: Playwright `toHaveAccessibleName(/\S/)` → `Received string: ""` for the LinkedIn link.
- **Cause**: icon-only links had no `aria-label`; the Hero label was hardcoded.
- **Fix**: translated `aria-label`s (`header.linkedin`, `header.contact`, `hero.scrollDown`), icons `aria-hidden`. Test written first; verified it fails on the old Header.
- **Lesson**: every icon-only link/button needs a translated `aria-label`. `e2e/accessibility.spec.ts` now checks all visible links and buttons (desktop + phone).
