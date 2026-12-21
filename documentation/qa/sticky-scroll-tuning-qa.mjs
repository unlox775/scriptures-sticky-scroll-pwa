import { chromium } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;
const BASE = process.env.QA_BASE_URL ?? "http://127.0.0.1:4173/scriptures-sticky-scroll-pwa/";
const URL = `${BASE}#/r/book-of-mormon/1-ne/1/1`;

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const page = await ctx.newPage();
page.on("pageerror", (e) => console.error("PAGEERROR", e.message));
const cdp = await ctx.newCDPSession(page);

async function touchDrag(x, y0, y1, steps = 14) {
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y0 }] });
  for (let i = 1; i <= steps; i++) {
    const y = y0 + ((y1 - y0) * i) / steps;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}

await page.goto(URL);
await page.waitForSelector(".scripture-block", { timeout: 30_000 });
await page.waitForTimeout(1200);

// Enable sticky-follow on first ribbon
const ribbon = page.locator(".bookmark-ribbon").first();
await ribbon.click();
await page.waitForTimeout(400);
const stickyActive = await page.locator(".bookmark-ribbon-active").count();
console.log("sticky ribbons active:", stickyActive);

await page.locator("#autoScrollStop").click({ timeout: 2000 }).catch(() => {});

// Gentle manual scroll (well below 2700 px/s threshold)
const scroller = page.locator("#readerScroller");
const box = await scroller.boundingBox();
const cx = box.x + box.width / 2;
await touchDrag(cx, box.y + box.height * 0.65, box.y + box.height * 0.42, 20);
await page.waitForTimeout(800);
const stillSticky = await page.locator(".bookmark-ribbon-active").count();
if (stillSticky < 1) throw new Error("sticky glow lost after gentle manual scroll");
await page.screenshot({ path: `${OUT}/sticky-follow-gentle-scroll-iphone.png`, fullPage: false });
console.log("OK sticky-follow gentle scroll screenshot");

// Auto-scroll speed panel: min and max labels
await page.evaluate(() => {
  document.querySelector("#readerScroller")?.scrollTo({ top: 0, behavior: "instant" });
});
await page.locator("#autoScrollStart").click();
await page.waitForSelector(".auto-scroll-strip");
await page.waitForTimeout(200);
const strip = page.locator(".auto-scroll-strip");
const stripBox = await strip.boundingBox();
const sx = stripBox.x + stripBox.width / 2;

// Thumb at top = minimum speed (8 px/s)
await touchDrag(sx, stripBox.y + stripBox.height * 0.5, stripBox.y + 6, 10);
await page.waitForTimeout(300);
const minLabel = await page.locator("[data-auto-speed]").textContent();
if (minLabel !== "8 px/s") throw new Error(`expected min label 8 px/s, got ${minLabel}`);
await page.screenshot({ path: `${OUT}/auto-scroll-speed-min-8-iphone.png`, fullPage: false });
console.log("OK min speed screenshot:", minLabel);

// Thumb at bottom = maximum speed (120 px/s)
await touchDrag(sx, stripBox.y + 10, stripBox.y + stripBox.height - 6, 12);
await page.waitForTimeout(300);
const maxLabel = await page.locator("[data-auto-speed]").textContent();
if (maxLabel !== "120 px/s") throw new Error(`expected max label 120 px/s, got ${maxLabel}`);
await page.screenshot({ path: `${OUT}/auto-scroll-speed-max-120-iphone.png`, fullPage: false });
console.log("OK max speed screenshot:", maxLabel);

await browser.close();
console.log("QA done");