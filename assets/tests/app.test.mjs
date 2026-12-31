// Browser tests of the app. Run with:  cd assets && npm test
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { startServer } from "../serve.mjs";

let server, browser, url, page, errors;
before(async () => {
  server = await startServer(0); // any free port
  url = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });
async function open(hash = "", options = {}) {
  page = await browser.newPage({ viewport: { width: 1280, height: 900 }, ...options });
  page.setDefaultTimeout(10000);
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url + hash);
  await page.waitForSelector("main h1");
}
afterEach(async () => { if (page) { await page.context().close(); assert.deepEqual(errors, []); } });
const text = (selector) => page.locator(selector).first().innerText();
const heading = (pattern) => page.waitForFunction(([source]) => new RegExp(source).test(document.querySelector("main h1")?.textContent), [pattern.source]);

test("opens on today, in Persian", async () => {
  await open();
  assert.equal(await page.getAttribute("html", "lang"), "fa");
  assert.equal(await page.getAttribute("html", "dir"), "rtl");
  await page.waitForSelector('.day[data-today][aria-current="date"]');
  const today = await page.evaluate(() => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "long" }).format());
  assert.ok((await text(".day-info h2")).includes(today), today);
  assert.equal(await page.locator('#top nav [aria-current="page"]').innerText(), "ماه");
});

test("a month shows its festivals, turns the pages and converts dates", async () => {
  await open("#/1405-1-1");
  assert.match(await text(".day-info h2"), /شنبه، ۱ فروردین ۱۴۰۵/);
  assert.equal(await page.locator(".day small").count(), 0, "only Persian dates at first");
  assert.match(await text(".day-info dl"), /۲۱ مارس ۲۰۲۶[^]*۱ شوال ۱۴۴۷/, "the chosen day has them all");
  await page.click('[data-also="gregorian"]');
  await page.waitForSelector(".day small");
  assert.match(await text(".day-info dl"), /۲۱ مارس ۲۰۲۶/);
  assert.doesNotMatch(await text(".month-head"), /شوال/);
  await page.click('[data-also="islamic"]');
  await page.waitForFunction(() => /شوال – ذی‌القعده ۱۴۴۷/.test(document.querySelector(".month-head").innerText));
  await page.reload();
  await page.waitForSelector('[data-also="islamic"][aria-pressed="true"]');
  await page.click('[data-also="islamic"]');
  await page.waitForSelector('[data-also="islamic"][aria-pressed="false"]');
  assert.match(await text(".events"), /نوروز/);
  assert.equal(await page.locator(".grid .day").count(), 31);
  await page.click('.month-head [data-turn="prev"]');
  await heading(/اسفند ۱۴۰۴/);
  assert.equal(await page.locator(".grid .day").count(), 29);
  await page.selectOption('[name="kind"]', "gregorian");
  for (const [name, value] of [["day", "20"], ["month", "۳"], ["year", "2024"]]) await page.fill(`[name="${name}"]`, value);
  await page.click("#convert button");
  assert.match(await text("#converted"), /چهارشنبه، ۱ فروردین ۱۴۰۳/);
  assert.match(await text("#converted"), /چهارشنبه، ۹ رمضان ۱۴۴۵/);
  await page.selectOption('[name="kind"]', "islamic"); // 1 Shawwal 1447, the feast at the end of Ramadan
  for (const [name, value] of [["day", "۱"], ["month", "10"], ["year", "1447"]]) await page.fill(`[name="${name}"]`, value);
  await page.click("#convert button");
  assert.match(await text("#converted"), /شنبه، ۱ فروردین ۱۴۰۵\s+شنبه، ۲۱ مارس ۲۰۲۶/);
  assert.equal(await page.getAttribute("#converted a", "href"), "#/1405-1-1");
  await page.fill('[name="day"]', "31");
  await page.fill('[name="month"]', "2");
  await page.click("#convert button");
  assert.match(await text("#converted"), /چنین تاریخی نیست/);
  await page.click('.buttons a[href="#/"]');
  await page.waitForSelector('.day[data-today][aria-current="date"]');
});

test("on a phone, the chosen day is described right under the days", async () => {
  await open("#/1405-7-16");
  assert.ok(!(await page.isVisible(".chosen")), "beside the days on a wide screen");
  await page.setViewportSize({ width: 390, height: 844 });
  assert.match(await text(".chosen"), /پنجشنبه، ۱۶ مهر ۱۴۰۵\s+۸ اکتبر ۲۰۲۶، ۲۶ ربیع‌الثانی ۱۴۴۸\s+.*مهرگان/s);
  assert.ok((await page.getAttribute(".month-picture", "alt")).length > 20, "the painting is described");
});

test("a whole year is shown in seasons", async () => {
  await open("#/1405-1-1");
  assert.equal(await text(".month .season-name"), "بهار");
  await page.click('.buttons a[href="#/1405"]');
  await page.waitForSelector(".season");
  assert.deepEqual(await page.locator("h2.season-name").allInnerTexts(), ["بهار", "تابستان", "پاییز", "زمستان"]);
  assert.equal(await page.locator(".small-month .month-picture").count(), 12);
  assert.equal(await page.locator(".season-picture").count(), 4);
  assert.equal(await page.locator(".small-month .grid > :not(:empty)").count(), 365);
  await page.click('[data-also="gregorian"]');
  await page.waitForFunction(() => /۲۲ ژوئن ۲۰۲۶/.test(document.querySelector(".season-name.summer").innerText));
  const first = () => page.evaluate(() => [...document.querySelector(".small-month .grid > :not(:empty)").children].map((x) => x.textContent));
  assert.deepEqual(await first(), ["۱", "21"]);
  await page.click('[data-also="islamic"]');
  await page.waitForFunction(() => document.querySelectorAll(".small-month .grid small").length === 730);
  assert.deepEqual(await first(), ["۱", "21", "۱"]);
  assert.match(await page.locator(".small-month > b").first().textContent(), /^فروردین مارس – آوریل ۲۰۲۶ شوال/); // with spaces: otherwise the words join on a phone
  await page.click('.month-head [data-turn="prev"]');
  await heading(/۱۴۰۴/);
  await page.click('.small-month[href="#/1404-12-1"]');
  await heading(/اسفند ۱۴۰۴/);
});

test("the calendar ends at its first and last year, and a wrong address leads back to today", async () => {
  await open("#/1501");
  assert.equal(await page.locator('[data-turn="next"]').count(), 0);
  for (const hash of ["#/1502", "#/1404-12-30", "#/1405-0-1", "#/nothing"]) {
    await page.goto(url + hash);
    await page.waitForSelector('main a[href="#/"]');
    await heading(/چیزی نیست/);
  }
  await page.click('main a[href="#/"]');
  await page.waitForSelector(".day[data-today]");
});

/** Moves a finger over the page, from its middle. */
async function swipe(x, y = 0) {
  const cdp = await page.context().newCDPSession(page);
  const at = (part) => [{ x: 195 + x * part, y: 400 + y * part }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(0) });
  for (const part of [0.5, 1]) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(part) });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}

test("swiping and arrow keys turn the page, as in a Persian book", async () => {
  // The address changes a moment before the page does: wait for the page.
  const at = (hash) => page.waitForFunction((h) => location.hash === h && document.querySelector(`.day[aria-current="date"][href="${h}"], .small-month[href="${h}-1-1"]`), hash);
  await open("#/1405-1-1", { viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });
  await swipe(120); await at("#/1405-2-1");
  await swipe(-120); await at("#/1405-1-1");
  await swipe(120, 70); await at("#/1405-2-1"); // a little slanted, as from a thumb
  await swipe(20);
  assert.equal(await page.evaluate(() => location.hash), "#/1405-2-1");
  await page.keyboard.press("ArrowLeft"); await at("#/1405-3-1");
  await page.keyboard.press("ArrowRight"); await at("#/1405-2-1");
  await page.goto(`${url}#/1405`);
  await page.waitForSelector(".season");
  await swipe(120); await at("#/1406");
});

test("after midnight the open app shows the new day", async () => {
  page = await browser.newPage();
  errors = [];
  await page.clock.install({ time: new Date(2026, 2, 20, 23, 58) });
  await page.goto(url);
  await heading(/اسفند ۱۴۰۴/);
  await page.clock.runFor(5 * 60000);
  await heading(/فروردین ۱۴۰۵/);
});

test("the installed app has its name in the language of the phone, and the page stays Persian", async () => {
  for (const [locale, name] of [["en-GB", "Persian Calendar"], ["de-DE", "Persian Calendar"], ["fa-IR", "گاه‌شمار ایرانی"], ["ru-RU", "Персидский календарь"], ["zh-CN", "波斯历"], ["tg", "Тақвими эронӣ"]]) {
    await open("", { locale });
    const manifest = await page.evaluate(async () => (await fetch(document.querySelector('link[rel="manifest"]').href)).json());
    assert.equal(manifest.name, name, locale);
    assert.equal(await page.getAttribute('meta[name="apple-mobile-web-app-title"]', "content"), name, locale);
    assert.equal(await page.getAttribute("html", "lang"), "fa");
    assert.match(await text(".brand"), /گاه‌شمار ایرانی/);
    await page.context().close();
  }
});

test("the install link opens today with the way to install", async () => {
  await open("#/install");
  await page.waitForSelector("#install-help[open] li");
  assert.equal(await page.evaluate(() => location.hash), "#/");
  await page.evaluate(() => { // a browser that can install says so, sometimes a little later
    const event = new Event("beforeinstallprompt");
    event.prompt = () => { window.asked = true; };
    dispatchEvent(event);
  });
  await page.waitForSelector("#install-help [data-install]");
  assert.equal(await page.locator("#install-help li").count(), 3); // the steps stay
  await page.click("#install-help [data-install]");
  assert.equal(await page.evaluate(() => window.asked), true);
  assert.equal(await page.locator("#install-help[open]").count(), 0);
});

test("after installing, the website stops offering it, until the app is removed", async () => {
  await open();
  const offers = () => page.locator(".offer:visible").count();
  assert.ok((await page.locator(".offer").boundingBox()).height < 80, "only a slim line");
  await page.evaluate(() => dispatchEvent(new Event("appinstalled")));
  assert.equal(await offers(), 0);
  await page.reload();
  await page.waitForSelector("main h1");
  assert.equal(await offers(), 0);
  await page.evaluate(() => dispatchEvent(new Event("beforeinstallprompt"))); // the browser would install it again
  assert.equal(await offers(), 1);
});

test("the installed app does not offer to install itself", async () => {
  await open();
  assert.equal(await page.locator("[data-install]:visible").count(), 1);
  await page.addInitScript(() => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = (query) => (query.includes("standalone") ? { matches: true, addEventListener() {} } : real(query));
  });
  await page.reload();
  await page.waitForSelector("main h1");
  assert.equal(await page.locator("[data-install]:visible, .offer:visible").count(), 0);
});

test("nothing is wider than a phone’s screen, and every picture loads", async () => {
  await open("", { viewport: { width: 320, height: 700 } });
  await page.evaluate(() => localStorage.setItem("persian-calendar.also", '{"gregorian":true,"islamic":true}'));
  await page.reload();
  for (const hash of ["#/", "#/1405", "#/nothing", ...Array.from({ length: 12 }, (_, i) => `#/1405-${i + 1}-1`)]) {
    await page.goto(url + hash);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete));
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(wide <= 0, `${hash}: ${wide}px too wide`);
    assert.deepEqual(await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src)), []);
  }
  for (const width of [390, 480, 600, 820, 901, 1100]) { // the paintings run out over the calendar
    await page.setViewportSize({ width, height: 800 });
    for (const hash of ["#/1405-12-1", "#/1405"]) {
      await page.goto(url + hash);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(wide <= 0, `${hash} at ${width}px: ${wide}px too wide`);
    }
  }
});

test("after one visit everything opens without internet", async () => {
  await open();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await page.context().setOffline(true);
  server.closeAllConnections();
  await page.goto(`${url}#/1405-9-30`);
  await page.reload();
  await page.waitForFunction(() => document.querySelector(".month-picture")?.naturalWidth > 0);
  await page.goto(`${url}#/1405`);
  await page.waitForFunction(() => document.querySelectorAll(".season-picture").length === 4 && [...document.images].every((i) => i.naturalWidth > 0));
});

test("a new version loads only what has changed, and goes on after a failure", async () => {
  const web = new URL("../../web/", import.meta.url);
  const files = readdirSync(web, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.slice(web.pathname.length).replace(/^\/+/, ""));
  const sum = (body) => createHash("sha1").update(body).digest("hex");
  let version = "1.0.0", broken = "", asked = [];
  const changed = { "/sw.js": () => readFileSync(new URL("sw.js", web), "utf8").replace('VERSION = "dev"', `VERSION = "${version}"`), "/css/style.css": () => `${readFileSync(new URL("css/style.css", web), "utf8")}/* ${version} */` };
  changed["/files.json"] = () => JSON.stringify(Object.fromEntries(files.map((f) => [f, sum(changed[`/${f}`]?.() ?? readFileSync(new URL(f, web)))])));
  const site = await startServer(0, (path) => { asked.push(path); return path === broken ? "" : changed[path]?.(); });
  try {
    page = await browser.newPage();
    errors = [];
    const caches = () => page.evaluate(() => window.caches.keys());
    const update = () => page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      await registration.update().catch(() => {});
      const worker = registration.installing;
      if (worker) await new Promise((done) => worker.addEventListener("statechange", () => /activated|redundant/.test(worker.state) && done()));
    });
    await page.goto(`http://127.0.0.1:${site.address().port}/`);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await page.evaluate(() => window.caches.open("shahnameh-other")); // another app on the same address

    [version, broken, asked] = ["2.0.0", "/css/style.css", []];
    await update();
    assert.ok((await caches()).includes("persian-calendar-1.0.0"), "the old version stays when an update fails");
    [broken, asked] = ["", []];
    await update();
    assert.deepEqual((await caches()).sort(), ["persian-calendar-2.0.0", "shahnameh-other"]);
    assert.ok(asked.includes("/css/style.css") && asked.length < 8, `loaded again: ${asked}`);

    await page.evaluate(() => { window.before = true; location.hash = "#/1405"; }); // the next page is already the new version
    await page.waitForFunction(() => !window.before && document.querySelector(".season"));
  } finally { site.close(); site.closeAllConnections(); }
});
