import { existsSync } from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { projects } from "@/lib/projects";

/* carousel images are served as-is (unoptimized) — they must be small
   WebP files made by `npm run images` (ADR 0004) */
test.each(projects.map((p) => [p.name.en, p.image]))(
  "%s image is a WebP file that exists in public/",
  (_name, image) => {
    expect(image).toMatch(/\.webp$/);
    expect(existsSync(path.join(process.cwd(), "public", image))).toBe(true);
  },
);
