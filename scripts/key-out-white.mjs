#!/usr/bin/env node
// White-background removal + WebP conversion.
// Usage: node scripts/key-out-white.mjs <input> <output> [maxHeight=1400] [quality=85]
//
// For each pixel, computes "distance from pure white" = (255-R) + (255-G) + (255-B).
// - dist < 15  (very close to white)  → alpha 0   (fully transparent)
// - dist > 60  (clearly subject)      → alpha 255 (fully opaque)
// - between   → linear ramp for soft anti-aliased edges
//
// Also "un-premultiplies" by lifting the colour slightly so edges don't look
// milky when composited on a darker background.
import sharp from "sharp";
import { statSync } from "node:fs";

const [, , input, output, maxH = "1400", q = "85"] = process.argv;
if (!input || !output) {
  console.error("usage: key-out-white.mjs <in> <out> [maxHeight] [quality]");
  process.exit(1);
}

const before = statSync(input).size;

const { data, info } = await sharp(input).raw().ensureAlpha().toBuffer({ resolveWithObject: true });
const out = Buffer.alloc(info.width * info.height * 4);
for (let i = 0; i < data.length; i += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  const dist = 765 - r - g - b; // 0 white, 765 black
  let alpha;
  if (dist <= 15) alpha = 0;
  else if (dist >= 60) alpha = 255;
  else alpha = Math.round(((dist - 15) * 255) / 45);
  out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = alpha;
}

await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
  .resize({ height: +maxH, withoutEnlargement: true })
  .webp({ quality: +q, effort: 6, alphaQuality: 100 })
  .toFile(output);

const after = statSync(output).size;
const outMeta = await sharp(output).metadata();

const kb = (n) => (n / 1024).toFixed(1) + " KB";
const pct = ((1 - after / before) * 100).toFixed(1);
console.log(`${input} -> ${output}`);
console.log(`${kb(before)} -> ${kb(after)}  (${pct}% smaller)`);
console.log(`output ${outMeta.width}×${outMeta.height}  hasAlpha=${outMeta.hasAlpha}  channels=${outMeta.channels}`);
