import assert from "node:assert/strict";
import {
  loading,
  missingFactor,
  intensity,
  distance,
  adjust,
  receive,
  voltage,
  gridFactor,
  grade,
  fmt,
  change,
  attenuate,
  geometry,
  generate,
} from "../math/engine.js";
import { standardize } from "../math/techniques.js";
import { formula, core } from "../math/modules.js";
import { pool } from "../math/course.js";
const eq = assert.equal;
const check = (value, expected, unit) => {
  const p = expected.split(".")[1]?.length || 0;
  eq(fmt(value, p), expected);
  const f = { rounded: expected, unit, p, errors: [] };
  assert(grade(f, String(+expected)).ok);
  assert(grade(f, Number(expected).toFixed(p + 2) + " " + unit, true).ok);
};
check(loading(200, 100 / 1000), "20.0", "mAs");
check(missingFactor(loading(200, 0.1), 400), "0.05", "s");
check(receive(80, 20, 30, 40, 40, 1, 1, 0), "120.00", "mR");
check(intensity(100, 40, 60), "44.44", "mR");
check(distance(40, 100, 25), "80", "in");
const same = (m, n) => adjust(m, 40, 40, 1, 1, n);
check(adjust(20, 40, 60, 1, 1, 0), "45.0", "mAs");
for (const [k, m, n, v, x] of [
  [80, 40, 1, "92", "20.0"],
  [100, 20, -1, "85", "40.0"],
  [80, 40, 2, "106", "10.0"],
]) {
  check(voltage(k, n), v, "kVp");
  check(same(m, n), x, "mAs");
}
const ladder = [80, 92, 106];
eq(standardize([["X", 106, 100, 0.1, 40, 1]], ladder, 80, 40)[0].result, 40);
check(adjust(24, 40, 40, 3, 5, 0), "40.0", "mAs");
check(adjust(40, 40, 40, 4, 1, 0), "10.0", "mAs");
check(adjust(20, 40, 60, 3, 5, 1), "37.5", "mAs");
check(adjust(40, 40, 50, 1, 4, 2), "62.5", "mAs");
const rows = [
  ["A", 80, 200, 0.1, 40, 3],
  ["B", 92, 100, 0.1, 40, 1],
  ["C", 106, 200, 0.1, 50, 4],
  ["D", 80, 400, 0.1, 80, 5],
];
for (const k of ladder)
  for (const d of [40, 50, 72])
    for (const g of [1, 2, 3, 4, 5, 6]) {
      const calc = standardize(rows, ladder, k, d, g);
      eq(
        calc
          .sort((a, b) => a.result - b.result)
          .map((x) => x.id)
          .join(""),
        "DACB",
      );
    }
check(attenuate(160, 3), "20.00", "mR");
check(change(80, 10), "88", "kVp");
check(change(40, -25), "30.0", "mAs");
const geo = geometry(100, 20, 8, 1.2);
eq(geo.mf, 1.25);
check(geo.image, "10.00", "cm");
check(geo.blur, "0.30", "mm");
eq(same(20, 0), 20);
eq(receive(80, 10, 10, 40, 40, 4, 4, 0), 80);
eq(intensity(100, 40, 80), 25);
eq(adjust(10, 40, 80, 1, 1, 0), 40);
eq(adjust(10, 40, 40, 1, 4, 0), 40);
assert.deepEqual(
  ["none", "5:1", "6:1", "8:1", "12:1", "16:1"].map(gridFactor),
  [1, 2, 3, 4, 5, 6],
);
for (const bad of [0, -1, Infinity, NaN]) {
  assert.throws(() => loading(bad, 0.1));
  assert.throws(() => loading(100, bad));
  assert.throws(() => intensity(40, bad, 80));
}
assert.throws(() => gridFactor("10:1"));
assert.throws(() => same(20, 3));
assert.throws(() => voltage(80, -2.5));
assert(grade({ unit: "s", rounded: "0.0500", p: 4, errors: [] }, "50 ms").ok);
for (const id of [
  "geometry",
  "magnify",
  "blur",
  "resolution",
  "photon",
  "hvl",
  "path",
])
  assert(!pool("mixed").includes(id));
for (const id of core.flatMap(pool))
  for (let i = 0; i < 100; i++) {
    const q = generate(id, i % 4, i);
    assert(!/undefined|NaN|Infinity/.test(formula(q)));
  }
console.log(
  "20 specification cases, reference invariance and input safeguards passed",
);
