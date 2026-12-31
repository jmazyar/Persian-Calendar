// views.js — makes the HTML of each page. Nothing here changes the page by itself: main.js does.
import t from "./words.js";
import { esc, num } from "./html.js";
import { NAMES, LAST_YEAR, eventsOn, isValid, month, toPersian, toGregorian, toIslamic, today, weekday } from "./calendar.js";

export function header({ page }) {
  const link = (to, name, text) => `<a href="${to}"${page === name ? ' aria-current="page"' : ""}>${text}</a>`;
  return `<a class="brand" href="#/"><img src="icons/mark-96.png" alt="" width="44" height="44"><strong>${t.name}</strong></a>
<nav aria-label="${t.name}">${link("#/", "month", t.month)}${link(`#/${toPersian(today()).y}`, "year", t.year)}</nav>`;
}
export const footer = () => `<span>${t.by}</span><a href="https://github.com/jmazyar/Persian-Calendar" lang="en">GitHub</a><a href="https://github.com/sponsors/jmazyar">${t.sponsor}</a>`;

const offer = `<p class="offer"><span>${t.offer}</span> <button type="button" class="button gold" data-install>${t.install}</button></p>`;

/** The days of the week, short, from Saturday. */
const WEEK = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

const written = (kind, date) => `${num(date.d)} ${NAMES[kind][date.m - 1]} ${num(date.y)}`;
/** The same with the day of the week in front. */
export const fullDate = (kind, day, date) => `${NAMES.week[weekday(day)]}، ${written(kind, date)}`;

/** The months a Persian month covers in another calendar, such as “March – April 2026”. */
function span(kind, convert, days) {
  const [a, b] = [convert(days[0]), convert(days.at(-1))];
  const name = (d) => NAMES[kind][d.m - 1];
  return a.y === b.y ? `${a.m === b.m ? name(a) : `${name(a)} – ${name(b)}`} ${num(a.y)}` : `${name(a)} ${num(a.y)} – ${name(b)} ${num(b.y)}`;
}

const eventList = (events) => events.map((e) => `<li${e.off ? ' class="off"' : ""}>${esc(e.name)}${e.off ? ` <small>(${t.holiday})</small>` : ""}</li>`).join("");

/** An arrow to another month or year; nothing where the calendar ends. */
function arrow(by, label, to) { // the browser mirrors ‹ and › where text runs from right to left
  if (!isValid("persian", { m: 1, d: 1, ...to })) return "<span></span>";
  const forward = by > 0;
  return `<a class="button red-line" href="#/${[to.y, to.m, to.d].filter(Boolean).join("-")}" aria-label="${label}" data-turn="${forward ? "next" : "prev"}">${forward ? "›" : "‹"}</a>`;
}

const isOff = (day, events) => weekday(day) === 6 || events.some((e) => e.off);

/** The seasons begin with the first, fourth, seventh and tenth month, at the equinoxes and solstices. */
const SEASONS = ["spring", "summer", "autumn", "winter"];
const seasonOf = (m) => Math.floor((m - 1) / 3);

/** The painting of a month. Clouds, branches and flowers leave its frame, so nothing is drawn around it. */
const monthPicture = (m, small = "") => `<img class="month-picture" src="img/months/${m}${small}.avif" alt="${small ? "" : t.paintings[m - 1]}" width="${small ? 480 : 1200}" height="${small ? 326 : 816}" decoding="${small ? "async" : "sync"}">`;
/** Loads the paintings of the months before and after, so that they are there when the page is turned. */
export const loadNeighbours = (day) => { const { m } = toPersian(day); for (const n of [m % 12 + 1, (m + 10) % 12 + 1]) new Image().src = `img/months/${n}.avif`; };

/** The other calendars that can be shown beside the Persian one, with how a day becomes a date there. */
const OTHERS = { gregorian: toGregorian, islamic: toIslamic };
const chosenOf = (also) => Object.entries(OTHERS).filter(([kind]) => also[kind]);
const otherButtons = (also) => `<p class="also"><span>${t.alsoShow}</span><span class="seg">${Object.keys(OTHERS).map((kind) => `<button type="button" data-also="${kind}" aria-pressed="${Boolean(also[kind])}">${t[kind]}</button>`).join("")}</span></p>`;
const spans = (also, days) => chosenOf(also).map(([kind, convert]) => span(kind, convert, days)).join("<br>");

/** The same day in the other calendars, as small numbers: the Gregorian one in Latin digits, to tell them apart. */
const otherDays = (also, day) => `${also.gregorian ? `<small lang="en">${toGregorian(day).d}</small>` : ""}${also.islamic ? `<small>${num(toIslamic(day).d)}</small>` : ""}`;
const smallNumbers = (also) => (also.gregorian && also.islamic ? `<p class="key">${t.smallNumbers}</p>` : "");

/** The answer of the date converter: the same day in the two other calendars, with a link to it. */
export function converted(kind, day) {
  const p = toPersian(day);
  const lines = Object.entries({ persian: toPersian, ...OTHERS }).filter(([k]) => k !== kind).map(([k, convert]) => fullDate(k, day, convert(day)));
  return `<a href="#/${p.y}-${p.m}-${p.d}">${lines.join("<br>")}</a>`;
}

/** The page for a whole year: its seasons, each with a wide painting and three small months. */
export function calendarYear({ year, also }) {
  const now = today();
  const small = (m) => {
    const { before, days } = month(year, m);
    const name = NAMES.persian[m - 1];
    const cell = (d, i) => {
      const events = eventsOn(d);
      return `<span class="${isOff(d, events) ? "off" : ""}${events.length ? " marked" : ""}"${d === now ? " data-today" : ""}><b>${num(i + 1)}</b>${otherDays(also, d)}</span>`;
    };
    return `<a class="small-month" href="#/${year}-${m}-1" aria-label="${name} ${num(year)}">${monthPicture(m, "-small")}<b>${name}${chosenOf(also).map(([kind, convert]) => ` <small>${span(kind, convert, days)}</small>`).join("")}</b><span class="grid" aria-hidden="true">${"<span></span>".repeat(before)}${days.map(cell).join("")}</span></a>`;
  };
  const season = (_, i) => {
    const first = month(year, i * 3 + 1).days[0];
    return `<section class="season"><img class="season-picture" src="img/months/${SEASONS[i]}.avif" alt="" width="1800" height="600" decoding="async"><h2 class="season-name ${SEASONS[i]}">${t.seasons[i]}${chosenOf(also).map(([kind, convert]) => `<small>${t.begins(written(kind, convert(first)))}</small>`).join("")}</h2>${[1, 2, 3].map((n) => small(i * 3 + n)).join("")}</section>`;
  };
  const ends = [month(year, 1).days[0], month(year, 12).days.at(-1)];
  return `<section class="paper full"><div class="year${chosenOf(also).length ? " with-dates" : ""}">
<div class="month-head">${arrow(-1, t.prevYear, { y: year - 1 })}<div><h1 aria-live="polite">${t.wholeYear(num(year))}</h1><p>${spans(also, ends)}</p></div>${arrow(1, t.nextYear, { y: year + 1 })}</div>${otherButtons(also)}
${SEASONS.map(season).join("")}
<p class="key">${t.yearKey}</p>${smallNumbers(also)}<p class="swipe-hint">${t.swipe}</p><p class="buttons"><a class="button red" href="#/">${t.today}</a></p></div></section>`;
}

/** The page for the month of the chosen day (a day number, see calendar.js). `also`: which other calendars to show. */
export function calendar({ day, also }) {
  const p = toPersian(day);
  const { before, days } = month(p.y, p.m);
  const now = today();
  const events = new Map(days.map((d) => [d, eventsOn(d)]));
  const turn = (by, label) => {
    const n = p.y * 12 + p.m - 1 + by;
    return arrow(by, label, { y: Math.floor(n / 12), m: (n % 12) + 1, d: 1 });
  };
  const cell = (d) => {
    const [x, list] = [toPersian(d), events.get(d)];
    const label = `${fullDate("persian", d, x)}${list.map((e) => `؛ ${e.name}`).join("")}`;
    return `<a href="#/${x.y}-${x.m}-${x.d}" class="day${isOff(d, list) ? " off" : ""}${list.length ? " marked" : ""}"${d === day ? ' aria-current="date"' : ""}${d === now ? " data-today" : ""} aria-label="${esc(label)}"><b>${num(x.d)}</b>${otherDays(also, d)}</a>`;
  };
  const chosen = events.get(day);
  const others = Object.entries(OTHERS).map(([kind, convert]) => [kind, written(kind, convert(day))]); // of the chosen day, always both
  const field = (name, max) => `<input name="${name}" inputmode="numeric" maxlength="${String(max).length}" autocomplete="off" required aria-label="${t[name]}" placeholder="${t[name]}">`;
  return `<section class="paper full"><div class="calendar">
<div class="month">${monthPicture(p.m)}<div class="month-head">${turn(-1, t.prevMonth)}<div><h1 aria-live="polite">${NAMES.persian[p.m - 1]} ${num(p.y)}</h1><p><b class="season-name ${SEASONS[seasonOf(p.m)]}">${t.seasons[seasonOf(p.m)]}</b></p><p>${spans(also, days)}</p></div>${turn(1, t.nextMonth)}</div>${otherButtons(also)}
<div class="grid">${NAMES.week.map((w, i) => `<span class="week"><abbr title="${w}">${WEEK[i]}</abbr></span>`).join("")}${"<span></span>".repeat(before)}${days.map(cell).join("")}</div>
<p class="chosen"><b>${fullDate("persian", day, p)}</b><span>${others.map(([, date]) => date).join("، ")}</span>${chosen.map((e) => `<span${e.off ? ' class="off"' : ""}>${esc(e.name)}</span>`).join("")}</p>
${smallNumbers(also)}<p class="swipe-hint">${t.swipe}</p>
<p class="buttons"><a class="button red" href="#/">${t.today}</a> <a class="button red-line" href="#/${p.y}">${t.wholeYear(num(p.y))}</a></p></div>
<div class="day-info"><h2>${fullDate("persian", day, p)}</h2>
<dl>${others.map(([kind, date]) => `<dt>${t[kind]}</dt><dd>${date}</dd>`).join("")}${NAMES.day[p.d - 1] ? `<dt>${t.dayName}</dt><dd>${NAMES.day[p.d - 1]}</dd>` : ""}</dl>
${chosen.length ? `<ul class="events">${eventList(chosen)}</ul>` : ""}
<h3>${t.thisMonth}</h3><ul class="events dated">${days.filter((d) => events.get(d).length).map((d) => `<li><a class="date" href="#/${p.y}-${p.m}-${toPersian(d).d}">${num(toPersian(d).d)}</a><ul>${eventList(events.get(d))}</ul></li>`).join("") || `<li>${t.noEvents}</li>`}</ul>
<h3>${t.convert}</h3><form id="convert"><select name="kind" aria-label="${t.from}"><option value="persian">${t.persian}</option><option value="gregorian">${t.gregorian}</option><option value="islamic">${t.islamic}</option></select>${field("day", 31)}${field("month", 12)}${field("year", LAST_YEAR + 621)}<button class="button red">${t.convertGo}</button><p role="status" id="converted"></p></form>
<h3>${t.painting}</h3><p class="painting">${t.paintings[p.m - 1]}</p>
<p class="source">${t.moonNote}</p></div></div></section>${offer}`;
}

export const missing = () => `<section class="paper full"><h1>${t.missing}</h1><p class="buttons"><a class="button red" href="#/">${t.toToday}</a></p></section>`;

/** How to install the app; `ready`: the browser can do it itself, with one button. */
export const installHelp = (ready) => `<h2>${t.helpTitle}</h2><ul>${t.help.map((x) => `<li>${x}</li>`).join("")}</ul><form method="dialog" class="buttons">${ready ? `<button type="button" class="button red" data-install>${t.install}</button>` : ""}<button class="button ${ready ? "red-line" : "red"}">${t.close}</button></form>`;
