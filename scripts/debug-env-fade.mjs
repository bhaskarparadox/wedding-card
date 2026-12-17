import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.waitForSelector("#envelope");
await new Promise(r => setTimeout(r, 1500));

const readState = () => page.evaluate(() => {
  const el = document.querySelector(".env-to");
  if (!el) return { exists: false };
  const cs = getComputedStyle(el);
  return { exists: true, opacity: cs.opacity, transform: cs.transform };
});

console.log("before click:", await readState());
const start = Date.now();
await page.evaluate(() => document.getElementById("openEnv").click());
for (const absMs of [50, 150, 300, 450, 600, 900, 1500, 2500]) {
  const dt = absMs - (Date.now() - start);
  if (dt > 0) await new Promise(r => setTimeout(r, dt));
  const s = await readState();
  console.log("t="+absMs+"ms", s);
}
await browser.close();
