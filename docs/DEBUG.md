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
