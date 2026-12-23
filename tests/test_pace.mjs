// Answer times: which right answers were slow, and how long a pile will take.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const I = createRequire(import.meta.url)("../js/items.js");

test("slow: right first time, over 8 seconds and over twice the middle time, slowest first", () => {
  const list = [2000, 3000, 3000, 9000, 20000].map((ms) => ({ ms, missed: false }));
  assert.deepEqual(I.slow([...list, { ms: 50000, missed: true }]).map((x) => x.ms), [20000, 9000]);
  assert.deepEqual(I.slow([9000, 9500, 10000].map((ms) => ({ ms, missed: false }))), []); // steady, not slow
  assert.deepEqual(I.slow([]), []);
});

test("minutesFor: 15 seconds an item until 10 reviews have been timed, then your own pace", () => {
  assert.equal(I.minutesFor(20, []), 5);
  assert.equal(I.minutesFor(1, []), 1);
  const h = (mode, spent) => Array.from({ length: 12 }, () => ({ mode, spent }));
  assert.equal(I.minutesFor(20, h("reviews", 30e3)), 10);
  assert.equal(I.minutesFor(20, h("practice", 30e3)), 5); // practice does not count
  assert.equal(I.minutesFor(20, h("reviews", undefined)), 5); // older entries have no times
});
