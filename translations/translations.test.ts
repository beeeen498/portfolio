import { expect, test } from "vitest";
import translations from "@/translations/translations";

/* list every key path, e.g. "contact.errors.email" */
function keyPaths(obj: object, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === "object" && value !== null
      ? keyPaths(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

/* catches a string added in one language but forgotten in the other */
test("English and Hebrew have the same keys", () => {
  expect(keyPaths(translations.he).sort()).toEqual(keyPaths(translations.en).sort());
});

test("no translation is empty", () => {
  for (const lang of ["en", "he"] as const) {
    for (const path of keyPaths(translations[lang])) {
      const value = path
        .split(".")
        .reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], translations[lang]);
      expect(value, `${lang}.${path}`).not.toBe("");
    }
  }
});
