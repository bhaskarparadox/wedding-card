import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", msg => console.log("[browser " + msg.type() + "]", msg.text()));
page.on("pageerror", err => console.log("[PAGE ERROR]", err.message, "\n", err.stack?.split("\n").slice(0,3).join("\n")));
page.on("requestfailed", req => console.log("[404]", req.url(), req.failure()?.errorText));
page.on("response", r => { if (r.status() === 404) console.log("[404]", r.url()); });
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await new Promise(r => setTimeout(r, 1500));
console.log("--- waitForSelector envelope ---");
await page.waitForSelector("#envelope");
console.log("--- about to click openEnv ---");
const info = await page.evaluate(() => {
  const btn = document.getElementById("openEnv");
  const env = document.getElementById("envelope");
  return { btnPresent: !!btn, envPresent: !!env, cursor: env?.style.cursor };
});
console.log("DOM check:", info);
await browser.close();
