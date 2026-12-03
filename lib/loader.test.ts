import { afterEach, describe, expect, test, vi } from "vitest";
import {
  LOADER_PLAYED_KEY,
  hasLoaderPlayed,
  markLoaderPlayed,
  waitForLoaderExit,
} from "@/lib/loader";

afterEach(() => {
  sessionStorage.clear();
  vi.restoreAllMocks();
});

describe("loader played flag", () => {
  test("first visit: not played", () => {
    expect(hasLoaderPlayed()).toBe(false);
  });

  test("after marking: played", () => {
    markLoaderPlayed();
    expect(hasLoaderPlayed()).toBe(true);
    expect(sessionStorage.getItem(LOADER_PLAYED_KEY)).toBe("true");
  });

  /* blocked storage must skip the intro, not crash the page */
  test("storage that throws counts as played", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(hasLoaderPlayed()).toBe(true);
  });

  test("storage that throws on save does not crash", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => markLoaderPlayed()).not.toThrow();
  });
});

describe("waitForLoaderExit", () => {
  /* resolves pageLoaded after `ms`, or never if ms is null */
  function pageLoadedAfter(ms: number | null): Promise<void> {
    return new Promise((resolve) => {
      if (ms !== null) setTimeout(resolve, ms);
    });
  }

  /* how many ms until waitForLoaderExit resolves (fake clock) */
  async function exitTime(pageLoadMs: number | null): Promise<number> {
    vi.useFakeTimers();
    let doneAt = -1;
    waitForLoaderExit(pageLoadedAfter(pageLoadMs), {
      minMs: 3000,
      maxMs: 6000,
    }).then(() => {
      doneAt = Date.now();
    });
    const start = Date.now();
    /* step the clock 100ms at a time until it resolves (cap 10s) */
    while (doneAt < 0 && Date.now() - start <= 10_000) {
      await vi.advanceTimersByTimeAsync(100);
    }
    vi.useRealTimers();
    return doneAt - start;
  }

  test("fast page: still shows the loader for the minimum time", async () => {
    expect(await exitTime(1000)).toBe(3000);
  });

  test("page loads after the minimum: exits when the page is loaded", async () => {
    expect(await exitTime(4000)).toBe(4000);
  });

  /* a stuck outside script must not freeze the intro */
  test("page never finishes loading: exits at the maximum", async () => {
    expect(await exitTime(null)).toBe(6000);
  });
});
