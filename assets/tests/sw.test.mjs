// Tests for web/sw.js — the files kept for offline use. Run with:  cd assets && npm test
// A file the app needs but sw.js does not list is silently missing offline.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import vm from "node:vm";

const web = new URL("../../web/", import.meta.url);
const source = readFileSync(new URL("sw.js", web), "utf8");

/** The FILES list, as sw.js itself makes it. */
const files = new Set(vm.runInNewContext(`${source}\nFILES`, { self: { addEventListener() {} } }));

test("every file sw.js lists exists", () => {
  for (const file of files) if (file !== "./") assert.ok(existsSync(new URL(file, web)), `sw.js lists ${file}, which is not in web/`);
});

test("every file the app loads is kept for offline use", () => {
  const everything = readdirSync(web, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.slice(web.pathname.length).replace(/^\/+/, ""));
  const online = ["sw.js", "sitemap.xml", "fonts/OFL.txt"]; // not needed by the app itself
  assert.deepEqual(everything.filter((f) => !files.has(f) && !online.includes(f)), [], "add these to FILES in web/sw.js");
});

test("the manifests differ only in the language and the name", () => {
  const read = (name) => JSON.parse(readFileSync(new URL(name, web), "utf8"));
  const same = ({ lang, dir, name, short_name, description, ...rest }) => { assert.ok(lang && dir && name && short_name && description); return rest; };
  const english = read("manifest.webmanifest");
  const script = readFileSync(new URL("js/name.js", web), "utf8");
  for (const lang of ["fa", "tg", "ru", "zh"]) {
    const manifest = read(`manifest.${lang}.webmanifest`);
    assert.deepEqual(same(manifest), same(english), lang);
    assert.equal(manifest.lang, lang);
    assert.ok(script.includes(`${lang}: "${manifest.name}"`), `the name in js/name.js: ${lang}`);
  }
});

test("the published app answers from its saved files, without the network", async () => {
  const listeners = {}, asked = [];
  const saved = { match: async (request) => (request.url.endsWith("/js/main.js") ? "saved" : undefined), put: async () => {} };
  vm.runInNewContext(source.replace('VERSION = "dev"', 'VERSION = "1.0.0"'), {
    self: { addEventListener: (name, f) => { listeners[name] = f; } }, location: { origin: "https://x" }, URL, Response, setTimeout: (f, ms) => setTimeout(f, ms).unref(),
    caches: { open: async () => saved }, fetch: async (request) => { asked.push(request.url); return new Response("new"); },
  });
  const ask = (path) => new Promise((resolve) => listeners.fetch({ request: { method: "GET", url: `https://x/${path}` }, waitUntil() {}, respondWith: resolve }));
  assert.equal(await ask("js/main.js"), "saved");
  assert.deepEqual(asked, []);
  assert.equal(await (await ask("js/other.js")).text(), "new");
  assert.deepEqual(asked, ["https://x/js/other.js"]);
});

test("the Publish workflow can write the version", () => {
  assert.match(source, /^const VERSION = "dev";/m);
});
