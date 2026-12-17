#!/usr/bin/env node
// Builds public/favicon.ico (+ 180x180 apple-touch-icon.png) from a tiny
// paan-leaf SVG. Browser tab shows the leaf outline on the invitation tab.
import sharp from "sharp";
import { resolve } from "node:path";

const leafSvg = `
<svg width="256" height="256" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="100" rx="20" fill="#4e0912"/>
  <!-- stem -->
  <path d="M50 14 C 52 20, 54 28, 56 32" stroke="#2f7350" stroke-width="3" fill="none" stroke-linecap="round"/>
  <!-- paan leaf, same clipPath path as the scratch card -->
  <path d="M50,16 C38,4 2,6 2,42 C2,68 30,88 50,106 C70,88 98,68 98,42 C98,6 62,4 50,16 Z"
        fill="#2f7350" stroke="#d4a04a" stroke-width="2.5" transform="translate(0,-4) scale(0.78) translate(14,10)"/>
  <!-- centre vein -->
  <path d="M50 28 C 52 50, 51 70, 50 84" stroke="#f3d58f" stroke-width="1.5" fill="none" opacity="0.6"/>
</svg>
`.trim();

await sharp(Buffer.from(leafSvg))
  .resize(180, 180)
  .png()
  .toFile(resolve(process.cwd(), "public/apple-touch-icon.png"));

await sharp(Buffer.from(leafSvg))
  .resize(32, 32)
  .png()
  .toFile(resolve(process.cwd(), "public/favicon.png"));

// 192 and 512 for PWA manifest (nice-to-have)
await sharp(Buffer.from(leafSvg)).resize(192, 192).png().toFile(resolve(process.cwd(), "public/icon-192.png"));
await sharp(Buffer.from(leafSvg)).resize(512, 512).png().toFile(resolve(process.cwd(), "public/icon-512.png"));

console.log("✓ public/favicon.png (32×32), apple-touch-icon.png (180×180), icon-192/512.png written");
