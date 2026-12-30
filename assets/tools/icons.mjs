// icons.mjs — draws the icon of the app and saves it in web/icons, with the browser of the tests.
//   cd assets && node tools/icons.mjs
// A shamsa (sunburst) like the one of the Shahnameh app, with twelve petals in the colours of the four seasons: the year.
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const SEASONS = ["#2f7d4f", "#e08a1e", "#b3322f", "#8fb4e6"]; // spring, summer, autumn, winter
const around = (n, draw, offset = 0) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * (i + offset)})">${draw(i)}</g>`).join("");
const shamsa = `
${around(24, (i) => `<path d="M0-196V-${i % 2 ? 216 : 228}" stroke="#d9a93a" stroke-width="4"/><circle cy="-${i % 2 ? 218 : 231}" r="${i % 2 ? 4 : 6}" fill="#d9a93a"/>`)}
${around(12, (i) => `<path d="M0-70C44-100 52-150 0-198C-52-150-44-100 0-70Z" fill="${SEASONS[Math.floor(i / 3)]}" stroke="#d9a93a" stroke-width="7" stroke-linejoin="round"/><circle cy="-140" r="11" fill="#fff7e2"/>`, 0.5)}
<circle r="84" fill="#d9a93a"/><circle r="74" fill="#101f52"/>
${around(12, () => `<path d="M0-68L9-46H-9Z" fill="#e9bf52"/>`)}
<circle r="46" fill="#e9bf52"/><circle r="34" fill="#fff7e2"/>${around(8, () => `<path d="M0 0C11-9 11-22 0-31C-11-22-11-9 0 0Z" fill="#7c1f2c"/>`)}<circle r="7" fill="#e9bf52"/>`;
const frame = `<rect x="-242" y="-242" width="484" height="484" fill="none" stroke="#d9a93a" stroke-width="5"/><rect x="-231" y="-231" width="462" height="462" fill="none" stroke="#d9a93a" stroke-width="2"/>`;
/** `scale`: how much of the picture the shamsa fills; phones cut the edges off the maskable one. */
const icon = (scale, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-256 -256 512 512"><rect x="-256" y="-256" width="512" height="512" fill="#1a3277"/>${extra}<g transform="scale(${scale})">${shamsa}</g></svg>`;

const browser = await chromium.launch();
await Promise.all([["icon-512", 512, icon(0.92, frame)], ["icon-192", 192, icon(0.92, frame)], ["maskable-512", 512, icon(0.8)], ["mark-96", 96, icon(1.05)]].map(async ([name, size, svg]) => {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw}</style>${svg}`);
  await writeFile(new URL(`../../web/icons/${name}.png`, import.meta.url), await page.screenshot());
}));
await browser.close();
