#!/usr/bin/env node
// Builds public/og.png (1200×630) — used as the social-share preview
// when the invitation URL is pasted into WhatsApp/Facebook/Instagram/etc.
// Layout: maroon paper background, title artwork top-centre, couple names
// in Bengali script, wedding date band at the bottom.
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const W = 1200, H = 630;

// Load config (via a tiny eval since we're ESM and config is TS) — read raw
// values from the compiled config file path. Simpler: hard-code the strings
// here. The config is the source of truth; if names change, rebuild this.
const COUPLE  = "সাধন ও প্রিয়াঙ্কা";
const DATE    = "২৯ জানুয়ারি ২০২৭ · শুক্রবার · সন্ধ্যা ৭:৩০";
const VENUE   = "পাত্রের বাড়ি · শুকদেবপুর";
const MANTRA  = "॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥";

// Maroon radial-gradient background (matches the envelope backdrop)
const bg = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g" cx="50%" cy="44%">
      <stop offset="0%"  stop-color="#921626"/>
      <stop offset="55%" stop-color="#4e0912"/>
      <stop offset="100%" stop-color="#26030a"/>
    </radialGradient>
    <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="10" cy="10" r="1" fill="#f3d58f" opacity="0.18"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  <!-- ornamental corner frame -->
  <rect x="24" y="24" width="${W-48}" height="${H-48}" fill="none"
        stroke="#d4a04a" stroke-width="2" opacity="0.65"/>
  <rect x="34" y="34" width="${W-68}" height="${H-68}" fill="none"
        stroke="#d4a04a" stroke-width="1" opacity="0.45"
        stroke-dasharray="3 6"/>
</svg>
`);

// Text overlay: mantra, couple names, date, venue — all centred stack
const textSvg = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <style>
    .mantra { font: 500 24px 'Tiro Bangla','Noto Serif Bengali',serif; fill: #c1121f; letter-spacing: 1.5px; }
    .couple { font: 700 96px 'Galada','Tiro Bangla',serif;             fill: #f3d58f; }
    .date   { font: 600 28px 'Hind Siliguri',sans-serif;                fill: #fbf4e6; letter-spacing: 1px; }
    .venue  { font: 500 24px 'Hind Siliguri',sans-serif;                fill: #d4a04a; }
    .pill   { fill: #c1121f; }
  </style>
  <text x="50%" y="140" text-anchor="middle" class="mantra">${MANTRA}</text>
  <text x="50%" y="300" text-anchor="middle" class="couple">${COUPLE}</text>
  <rect x="${W/2 - 400}" y="380" width="800" height="54" rx="27" class="pill"/>
  <text x="50%" y="416" text-anchor="middle" class="date">${DATE}</text>
  <text x="50%" y="500" text-anchor="middle" class="venue">${VENUE}</text>
</svg>
`);

await sharp(bg)
  .composite([{ input: textSvg, top: 0, left: 0 }])
  .png({ quality: 92 })
  .toFile(resolve(process.cwd(), "public/og.png"));

const { size } = await sharp("public/og.png").metadata();
console.log("✓ public/og.png written  (1200×630, maroon paper + couple + date)");
