import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome", headless: true });
for (const width of [320, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: 2 });
  await page.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  await page.evaluate(() => { document.querySelector("#close h2").style.textWrap = "pretty"; });
  await page.locator("#close .glass").screenshot({ path: `C:/Users/Gabriel/AppData/Local/Temp/opencode/close-pretty-${width}.png` });
  await page.close();
}
await browser.close();
