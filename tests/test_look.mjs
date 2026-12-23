// The looks (practice sheet, classic, plain): js/look.js runs in <head>, before the app.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const code = readFileSync(new URL("../js/look.js", import.meta.url), "utf8");
const KEY = "kanjidesk.settings.v1";
function run(href, stored) {
  const store = stored ? { [KEY]: JSON.stringify(stored) } : {};
  const on = new Set();
  const page = { title: "Kanji Desk", documentElement: { classList: { toggle: (c, v) => (v ? on.add(c) : on.delete(c)) } }, querySelectorAll: () => [] };
  const at = { href };
  const win = {};
  vm.runInNewContext(code, {
    window: win, document: page, URL, location: at,
    history: { state: null, replaceState: (s, t, u) => (at.href = String(u)) },
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => (store[k] = v) },
  });
  return { win, page, at, on: [...on], saved: store[KEY] && JSON.parse(store[KEY]) };
}

test("the practice sheet is the default, for a new device and for settings saved before there were looks", () => {
  for (const s of [undefined, { testMode: false, theme: "system" }]) {
    const r = run("https://x.test/app/", s);
    assert.deepEqual(r.on, []);
    assert.equal(r.page.title, "Kanji Desk");
    assert.deepEqual(r.saved, s);
  }
});

test("?plain turns the plain look on, keeps every other setting, and leaves the address", () => {
  const r = run("https://x.test/app/?plain#/items", { testMode: false, theme: "dark" });
  assert.deepEqual(r.on.sort(), ["dark", "plain"]);
  assert.equal(r.page.title, "Reference");
  assert.deepEqual(r.saved, { testMode: false, theme: "dark", look: "plain" });
  assert.equal(r.at.href, "https://x.test/app/#/items");
});

test("?plain=0 only undoes plain", () => {
  assert.equal(run("https://x.test/app/?plain=0", { look: "plain" }).saved.look, "desk");
  assert.equal(run("https://x.test/app/?plain=0", { look: "classic" }).saved.look, "classic");
});

test("switching looks swaps the class and the title", () => {
  const r = run("https://x.test/app/", { look: "classic" });
  assert.deepEqual(r.on, ["classic"]);
  assert.equal(r.win.KDlook({ look: "plain" }), "plain");
  assert.equal(r.page.title, "Reference");
  assert.equal(r.win.KDlook({ look: "nonsense" }), "desk");
  assert.equal(r.page.title, "Kanji Desk");
});
