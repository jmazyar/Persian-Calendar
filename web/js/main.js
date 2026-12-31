// main.js — starts the app: reads the address, shows the page for it, and answers clicks.
//
// Addresses:  #/ (today)  #/1405-10-7 (a day in its month)  #/1405 (a whole year)  #/install (today, with the way to install)
import t from "./words.js";
import { numberIn } from "./html.js";
import * as views from "./views.js";
import * as dates from "./calendar.js";
import { turnPagesIn } from "./swipe.js";

const $ = (selector) => document.querySelector(selector);
const main = $("#main");

/** Settings kept in this browser. The app works without them, for example in a private window. */
const saved = {
  get(key) { try { return JSON.parse(localStorage.getItem(`persian-calendar.${key}`)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(`persian-calendar.${key}`, JSON.stringify(value)); } catch { /* not kept */ } },
};
const also = { ...saved.get("also") }; // the calendars shown beside the Persian one
let shown; // the kind of page on the screen
let shownToday; // the day that was today when it was drawn
let installPrompt;

/** What the address asks for: { page: "month", day }, { page: "year", year } or { page: "missing" }. */
function route() {
  const id = location.hash.replace(/^#\/?/, "");
  if (id === "" || id === "install") return { page: "month", day: dates.today(), install: id === "install" };
  const [, y, m, d] = (/^(\d{4})(?:-(\d{1,2})-(\d{1,2}))?$/.exec(id) ?? []).map(Number);
  const date = { y, m: m || 1, d: d || 1 };
  if (!dates.isValid("persian", date) || m === 0 || d === 0) return { page: "missing" };
  return m ? { page: "month", day: dates.fromPersian(date) } : { page: "year", year: y };
}

/** Shows the page of the current address. With keepPlace, the page stays scrolled where it is. */
function show({ keepPlace = false } = {}) {
  const { page, day, year, install } = route();
  const back = keepPlace ? { y: scrollY } : history.state?.place; // reached again with Back or Forward, or loaded again
  const turned = main.contains(document.activeElement) && document.activeElement.dataset.turn; // an arrow of the calendar
  shownToday = dates.today();
  $("#top").innerHTML = views.header({ page });
  main.innerHTML = page === "month" ? views.calendar({ day, also }) : page === "year" ? views.calendarYear({ year, also }) : views.missing();
  document.title = location.hash.length > 2 && !install && page !== "missing" ? `${$("main h1").textContent} · ${t.name}` : t.homeTitle;
  if (shown !== undefined && !keepPlace) ((turned && shown === page && $(`[data-turn="${turned}"]`)) || main).focus({ preventScroll: true });
  if (page === "month") { // once this month's painting is there, so that they do not slow it down
    const picture = $(".month-picture"), next = () => { if (picture.isConnected) views.loadNeighbours(day); };
    if (picture.complete) next(); else picture.addEventListener("load", next, { once: true });
  }
  if (back) scrollTo(0, back.y);
  else if (shown !== page) scrollTo(0, 0); // turning a month or year keeps the place
  shown = page;
  if (install) askToInstall();
}

/** Answers the date converter. */
function convertDate(form) {
  const kind = form.kind.value;
  const date = { y: numberIn(form.year.value), m: numberIn(form.month.value), d: numberIn(form.day.value) };
  const answer = form.querySelector("#converted");
  if (!dates.isValid(kind, date)) { answer.textContent = t.badDate; return; }
  const day = kind === "persian" ? dates.fromPersian(date) : dates.fromGregorian(date);
  const p = dates.toPersian(day);
  const other = kind === "persian" ? views.fullDate("gregorian", day, dates.toGregorian(day)) : views.fullDate("persian", day, p);
  answer.innerHTML = `<a href="#/${p.y}-${p.m}-${p.d}">${other}</a>`;
}

// The place is kept with the page in the browser's history, for coming back to it.
const rememberPlace = () => { try { history.replaceState({ place: { y: scrollY } }, ""); } catch { /* too often: the one before stays */ } };
let scrolled;
addEventListener("scroll", () => { clearTimeout(scrolled); const at = location.hash; scrolled = setTimeout(() => { if (at === location.hash) rememberPlace(); }, 200); }, { passive: true });

document.addEventListener("click", (event) => {
  if (event.target.closest("a[href^='#/']")) rememberPlace();
  const button = event.target.closest("button, #skip");
  if (!button) return;
  if (button.id === "skip") { event.preventDefault(); main.focus(); main.scrollIntoView(); return; }
  const kind = button.dataset.also;
  if (kind) {
    also[kind] = !also[kind];
    saved.set("also", also);
    show({ keepPlace: true });
    $(`[data-also="${kind}"]`)?.focus({ preventScroll: true });
  } else if ("install" in button.dataset) install();
});
document.addEventListener("submit", (event) => {
  if (event.target.id === "convert") { event.preventDefault(); convertDate(event.target); }
});

function install() {
  if (!installPrompt) { showInstallHelp(); return; }
  const prompt = installPrompt;
  installPrompt = null; // the browser lets it be used once
  $("#install-help").close();
  prompt.prompt();
}
/** How to install: the steps for each device, and a button where the browser can do it. */
function showInstallHelp() {
  const dialog = $("#install-help");
  dialog.innerHTML = views.installHelp(Boolean(installPrompt));
  if (!dialog.open) dialog.showModal();
}
/** The address #/install, in the README: today with this window. A browser installs only after a click in the page itself. */
function askToInstall() {
  history.replaceState(history.state, "", "#/"); // so that it does not open again with Back or a reload
  if (!installed.matches) showInstallHelp();
}
addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  saved.set("installed", false); // a browser asks this only while the app is not installed: it may have been removed
  markInstalled();
  if ($("#install-help").open) showInstallHelp(); // now with the button
});

let renewed = false; // a new version of the app has arrived while this page was open
addEventListener("hashchange", () => {
  if (!/^#(\/|$)/.test(location.hash) && location.hash) return;
  if (renewed) location.reload();
  else show();
});

turnPagesIn(main);
history.scrollRestoration = "manual";
// Once the app is installed, nothing offers to install it: neither in the app nor on the website in the same browser.
// While it is being installed, the open page can become the app.
const installed = matchMedia("(display-mode: standalone)");
const markInstalled = () => document.documentElement.classList.toggle("installed", installed.matches || saved.get("installed") === true);
addEventListener("appinstalled", () => { saved.set("installed", true); markInstalled(); });
installed.addEventListener("change", markInstalled);
markInstalled();
$("#foot").innerHTML = views.footer();
show();

/** After midnight “today” is another day. A date being typed into the converter is left alone. */
const newDay = () => { if (dates.today() !== shownToday && !document.activeElement?.closest("#convert")) show({ keepPlace: true }); };
setInterval(newDay, 60000);
// Offline use: the files are saved after the first page is there, and an installed app asks the browser not to clear them.
const offline = () => navigator.serviceWorker?.register("sw.js").catch(() => {});
let kept = Boolean(navigator.serviceWorker?.controller);
navigator.serviceWorker?.addEventListener("controllerchange", () => { renewed = kept; kept = true; }); // the first time it is this same version
// An installed app often stays open for days: when the reader comes back, it shows the new day and looks for a new version.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  newDay();
  navigator.serviceWorker?.getRegistration().then((r) => r?.update()).catch(() => {});
});
if (document.readyState === "complete") offline();
else addEventListener("load", offline);
if (installed.matches) navigator.storage?.persist?.().catch(() => {});
