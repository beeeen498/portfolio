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
- Not done on purpose: `dir="rtl"` on `<html>` (would mirror LTR-only parts
  like the carousel; sections already set `dir`). Two `exhaustive-deps`
  warnings left in Hero/Carousel (fixing needs a refactor of the intro
  animations).
