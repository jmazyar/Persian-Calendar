// sw.js — the service worker: lets the app open without internet (offline mode).
//
// While developing ("dev"): network first, so you always get the newest files; offline,
// the last saved copy. On the website: its saved copy first, so it opens at once.
// The Publish workflow replaces "dev" with the short name of the commit.
const VERSION = "dev";
const CACHE = `persian-calendar-${VERSION}`;
/** Whether a cache is an older version of this app. Other apps on the same address (such as jmazyar.github.io) keep theirs in the same place. */
const isOlder = (name) => name.startsWith("persian-calendar-") && name !== CACHE;

const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "manifest.fa.webmanifest",
  "manifest.tg.webmanifest",
  "manifest.ru.webmanifest",
  "manifest.zh.webmanifest",
  "css/style.css",
  "css/fonts.css",
  "js/name.js",
  "js/main.js",
  "js/views.js",
  "js/words.js",
  "js/html.js",
  "js/calendar.js",
  "js/swipe.js",
  "icons/mark-96.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "fonts/alegreyasans-400-latin.woff2",
  "fonts/alegreyasans-700-latin.woff2",
  "fonts/notonastaliqurdu-400-arabic.woff2",
  "fonts/vazirmatn-400-arabic.woff2",
];
// The paintings of the twelve months, in two sizes, and of the four seasons.
FILES.push(...Array.from({ length: 12 }, (_, i) => [`img/months/${i + 1}.avif`, `img/months/${i + 1}-small.avif`]).flat(), ...["spring", "summer", "autumn", "winter"].map((n) => `img/months/${n}.avif`));

// On a very slow connection, the saved copy is used after this long instead of waiting on.
const NETWORK_WAIT_MS = 3000;

self.addEventListener("install", (event) => {
  // Always asks the server. What the page has just loaded is only confirmed, not sent a second time.
  event.waitUntil(saveAll());
  self.skipWaiting();
});

/** Saves all files of this version. What is there already, from an attempt that failed or unchanged from an older version, is not loaded again. */
async function saveAll() {
  const cache = await caches.open(CACHE);
  const older = await Promise.all((await caches.keys()).filter(isOlder).map((k) => caches.open(k)));
  // The SHA-1 sum of every file, written by the Publish workflow. Without it everything is loaded.
  const sums = await fetch("files.json", { cache: "reload" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  const done = await Promise.allSettled(FILES.map(async (file) => {
    if (await cache.match(file)) return;
    if (sums[file]) {
      for (const old of older) {
        const copy = await old.match(file);
        if (copy && (await sha1(copy.clone())) === sums[file]) return cache.put(file, copy);
      }
    }
    await cache.add(new Request(file, { cache: "no-cache" }));
  }));
  const failed = done.find((x) => x.status === "rejected");
  if (failed) throw failed.reason; // the browser tries again later, and goes on from here
}
const sha1 = async (response) => [...new Uint8Array(await crypto.subtle.digest("SHA-1", await response.arrayBuffer()))].map((b) => b.toString(16).padStart(2, "0")).join("");

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter(isOlder).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { origin } = new URL(event.request.url);
  if (event.request.method !== "GET" || origin !== location.origin) return;
  event.respondWith(VERSION === "dev" ? networkFirst(event) : savedFirst(event));
});

/** The copy saved by this version. */
const saved = async (request) => (await caches.open(CACHE)).match(request, { ignoreSearch: true });

/** The saved copy of this version; the network for anything not saved. */
async function savedFirst(event) {
  return (await saved(event.request)) ?? networkFirst(event);
}

/** Loads a file and keeps a copy; no room for the copy is no error. */
async function load(event) {
  const response = await fetch(event.request);
  if (response.ok) {
    const copy = response.clone();
    event.waitUntil(caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {}));
  }
  return response;
}

/** The newest file from the network; the saved copy when offline, or when the network is very slow. */
async function networkFirst(event) {
  const { request } = event;
  const network = load(event);
  event.waitUntil(network.catch(() => {})); // also when the saved copy is used meanwhile
  network.catch(() => {}); // a failure after the saved copy was used is no error
  try {
    const slow = new Promise((resolve) => setTimeout(resolve, NETWORK_WAIT_MS));
    const first = await Promise.race([network, slow]); // undefined when the network is slow
    if (first) return first;
    return (await saved(request)) ?? (await network); // nothing saved: keep waiting for the network
  } catch {
    return (await saved(request)) ?? Response.error(); // offline
  }
}
