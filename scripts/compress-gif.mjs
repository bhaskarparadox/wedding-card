#!/usr/bin/env node
// Animated GIF → animated WebP conversion, preserving all frames + loop.
// Usage: node scripts/compress-gif.mjs <input.gif> <output.webp> [maxDim=400] [quality=75]
import sharp from "sharp";
import { statSync } from "node:fs";

const [, , input, output, maxDim = "400", quality = "75"] = process.argv;
if (!input || !output) {
  console.error("usage: compress-gif.mjs <in.gif> <out.webp> [maxDim] [quality]");
  process.exit(1);
}

const before = statSync(input).size;
const meta = await sharp(input, { animated: true }).metadata();

await sharp(input, { animated: true })
  .resize({ width: +maxDim, height: +maxDim, fit: "inside", withoutEnlargement: true })
  .webp({ quality: +quality, effort: 6, loop: 0 })
  .toFile(output);

const after = statSync(output).size;
const outMeta = await sharp(output, { animated: true }).metadata();

const kb = (n) => (n / 1024).toFixed(1) + " KB";
const pct = ((1 - after / before) * 100).toFixed(1);
console.log(`${input} -> ${output}`);
console.log(`  ${kb(before)} -> ${kb(after)}  (${pct}% smaller)`);
console.log(`  ${outMeta.width}×${outMeta.pageHeight}  frames=${outMeta.pages}  loop=infinite`);
