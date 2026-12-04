# Ben Kedem — Portfolio

Personal front-end portfolio, live at [benkedem.co](https://benkedem.co).
One-page site (Hero, About, Projects carousel, Contact) in English and Hebrew,
with GSAP animations and a contact form powered by EmailJS.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- SCSS modules (`styles/_variables.scss` for colors and fonts)
- GSAP for animation
- EmailJS for the contact form
- Vitest for unit tests (`*.test.ts` next to the code)
- Playwright for end-to-end tests (`e2e/`)

## Getting started

Uses **npm** (only `package-lock.json` is kept) and Node 22.

```bash
npm install
cp .env.example .env.local   # then fill in the EmailJS values
npm run dev                  # http://localhost:3000
```

| Script          | What it does              |
| --------------- | ------------------------- |
| `npm run dev`   | Start the dev server      |
| `npm run build` | Production build          |
| `npm run start` | Serve the production build |
| `npm run lint`  | ESLint                    |
| `npm run typecheck` | TypeScript check      |
| `npm test`      | Unit tests (Vitest), run once |
| `npm run test:watch` | Unit tests, re-run on save |
| `npm run test:e2e` | Browser tests (Playwright) on a production build |
| `npm run images` | Make small WebP files from PNG/JPG in `public/projects/` |

## Testing

Two kinds of tests:

| | Unit tests (Vitest) | End-to-end tests (Playwright) |
|---|---|---|
| Run | `npm test` | `npm run test:e2e` |
| What | Logic in plain modules: form validation, loader timing, translations, project images | A real browser (Chromium) clicks through the built site |
| Where | `*.test.ts` next to the code | `e2e/*.spec.ts` |
| Speed | ~2 s | ~30 s (builds the site first) |

The e2e tests cover: intro loader (first and repeat visit), menu links,
EN/HE switch, carousel images, contact form (validation, success, failure,
Hebrew RTL) and the 404 page. EmailJS is **mocked** (no real emails sent) and
the accessibility widget is blocked. Any uncaught error in the page fails the
test, which catches crashes like the React #300 bug.

First time only: `npx playwright install chromium` (downloads the browser).
A failed test keeps a trace: `npx playwright show-trace test-results/<test>/trace.zip`.

**Before every PR:** `npm run lint`, `npm run typecheck`, `npm test`,
`npm run test:e2e`, `npm run build`.

## Project structure

```
app/            layout (metadata, fonts, pre-paint script), page, 404,
                sitemap.ts, robots.ts, opengraph-image.jpg
components/
  homepage/     Hero, About, Projects (+ Carousel), Contact
  shared/       Header, Footer, Loader
context/        LanguageContext (en/he), LoaderContext (intro loader state)
lib/            projects.ts (project data), site.ts (site URL)
translations/   EN/HE strings
public/projects project screenshots
e2e/            Playwright browser tests
scripts/        optimize-images.mjs (npm run images)
docs/           DEVLOG, DEBUG, decisions (ADRs)
```

## Adding a project

1. Put a screenshot (PNG/JPG) in `public/projects/`.
2. Run `npm run images` — it creates a small `.webp` next to it.
3. Add an entry to `lib/projects.ts` with `image: "/projects/<name>.webp"`.
4. Delete the original PNG/JPG.
5. Run `npm test` — it checks every project image exists.

Set `wip: true` to show the "In Progress" label and disable the link.
Images are served as-is, without Vercel image optimization (ADR 0004).

Full guide with common errors and fixes: [docs/ADDING-A-PROJECT.md](docs/ADDING-A-PROJECT.md).
