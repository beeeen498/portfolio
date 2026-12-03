/* ========================
   LOADER — shared between the pre-paint script (app/layout.tsx)
   and the Loader component, so both always use the same names
======================== */

/* sessionStorage key: set once the intro loader has played */
export const LOADER_PLAYED_KEY = "loaderPlayed";

/* class on <html> while the loader runs: shows #pre-loader + locks scroll */
export const LOADING_CLASS = "loading";

/* storage can throw (e.g. blocked cookies). we then treat the loader as
   already played — the page just shows without the intro, same as the
   pre-paint script does */
export function hasLoaderPlayed(): boolean {
  try {
    return sessionStorage.getItem(LOADER_PLAYED_KEY) !== null;
  } catch {
    return true;
  }
}

export function markLoaderPlayed(): void {
  try {
    sessionStorage.setItem(LOADER_PLAYED_KEY, "true");
  } catch {
    /* can't remember it — the intro plays again next visit, which is harmless */
  }
}

/* ========================
   WHEN TO HIDE THE LOADER
   — never before minMs (so the intro is readable)
   — normally as soon as the page has loaded
   — but never after maxMs: a slow outside script (accessibility widget,
     Vercel's preview toolbar) must not freeze the intro
======================== */
export function waitForLoaderExit(
  pageLoaded: Promise<unknown>,
  { minMs, maxMs }: { minMs: number; maxMs: number },
): Promise<void> {
  const wait = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

  return Promise.all([
    wait(minMs),
    Promise.race([pageLoaded, wait(maxMs)]),
  ]).then(() => undefined);
}
