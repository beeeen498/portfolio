# 0001 — Use npm only

- **Date**: 2026-12-03
- **Status**: Accepted

## Context
The repo had both `package-lock.json` and `pnpm-lock.yaml` (plus a
`pnpm-workspace.yaml` with unfilled placeholders). Two lockfiles can resolve
different dependency versions, and hosts like Vercel pick the package manager
from the lockfile.

## Decision
Use npm. Keep `package-lock.json` (it matched `package.json`), delete the pnpm files.

## Consequences
- One source of truth for dependency versions.
- Local `node_modules` was installed by pnpm; reinstall once with `npm install`
  (after deleting `node_modules`) to match.
