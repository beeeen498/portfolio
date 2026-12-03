# 0004 — Pre-resize project images instead of Vercel Image Optimization

- **Date**: 2026-12-04
- **Status**: Accepted

## Context
The carousel used `next/image` with Vercel's on-demand image optimization.
On the Vercel preview every image returned **402 Payment Required**: the free
plan's image optimization quota was used up. The same would have happened on
benkedem.co after merging. There are only 5 small, rarely changing images.

## Decision
Resize the images once, ourselves: `npm run images`
(`scripts/optimize-images.mjs`, using `sharp`) makes 480px-wide WebP files
(7–12 KB each). The carousel serves them with `<Image unoptimized />`.

## Consequences
- No dependency on Vercel's image quota or plan; nothing to pay.
- Files are still small (were up to 2.4 MB PNG).
- No automatic AVIF / per-device sizes — not needed for 240px cards.
- New project: add PNG → `npm run images` → use the `.webp` in
  `lib/projects.ts` → delete the PNG. A test checks every image exists.
