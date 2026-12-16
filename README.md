# Wedding Card

A Bengali-style wedding invitation web app. Scrolls through a sealed envelope, a hero with marigold toran, the two families' arch portraits, a paan-leaf scratch card hiding the date, a love letter with fanning polaroids, a horizontal five-ceremony timeline, a hand-drawn venue map, and a closing dome. Background music, canvas petals, a cursor petal trail, and confetti throughout.

Cloned from [wedding-card-ak-1.vercel.app](https://wedding-card-ak-1.vercel.app/) — rebuilt in Next.js 14 so one config file drives the whole card.

## Run it

```bash
npm install
npm run dev
# open http://localhost:3000
```

Build and start in production mode:

```bash
npm run build
npm start
```

## Personalize in 5 minutes

Everything the guest sees is in **one file**: [`config/wedding.config.ts`](config/wedding.config.ts).

| What to change | Field |
| --- | --- |
| Names | `coupleNames`, `coupleNamesScript` |
| Wedding date (drives the countdown) | `weddingDateISO` |
| Date card display (day / month / weekday / auspicious hour) | `dateDisplay` |
| Families (names, parents, portraits) | `groom`, `bride` |
| Letter body (each string becomes a word-by-word animated paragraph) | `letter.paragraphs` |
| Love-letter photos | `letter.photoSelfie`, `letter.photoSindoor` |
| Five ceremony cards | `schedule[]` |
| Venue name, address, phone, maps destination | `venue` |
| Closing photo and quote | `closing` |
| Background music | `music.enabled`, `music.src`, `music.volume` |
| RSVP link (shows a button next to the map CTAs) | `rsvp.enabled`, `rsvp.submitUrl` |
| Palette overrides (override any token) | `theme` |
| Pointer trail, petal counts | `motion` |

### Swap photos

Drop your own `.webp`/`.jpg` into `public/assets/` and point the config paths at them. The portraits sit in a green-shutter arch window with a mix-blend-mode of `multiply`, so photos with light backgrounds integrate best.

### Change the language

Every visible string is in `config.labels`. Replace the Bengali strings with English (or any other language) and set `locale: "en"`. The display fonts (Galada, Atma, Baloo Da 2, Hind Siliguri, Noto Serif Bengali, Anek Bangla, Tiro Bangla) are tuned for Bengali — swap them in `app/layout.tsx` and `app/_wedding.css` for Latin equivalents if you want a non-Bengali card.

The countdown numerals are converted to Bengali digits (`০–৯`) automatically. For English digits, open `lib/motion.ts` and remove the `bn()` wrapping inside `tick()`.

### Theme a different colour

```ts
theme: { sindoor: "#a00f1a", gold: "#c99a4a" }
```

Only the tokens you override change; the rest fall back to the maroon-sindoor-turmeric default. See the full list in `DESIGN.md`.

## Deploy to Vercel (one click)

1. Push this folder to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Framework preset: **Next.js** (auto-detected). No env vars needed.
4. Click **Deploy**.

That's it. Your invitation lives at `yourname.vercel.app` in under a minute.

## What's inside

```
wedding-card/
├── app/
│   ├── layout.tsx       # <head>, Google Fonts preconnect, metadata
│   ├── page.tsx         # one file, every section, every string from config
│   ├── globals.css      # Tailwind layers + the original wedding CSS
│   └── _wedding.css     # hand-authored invitation CSS, preserved
├── components/
│   └── MotionProvider.tsx   # client hook that starts the GSAP engine
├── config/
│   └── wedding.config.ts    # THE file you edit
├── lib/
│   └── motion.ts            # ported GSAP + ScrollTrigger animation engine
├── public/assets/           # 19 .webp images + music.m4a
├── tailwind.config.ts
├── next.config.mjs
├── tsconfig.json
└── package.json
```

The animation engine (`lib/motion.ts`) is a TypeScript port of the original site's hand-written GSAP code, line-for-line preserved so the timing, easing and feel match the reference. The only runtime inputs it reads are `weddingDateISO` and `pointerTrailEnabled`.

## Honoring `prefers-reduced-motion`

The site **doesn't disable** motion for reduced-motion users — it softens it. Amplitudes halve (`K = 0.45`) and durations scale up 1.4×. Everything still animates, just gentler. See `lib/motion.ts:RM`.

## License

Original design + CSS + motion logic © the author of [wedding-card-ak-1.vercel.app](https://wedding-card-ak-1.vercel.app/). This clone is for personal wedding use. If you're using it publicly, consider replacing the illustrated assets with your own.
