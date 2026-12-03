# 0003 — Set RTL per section, not on <html>

- **Date**: 2026-12-03
- **Status**: Accepted

## Context
In Hebrew the text must read right-to-left. The review suggested setting
`dir="rtl"` on `<html>`. The site was designed left-to-right, and sections
already set `dir` themselves (Hero, About, Contact form, Header nav,
Projects). `lang` on `<html>` is already updated, which is what screen
readers use for pronunciation.

## Decision
Keep `dir` on each section. Don't flip `<html>`.

## Consequences
- The layout stays as designed (header flex rows, footer, decorations don't mirror).
- New text sections must set `dir={lang === "he" ? "rtl" : "ltr"}` themselves.
- The carousel already forces `direction: ltr` in its SCSS.
