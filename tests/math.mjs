import { diagram, guidance } from "../math/visual.js";
import assert from "node:assert/strict";
import { topics, grid } from "../math/topics.js";
import {
  fmt,
  grade,
  generate,
  adjust,
  intensity,
  voltage,
  receive,
  score,
  loading,
  missingFactor,
  distance,
  gridRatio,
  attenuate,
  filtration,
  photon,
  change,
  heat,
} from "../math/engine.js";
const eq = assert.equal;
eq(fmt(loading(300, 0.2), 1), "60.0");
eq(missingFactor(24, 0.08), 300);
eq(missingFactor(15, 300), 0.05);
eq(fmt(intensity(180, 40, 60), 2), "80.00");
eq(fmt(intensity(48, 72, 36), 2), "192.00");
eq(distance(40, 100, 25), 80);
eq(fmt(adjust(10, 40, 72, 1, 1, 0), 1), "32.4");
eq(fmt(adjust(4, 72, 36, 1, 1, 0), 1), "1.0");
for (const [k, n, v] of [
  [80, 1, 92],
  [80, -1, 68],
  [80, 2, 106],
  [70, 1, 81],
  [70, 2, 93],
  [90, 2, 119],
  [100, -2, 72],
])
  eq(fmt(voltage(k, n), 0), String(v));
for (const [m, g, h, n, out] of [
  [40, 1, 1, 2, "10.0"],
  [20, 4, 5, 0, "25.0"],
  [32, 4, 1, 0, "8.0"],
  [5, 1, 6, 0, "30.0"],
])
  eq(fmt(adjust(m, 1, 1, g, h, n), 1), out);
eq(gridRatio(2.4, 0.3), 8);
eq(fmt(attenuate(160, 3), 2), "20.00");
eq(attenuate(100, 4), 6.25);
eq(filtration(0.8, 1.7), 2.5);
eq(photon(69.5, 10.5), 59);
eq(fmt(change(20, 25), 1), "25.0");
eq(heat(80, 250, 0.12, 1, 1), 2400);
eq(fmt(adjust(10, 40, 72, 4, 5, 1), 1), "20.3");
eq(fmt(receive(100, 20, 30, 40, 60, 4, 5, 1), 2), "106.67");
eq(
  [
    ["A", 200, 0.1, 0, 40, 4],
    ["B", 100, 0.1, 1, 72, 3],
    ["C", 300, 0.2, 0, 72, 5],
    ["D", 200, 0.05, 1, 40, 1],
  ]
    .map(([id, ...a]) => [id, score(...a)])
    .sort((a, b) => a[1] - b[1])
    .map(([id]) => id)
    .join(""),
  "BCAD",
);
const f = { rounded: "0.50", p: 2, errors: [] };
for (const s of [".5", "0.50", "0.5", "0.501"]) assert(grade(f, s).ok);
for (const s of ["", "NaN", "0.505", "1e9", "0000"]) assert(!grade(f, s).ok);
assert(!grade(f, ".501", true).ok);
assert(grade(f, ".501").note);
let count = 0;
for (const id in topics)
  for (let d = 0; d < 4; d++)
    for (let i = 0; i < 300; i++) {
      const q = generate(id, d, (i * 2654435761) >>> 0);
      count++;
      const advice = guidance(q);
      assert(advice.hint && advice.formula);
      const art = diagram(q, true);
      assert(
        !/undefined|NaN|Infinity/.test(art + advice.formula + advice.hint),
      );
      if (q.scene) assert(art.includes("<svg"));
      if (q.scene?.after) eq(diagram(q), "");
      if (q.scene?.type === "beam" && q.scene.after) {
        const { a, b, x, y } = q.scene;
        assert(
          Math.abs(y - x * (id === "maintain" ? b / a : a / b) ** 2) < 1e-8,
        );
        eq(q.fields[0].exact, b);
      }
      assert.deepEqual(generate(id, d, q.seed), q);
      assert(
        q.prompt && q.steps.length && q.fields.length && q.formula && q.hint,
      );
      assert(!/undefined|NaN|Infinity/.test(JSON.stringify(q)));
      for (const a of q.fields) {
        assert(grade(a, a.rounded, true).ok);
        assert(!grade(a, "999999999").ok);
        if (!a.order && !a.options) {
          assert(Number.isFinite(a.exact) && +a.rounded > 0);
          if (a.p != null) eq((a.rounded.split(".")[1] || "").length, a.p);
        }
      }

      if (q.table) {
        assert(!q.table[0].includes("mAs"));
        const gcf = (x) => grid.indexOf(parseInt(x) || 0) + 1;
        const value = ([, k, a, t, d, g]) =>
          (a * t * 2 ** Math.round(Math.log(k / 60) / Math.log(1.15))) /
          parseFloat(d) ** 2 /
          gcf(g);
        const f = q.fields[0];
        if (q.comparison) {
          const { ladder, rows, kind } = q.comparison;
          const sorted = q.table.slice(1).sort((a, b) => value(a) - value(b));
          const order = sorted.map((r) => r[0]).join("");
          for (const ref of ladder) {
            const scores = standardize(rows, ladder, ref, 40, 4).sort(
              (a, b) => a.result - b.result,
            );
            eq(scores.map((s) => s.id).join(""), order);
            scores
              .slice(1)
              .forEach((v, j) => assert(v.result > scores[j].result * 1.05));
          }
          if (kind === "rank") {
            eq(f.rounded, q.descending ? [...order].reverse().join("") : order);
            assert.notEqual(q.start, f.rounded);
          } else if (kind === "factor")
            eq(f.rounded, fmt(value(sorted.at(-1)) / value(sorted[0]), 2));
          else
            eq(
              q.fields.map((x) => x.rounded).join(""),
              kind === "both"
                ? order[0] + order.at(-1)
                : kind === "min"
                  ? order[0]
                  : order.at(-1),
            );
        } else {
          const [, x, y] = q.table;
          if (q.relative) {
            const r = value(y) / value(x);
            assert(Math.abs(r - q.relative.factor) < 1e-9);
            if (f.fraction) assert(grade(f, f.fraction).ok);
            const { kind, initial } = q.relative;
            if (kind === "direction")
              eq(
                f.rounded,
                Math.abs(r - 1) < 1e-8
                  ? "Unchanged"
                  : r > 1
                    ? "Increase"
                    : "Decrease",
              );
            else
              assert(
                Math.abs(
                  f.exact -
                    ({
                      measured: r * initial,
                      percent: 100 * r,
                      maintain: (y[2] * y[3]) / r,
                    }[kind] ?? r),
                ) < 1e-8,
              );
          } else {
            const target = [...y];
            target[3] = f.unit === "s" ? f.exact : f.exact / y[2];
            assert(Math.abs(value(x) - value(target)) < 1e-9);
          }
        }
      }
    }
import { standardize, classroom } from "../math/techniques.js";
assert.deepEqual(
  standardize(classroom, [60, 69]).map((r) => fmt(r.result, 2)),
  ["8.10", "3.33", "6.00", "32.40"],
);
eq(fmt(adjust(20, 40, 60, 4, 5, 2), 1), "14.1");
eq(adjust(180, 40, 40, 1, 1, 1) / 400, 0.225);
eq(fmt(intensity(400, 72, 40), 2), "1296.00");
eq(fmt(attenuate(12, 9 / 3), 2), "1.50");
assert(grade(f, "0.5000", true).ok);
console.log(count, "seeded math problems and reference cases passed");
for (const id of ["maintain", "inverse"]) {
  const ratios = new Set();
  for (let seed = 0; seed < 120; seed++) {
    const q = generate(id, 2, seed, 1);
    ratios.add(q.scene.a / q.scene.b);
    assert([36, 40, 48, 50, 60, 72, 80, 100].includes(q.scene.b));
    const old = generate(id, 2, seed, 1, 1);
    assert([0.5, 2].includes(old.scene.b / old.scene.a));
  }
  assert(ratios.size > 8);
}
import { lessons } from "../math/learn.js";
for (const topic of Object.keys(lessons)) {
  const [, controls, build] = lessons[topic];
  for (const edge of ["min", "value", "max"]) {
    const args = controls.map((c) =>
      c.items ? (edge === "max" ? c.items.length - 1 : c.value) : c[edge],
    );
    const [title, body, answer, scene] = build(...args);
    const svg = diagram({ topic, scene }, true);
    if (scene) assert(svg.includes("<svg"));
    assert(!/NaN|undefined|Infinity/.test([title, body, answer, svg].join("")));
  }
}
assert.match(lessons.basic[2](3, 11)[2], /√121 = 11/);
assert.match(
  guidance({ topic: "basic", fields: [{}], prompt: "Find √121." }).hint,
  /10 × 10 = 100/,
);
console.log("All interactive lessons and square root help passed");
