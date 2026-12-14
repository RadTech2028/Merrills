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
        if (!a.order) {
          assert(Number.isFinite(a.exact) && +a.rounded > 0);
          if (a.p != null) eq((a.rounded.split(".")[1] || "").length, a.p);
        }
      }
      if (q.table) {
        for (const row of q.table.slice(1))
          assert(
            ["No grid", ...grid.slice(1).map((n) => n + ":1")].includes(
              row.at(-1),
            ),
          );
        if (id === "rank") {
          const base = Number(q.prompt.match(/Reference (\d+)/)[1]);
          const scores = q.table
            .slice(1)
            .map(([label, v, ma, t, sid, g], j) => {
              const n = [0, 1, 2].find((n) => fmt(voltage(base, n), 0) === v);
              const x =
                (ma * t * 2 ** n) /
                sid ** 2 /
                (grid.indexOf(parseInt(g) || 0) + 1);
              eq(fmt(x, 6), q.fields[j].rounded);
              return { label, x };
            });
          const expected = scores.sort((a, b) => a.x - b.x).map((r) => r.label);
          if (q.prompt.includes("highest to lowest")) expected.reverse();
          eq(q.fields.at(-1).rounded, expected.join(""));
          assert.notEqual(q.start, expected.join(""));
        } else {
          const [, a, b] = q.table;
          const n = [-2, -1, 0, 1, 2].find(
            (n) => +fmt(voltage(a[1], n), 0) === +b[1],
          );
          assert(Number.isInteger(n));
          const factor = (row) => grid.indexOf(parseInt(row[6]) || 0) + 1;
          eq(q.table[0][2], "mA");
          const multiplier = q.table[0][3] === "Time (ms)" ? 1000 : 1;
          const m = (a[2] * Number(a[3])) / multiplier;
          assert(m > 0 && a[3] / multiplier <= 5);
          if (id === "combined") eq((+b[3] * b[2]) / multiplier, b[4]);
          if (q.fields.length > 1) {
            const [loading, unknown] = q.fields;
            const product =
              b[2] === "?"
                ? (unknown.exact * b[3]) / multiplier
                : b[2] * unknown.exact;
            assert(Math.abs(product - loading.exact) < 1e-8);
          }
          const ratio =
            ((2 ** n * factor(a)) / factor(b)) *
            (parseInt(a[5]) / parseInt(b[5])) ** 2;
          if (id === "combined")
            eq(
              fmt(
                (+q.prompt.match(/(\d+) mR/)[1] * ratio * parseFloat(b[4])) / m,
                2,
              ),
              q.fields[0].rounded,
            );
          else
            eq(
              fmt(
                (m *
                  (q.prompt.includes("double")
                    ? 2
                    : q.prompt.includes("half")
                      ? 0.5
                      : 1)) /
                  ratio,
                1,
              ),
              q.fields[0].rounded,
            );
        }
      }
    }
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
for (const topic of Object.keys(topics)) {
  const [, controls, build] = lessons[topic];
  for (const edge of ["min", "value", "max"]) {
    const args = controls.map((c) =>
      c.items ? (edge === "max" ? c.items.length - 1 : c.value) : c[edge],
    );
    const [title, body, answer, scene] = build(...args);
    const svg = diagram({ topic, scene }, true);
    assert(svg.includes("<svg"));
    assert(!/NaN|undefined|Infinity/.test([title, body, answer, svg].join("")));
  }
}
assert.match(lessons.basic[2](3, 11)[2], /√121 = 11/);
assert.match(
  guidance({ topic: "basic", fields: [{}], prompt: "Find √121." }).hint,
  /10 × 10 = 100/,
);
console.log("All interactive lessons and square root help passed");
