import assert from "node:assert/strict";
import { dashboard, recordAnswer } from "../math/dashboard.js";
import { categories } from "../math/modules.js";
import { course } from "../math/course.js";

assert.deepEqual(
  Object.values(categories).flat().sort(),
  Object.keys(course).sort(),
);

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key),
  setItem: (key, data) => storage.set(key, data),
};
const stats = (key) =>
  [...dashboard(key).matchAll(/<dd>(.*?)<\/dd>/g)].map((m) => m[1]);
assert.deepEqual(stats("guest"), ["0", "0", "—"]);
for (const ok of [true, false, true]) recordAnswer("student", ok);
assert.deepEqual(stats("student"), ["3", "2", "67%"]);
assert.deepEqual(stats("guest"), ["0", "0", "—"]);
assert.deepEqual(JSON.parse(storage.get("student")), {
  attempted: 3,
  correct: 2,
});
storage.set("guest", "broken");
recordAnswer("guest", true);
assert.deepEqual(stats("guest"), ["1", "1", "100%"]);
delete globalThis.localStorage;
assert.doesNotThrow(() => recordAnswer("guest", true));
console.log("Math topic coverage and per-user browser totals passed");
