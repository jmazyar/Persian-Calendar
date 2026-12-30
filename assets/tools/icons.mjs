// icons.mjs — draws the icon of the app and saves it in web/icons, with the browser of the tests.
//   cd assets && node tools/icons.mjs
// The year as a flower on the page of a calendar: twelve petals for the months, in the colours of the four seasons.
// It grows out over the page, as the flowers of the paintings grow out over their frames.
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const SEASONS = ["#2f8f55", "#ec8f1d", "#c0302e", "#7fb0ea"]; // spring, summer, autumn, winter
const TURQUOISE = "#0f8a8c", LAPIS = "#1a3277", NIGHT = "#101f52", RED = "#b3262f", GOLD = "#d9a93a", LIGHT_GOLD = "#f0c75a", PAPER = "#f7edd5";

const petals = Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${30 * i + 15})" d="M0-62C48-98 58-152 0-204C-58-152-48-98 0-62Z" fill="${SEASONS[Math.floor(i / 3)]}" stroke="${NIGHT}" stroke-width="10" stroke-linejoin="round"/>`).join("");
const flower = `${petals}<circle r="74" fill="${LIGHT_GOLD}" stroke="${NIGHT}" stroke-width="6"/><circle r="42" fill="#fff7e2"/><circle r="22" fill="${RED}"/>`;

const ring = (x) => `<rect x="${x - 14}" y="-204" width="28" height="74" rx="14" fill="${LIGHT_GOLD}" stroke="#8a5a12" stroke-width="4"/>`;
const sheet = `<rect x="-160" y="-164" width="336" height="364" rx="34" fill="#0a1433" opacity=".55"/>
<rect x="-168" y="-172" width="336" height="364" rx="34" fill="${PAPER}"/>
<path d="M-168-84V-138A34 34 0 0 1-134-172H134A34 34 0 0 1 168-138V-84Z" fill="${LAPIS}"/><path d="M-168-84H168" stroke="${GOLD}" stroke-width="10"/>${ring(-88)}${ring(88)}`;

/** `size`: how much of the picture the page fills; phones cut the edges off the maskable one. */
const icon = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-256 -256 512 512"><rect x="-256" y="-256" width="512" height="512" fill="${TURQUOISE}"/><g transform="scale(${size}) translate(0 4)">${sheet}<g transform="translate(0 54) scale(.84)">${flower}</g></g></svg>`;

const browser = await chromium.launch();
await Promise.all([["icon-512", 512, 1.08], ["icon-192", 192, 1.08], ["maskable-512", 512, 0.84], ["mark-96", 96, 0.92]].map(async ([name, pixels, size]) => {
  const page = await browser.newPage({ viewport: { width: pixels, height: pixels } });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw}</style>${icon(size)}`);
  await writeFile(new URL(`../../web/icons/${name}.png`, import.meta.url), await page.screenshot());
}));
await browser.close();
