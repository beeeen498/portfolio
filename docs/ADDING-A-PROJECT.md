# Adding a project to the carousel

## Steps

1. **Branch**: `git checkout -b feat/project-<name>` (never on `main`).
2. **Screenshot**: save a PNG/JPG of the site (about 1440px wide, landscape)
   in `public/projects/`, named in kebab-case, e.g. `my-shop.png`.
3. **Make the small version**: `npm run images` → creates `my-shop.webp`
   (480px wide, ~10 KB) next to it.
4. **Delete the original** `my-shop.png` (it's big and no longer used).
5. **Add the data** in `lib/projects.ts` — copy an existing entry and change:
   - `id` — a new, unique number
   - `order` — its position in the carousel (1 = first)
   - `name` and `summary` — **both** `en` and `he`
   - `stack` — the technologies
   - `image: "/projects/my-shop.webp"`
   - `url` — the live link
   - `wip: true` — only if it's not finished (shows "In Progress", disables the link)
6. **Check**: `npm test`, `npm run lint`, `npm run build`, then look at it in
   `npm run dev` (EN + HE).
7. **Ship**: commit, push, open a PR, check the Vercel preview, merge.

## If something goes wrong

| What you see | Why | Fix |
|---|---|---|
| `npm test` fails: *"… image is a WebP file that exists in public/"* | `image` in `lib/projects.ts` isn't `.webp`, has a typo, or the file is missing | Run `npm run images`, check the file name matches exactly (case matters on Vercel) |
| `npm run images` says *"No PNG/JPG files"* | The screenshot isn't in `public/projects/` or has another format | Move it there / save as PNG or JPG |
| `npm run images` crashes mentioning `sharp` | `sharp` didn't install properly | `rm -rf node_modules && npm install` |
| Image shows locally but not on Vercel | File name case differs (`My-Shop.webp` vs `my-shop.webp`) — macOS ignores case, Vercel doesn't | Rename the file to all lowercase and match `lib/projects.ts` |
| Images return **402** on Vercel (Network tab) | Someone removed `unoptimized` from the carousel `<Image>`, so Vercel's paid image optimization is used again | Put `unoptimized` back — see `docs/decisions/0004-pre-resized-images.md` |
| `npm test` fails: *"English and Hebrew have the same keys"* | A new text was added to `translations.ts` in one language only | Add it to the other language |
| Card shows but "In Progress" missing / link disabled unexpectedly | `wip` value | `wip: true` = unfinished, remove the line when done |

More history of past problems: `docs/DEBUG.md`.
