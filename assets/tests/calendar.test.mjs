// Tests for web/js/calendar.js — dates and festivals. Run with:  cd assets && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import * as c from "../../web/js/calendar.js";

const persian = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", { timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric" });
const byBrowser = (day) => {
  const part = Object.fromEntries(persian.formatToParts(day * 86400000).map((p) => [p.type, parseInt(p.value, 10)]));
  return { y: part.year, m: part.month, d: part.day };
};

test("Nowruz falls on the known days", () => {
  for (const [y, m, d, year] of [[1979, 3, 21, 1358], [2021, 3, 21, 1400], [2024, 3, 20, 1403], [2025, 3, 21, 1404], [2026, 3, 21, 1405]])
    assert.deepEqual(c.toPersian(c.fromGregorian({ y, m, d })), { y: year, m: 1, d: 1 });
});

test("leap years have 30 days in Esfand", () => {
  for (const y of [1375, 1379, 1383, 1387, 1391, 1395, 1399, 1403, 1408]) assert.equal(c.monthLength(y, 12), 30, String(y));
  for (const y of [1400, 1401, 1402, 1404, 1405, 1407]) assert.equal(c.monthLength(y, 12), 29, String(y));
});

test("every day from 1300 to 1500 agrees with the calendar built into JavaScript, and converts back", () => {
  const end = c.fromPersian({ y: 1500, m: 12, d: 29 });
  for (let day = c.fromPersian({ y: 1300, m: 1, d: 1 }); day <= end; day++) {
    const p = c.toPersian(day);
    assert.deepEqual(p, byBrowser(day));
    assert.equal(c.fromPersian(p), day);
  }
});

test("the first and last year work, and days outside them do not", () => {
  for (const p of [{ y: c.FIRST_YEAR, m: 1, d: 1 }, { y: c.LAST_YEAR, m: 12, d: 29 }]) assert.deepEqual(c.toPersian(c.fromPersian(p)), p);
  assert.equal(c.toPersian(c.fromPersian({ y: c.FIRST_YEAR, m: 1, d: 1 }) - 1), null);
  assert.equal(c.isValid("persian", { y: 1404, m: 12, d: 30 }), false);
  assert.equal(c.isValid("persian", { y: 1403, m: 12, d: 30 }), true);
  assert.equal(c.isValid("gregorian", { y: 2025, m: 2, d: 29 }), false);
  // Every date the converter accepts must have an answer.
  for (const g of [{ y: c.FIRST_YEAR + 622, m: 1, d: 1 }, { y: c.LAST_YEAR + 621, m: 12, d: 31 }])
    assert.ok(!c.isValid("gregorian", g) || c.toPersian(c.fromGregorian(g)));
});

test("weekdays and festivals", () => {
  assert.equal(c.weekday(c.fromGregorian({ y: 2026, m: 3, d: 21 })), 0); // a Saturday
  const names = (p) => c.eventsOn(c.fromPersian(p)).map((e) => e.name).join("; ");
  assert.match(names({ y: 1405, m: 1, d: 1 }), /نوروز/);
  assert.match(names({ y: 1405, m: 7, d: 16 }), /مهرگان/);
  assert.match(names({ y: 1403, m: 12, d: 28 }), /چهارشنبه‌سوری/); // 18 March 2025
  assert.match(names({ y: 1405, m: 10, d: 4 }), /رودکی/);
  assert.match(names({ y: 1405, m: 12, d: 25 }), /شاهنامه.*; .*پروین/); // two on one day
  // The last day of a leap year is a holiday, and no other year has it.
  assert.deepEqual(c.eventsOn(c.fromPersian({ y: 1403, m: 12, d: 30 })).filter((e) => /کبیسه/.test(e.name)).map((e) => e.off), [true]);
  assert.doesNotMatch(names({ y: 1404, m: 12, d: 29 }), /کبیسه/);
  // Modern days begin with what they remember.
  for (const [m, d, first, name] of [[1, 12, 1358, /جمهوری/], [3, 14, 1368, /خمینی/], [3, 15, 1342, /قیام/], [11, 22, 1357, /انقلاب/], [12, 29, 1329, /نفت/]]) {
    assert.match(names({ y: first, m, d }), name);
    assert.doesNotMatch(names({ y: first - 1, m, d }), name);
  }
  for (let y = 1390; y <= 1420; y++) {
    const all = c.month(y, 12).days.filter((d) => c.eventsOn(d).some((e) => /چهارشنبه‌سوری/.test(e.name)));
    assert.equal(all.length, 1, String(y));
  }
});

test("the arrows to the next month are written once, as the browser mirrors them in Persian", async () => {
  const { calendar } = await import("../../web/js/views.js");
  const html = calendar({ day: c.fromPersian({ y: 1405, m: 11, d: 1 }), also: {} });
  assert.match(html, /data-turn="next">›</);
  assert.match(html, /data-turn="prev">‹</);
});

test("the Islamic dates are those of the official calendar of Iran", () => {
  // The first day of a month there, from calendar.ut.ac.ir and the printed calendars.
  for (const [y, m, gregorian] of [[1346, 1, [1927, 7, 1]], [1347, 7, [1928, 12, 14]], [1442, 12, [2021, 7, 12]], [1446, 10, [2025, 3, 31]], [1447, 1, [2025, 6, 27]], [1448, 1, [2026, 6, 16]]]) {
    const day = c.fromGregorian({ y: gregorian[0], m: gregorian[1], d: gregorian[2] });
    assert.deepEqual(c.toIslamic(day), { y, m, d: 1 });
  }
  const dayOf = (year, name) => c.month(year, 1).days.concat(...Array.from({ length: 11 }, (_, i) => c.month(year, i + 2).days)).filter((d) => c.eventsOn(d).some((e) => e.name === name)).map((d) => { const p = c.toPersian(d); return `${p.m}/${p.d}`; });
  assert.deepEqual(dayOf(1404, "عاشورا"), ["4/15"]);
  assert.deepEqual(dayOf(1405, "عید فطر"), ["1/1", "12/19"]);
  // All religious holidays, as published in Iran.
  const published = { 1405: "1/1 1/2 1/25 3/6 3/14 4/3 4/4 5/13 5/21 5/22 5/30 6/8 8/22 10/2 10/16 11/4 12/9 12/19 12/20", 1406: "1/14 2/27 3/4 3/24 3/25 5/3 5/11 5/12 5/20 5/29 8/11 9/21 10/5 10/23 11/28 12/8 12/9" };
  const lunar = new Set(c.LUNAR.map((e) => e[2]));
  for (const [y, dates] of Object.entries(published)) {
    const found = Array.from({ length: 12 }, (_, i) => c.month(Number(y), i + 1).days).flat().filter((d) => c.eventsOn(d).some((e) => lunar.has(e.name)));
    assert.equal(found.map((d) => { const p = c.toPersian(d); return `${p.m}/${p.d}`; }).join(" "), dates, y);
  }
  // Day after day the Islamic date goes on by one or begins a new month, except where the official months begin and end.
  let jumps = 0;
  for (let day = c.fromPersian({ y: 1300, m: 1, d: 1 }), before = c.toIslamic(day - 1); day < c.fromPersian({ y: 1420, m: 1, d: 1 }); day++) {
    const now = c.toIslamic(day);
    if (!(now.d === before.d + 1 && now.m === before.m) && !(now.d === 1 && before.d >= 29 && now.m === (before.m % 12) + 1)) jumps++;
    before = now;
  }
  assert.ok(jumps <= 2, `${jumps} jumps`);
});

test("Islamic dates convert back, and days that do not exist are refused", () => {
  let missing = 0;
  for (let day = c.fromPersian({ y: c.FIRST_YEAR, m: 1, d: 1 }); day <= c.fromPersian({ y: c.LAST_YEAR, m: 12, d: 29 }); day++) {
    const back = c.fromIslamic(c.toIslamic(day));
    if (back !== day) missing++;
  }
  assert.ok(missing <= 2, `${missing} days`); // where the official months begin and end, the two rules can overlap by a day
  assert.equal(c.fromIslamic({ y: 1447, m: 10, d: 1 }), c.fromPersian({ y: 1405, m: 1, d: 1 }));
  assert.ok(c.isValid("islamic", { y: 1448, m: 7, d: 13 }));
  for (const date of [{ y: 1448, m: 7, d: 31 }, { y: 1448, m: 13, d: 1 }, { y: 1000, m: 1, d: 1 }, { y: 0, m: 1, d: 1 }, { y: 1600, m: 1, d: 1 }]) assert.ok(!c.isValid("islamic", date), JSON.stringify(date));
  for (let m = 1; m <= 12; m++) assert.equal(c.isValid("islamic", { y: 1448, m, d: 30 }), c.toIslamic(c.fromIslamic({ y: 1448, m, d: 29 }) + 1).d === 30, String(m));
});

test("every page of every year is complete", async () => {
  const { calendar, calendarYear } = await import("../../web/js/views.js");
  const also = { gregorian: true, islamic: true };
  for (const y of [c.FIRST_YEAR, 1300, 1403, 1405, c.LAST_YEAR]) {
    assert.doesNotMatch(calendarYear({ year: y, also }), /undefined|NaN|\[object/, String(y));
    for (let m = 1; m <= 12; m++) assert.doesNotMatch(calendar({ day: c.fromPersian({ y, m, d: 1 }), also }), /undefined|NaN|\[object/, `${y}-${m}`);
  }
});
