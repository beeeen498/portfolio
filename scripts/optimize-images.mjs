/* ========================
   OPTIMIZE PROJECT IMAGES — run: npm run images
   turns every PNG/JPG in public/projects into a small WebP next to it.
   why: the carousel serves these files as-is (no Vercel image
   optimization — see docs/decisions/0004-pre-resized-images.md).
   afterwards: point lib/projects.ts at the .webp and delete the original.
======================== */
import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const DIR = path.join(import.meta.dirname, "..", "public", "projects");
/* cards are max 240px wide → 2x for sharp (retina) screens */
const WIDTH = 480;

const files = (await readdir(DIR)).filter((f) => /\.(png|jpe?g)$/i.test(f));

if (files.length === 0) {
  console.log("No PNG/JPG files in public/projects — nothing to do.");
}

for (const file of files) {
  const input = path.join(DIR, file);
  const output = path.join(DIR, file.replace(/\.(png|jpe?g)$/i, ".webp"));
  const info = await sharp(input)
    .resize({ width: WIDTH, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(output);
  console.log(`${file} → ${path.basename(output)} (${Math.round(info.size / 1024)} KB)`);
}
