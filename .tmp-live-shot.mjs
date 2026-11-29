import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome", headless: true });
for (const width of [390, 430]) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: 2 });
  await page.goto("https://gabrielnathanael.site", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(1500);
  const m = await page.evaluate(() => {
    const h2 = document.querySelector("#close h2");
    const p = document.querySelector("#close p");
    const card = document.querySelector("#close .glass");
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), right: Math.round(b.right), w: Math.round(b.width), h: Math.round(b.height) }; };
    return {
      url: location.href,
      vw: innerWidth,
      docW: document.documentElement.scrollWidth,
      card: r(card), h2: r(h2), p: r(p),
      cardPad: card ? getComputedStyle(card).padding : null,
      h2Font: h2 ? getComputedStyle(h2).fontSize : null,
      h2Text: h2?.textContent.trim().slice(0, 80),
    };
  });
  console.log(JSON.stringify(m, null, 2));
  if (width === 390) await page.screenshot({ path: "C:/Users/Gabriel/AppData/Local/Temp/opencode/live-bottom.png" });
  await page.close();
}
await browser.close();
