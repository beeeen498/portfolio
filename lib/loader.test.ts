import { afterEach, describe, expect, test, vi } from "vitest";
import { LOADER_PLAYED_KEY, hasLoaderPlayed, markLoaderPlayed } from "@/lib/loader";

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
