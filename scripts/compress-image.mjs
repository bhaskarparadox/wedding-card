#!/usr/bin/env node
// Resize + re-encode an image as real WebP.
// Usage: node scripts/compress-image.mjs <input> <output> [maxHeight=1200] [quality=82]
import sharp from "sharp";
import { statSync } from "node:fs";

const [, , input, output, maxH = "1200", q = "82"] = process.argv;
if (!input || !output) {
  console.error("usage: compress-image.mjs <in> <out> [maxHeight] [quality]");
  process.exit(1);
}

const before = statSync(input).size;
await sharp(input)
  .resize({ height: +maxH, withoutEnlargement: true })
  .webp({ quality: +q, effort: 6 })
  .toFile(output);
const after = statSync(output).size;

const kb = (n) => (n / 1024).toFixed(1) + " KB";
const pct = ((1 - after / before) * 100).toFixed(1);
console.log(`${input} -> ${output}`);
console.log(`${kb(before)} -> ${kb(after)}  (${pct}% smaller)`);
