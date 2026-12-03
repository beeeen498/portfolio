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
