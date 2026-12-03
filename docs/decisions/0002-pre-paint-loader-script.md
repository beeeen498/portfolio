# 0002 — Decide loader visibility with a pre-paint script

- **Date**: 2026-12-03
- **Status**: Accepted

## Context
The intro loader plays once per session (`sessionStorage.loaderPlayed`).
The server can't read `sessionStorage`, so it always rendered a grey
`#pre-loader` cover that React hid after hydration. Repeat visitors saw a grey
flash; visitors without JS saw only grey.

## Decision
Follow the Next.js guide "Preventing flash before hydration": a tiny inline
script in `<head>` adds `html.loading` on a first visit only. CSS shows
`#pre-loader` (and locks scroll) only under that class. `<html>` gets
`suppressHydrationWarning` because the script changes its classes.

## Consequences
- No flash on repeat visits; no-JS visitors see the page.
- An inline script needs a nonce if a strict Content Security Policy is added later.
