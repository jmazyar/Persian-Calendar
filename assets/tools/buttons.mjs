// buttons.mjs — draws the two buttons of the README and saves them in assets/buttons, with the browser of the tests.
//   cd assets && node tools/buttons.mjs
// Badges from shields.io set the letters apart, which breaks Persian words. These are pictures in the font of the app.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const out = new URL("../buttons/", import.meta.url);
const font = (await readFile(new URL("../../web/fonts/vazirmatn-400-arabic.woff2", import.meta.url))).toString("base64");
const GLOBE = `<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/>`;
const DOWN = `<path d="M12 3v12M6.5 10L12 15.5L17.5 10M3.5 16.5V20.5H20.5V16.5"/>`;
const BUTTONS = [["open", "باز کردن در مرورگر", "#1a3277", GLOBE], ["install", "نصب برنامه", "#7c1f2c", DOWN]];

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
await Promise.all(BUTTONS.map(async ([name, text, colour, sign]) => {
  const page = await browser.newPage({ viewport: { width: 600, height: 100 }, deviceScaleFactor: 3 }); // shown 52 pixels high
  await page.setContent(`<style>@font-face { font-family: Vazirmatn; font-weight: 400 700; src: url(data:font/woff2;base64,${font}); }
    body { margin: 0; } div { display: inline-flex; align-items: center; gap: 12px; height: 52px; padding: 0 24px; border-radius: 8px; background: ${colour}; color: #fff7e2; font: 700 20px Vazirmatn; white-space: nowrap; }
    svg { width: 24px; fill: none; stroke: #e9bf52; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }</style>
    <div dir="rtl"><svg viewBox="0 0 24 24">${sign}</svg>${text}</div>`);
  await page.evaluate(() => document.fonts.ready);
  await writeFile(new URL(`${name}.png`, out), await page.locator("div").screenshot({ omitBackground: true }));
}));
await browser.close();
