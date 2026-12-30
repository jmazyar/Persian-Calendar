// live.mjs — checks the published site.
//   cd assets && npm run live          (another address: npm run live -- https://example.org/)
// Compares its files with web/, then opens a month and a year.
import { chromium } from "playwright";
import { readdir, readFile } from "node:fs/promises";

const url = process.argv[2] ?? "https://jmazyar.github.io/Persian-Calendar/";
const web = new URL("../../web/", import.meta.url);
const STAMPED = ["sw.js"]; // the Publish workflow writes the commit into it

const files = (await readdir(web, { recursive: true, withFileTypes: true })).filter((f) => f.isFile())
  .map((f) => `${f.parentPath}/${f.name}`.slice(web.pathname.length).replace(/^\/+/, ""));
const wrong = [], left = files.filter((f) => !STAMPED.includes(f));
const total = left.length;
await Promise.all(Array.from({ length: 12 }, async () => {
  for (let f; (f = left.pop());) {
    try {
      const answer = await fetch(new URL(f, url), { signal: AbortSignal.timeout(60000) });
      if (!answer.ok) wrong.push(`${f}: ${answer.status}`);
      else if (!Buffer.from(await answer.arrayBuffer()).equals(await readFile(new URL(f, web)))) wrong.push(`${f}: not the same as here`);
    } catch (error) { wrong.push(`${f}: ${error.message}`); }
  }
}));
console.log(`version ${(await (await fetch(new URL("sw.js", url))).text()).match(/VERSION = "(.*?)"/)?.[1]}: ${total} files compared, ${wrong.length} wrong`);

const browser = await chromium.launch();
await Promise.all([["#/", ".day[data-today]"], ["#/1405", ".season"]].map(async ([hash, sign]) => {
  const page = await browser.newPage();
  page.on("pageerror", (e) => wrong.push(`${hash}: ${e.message}`));
  try {
    await page.goto(url + hash);
    await page.waitForSelector(sign);
    console.log(`${hash} opens: ${await page.title()}`);
  } catch (error) { wrong.push(`${hash}: ${error.message.split("\n")[0]}`); }
}));
await browser.close();
for (const w of wrong) console.log(`  ${w}`);
process.exitCode = wrong.length ? 1 : 0;
