import assert from "node:assert/strict";
import fs from "node:fs";
import {
  criteriaFor,
  guideView,
  criteriaAnswer,
  criteriaSearch,
  groupsFor,
} from "../criteria.js";
const read = (name) => fs.readFileSync("data/guides/" + name + ".json", "utf8");
const raw = read("evaluation-criteria"),
  data = JSON.parse(raw),
  records = data.records;
const views = JSON.parse(read("projections")).parts.flatMap((p) =>
  p.views.map((v) => guideView(p, v, data)),
);
const ids = views.map((v) => v.id);
assert.equal(ids.length, 130);
assert.equal(new Set(ids).size, ids.length);
assert.deepEqual(Object.keys(records).sort(), ids.sort());
// Check the source keys too, since JSON.parse silently accepts duplicate properties.
const rawKeys = Array.from(
  raw.matchAll(/"([^"\s]+\/[^"\s]+)"\s*:/g),
  (m) => m[1],
);
assert.deepEqual(rawKeys.sort(), ids);
for (const v of views) {
  const r = v.criteria;
  assert(r, v.id);
  assert.equal(
    r.status,
    v.id === "ankle/ap-stress"
      ? "method-description-only"
      : "source-checked-draft",
  );
  assert(
    r.sourcePages.length &&
      r.sourcePages.every((n) => Number.isInteger(n) && n > 0),
    v.id,
  );
  assert.equal(new Set(r.routine).size, r.routine.length);
  for (const key of r.routine) assert(Object.hasOwn(data.routine, key), v.id);
  if (/^(chest|abdomen)\//.test(v.id))
    assert(!r.routine.includes("detail"), v.id);
  for (const lines of [r.essential, r.complete]) {
    assert(
      lines.length && lines.every((x) => typeof x === "string" && x.trim()),
      v.id,
    );
    assert.deepEqual(
      groupsFor(v.id, lines)
        .flatMap((g) => g.slice(1))
        .sort(),
      lines.slice().sort(),
    );
    assert(
      lines.every((x) => criteriaSearch(v).includes(x)),
      v.id,
    );
  }
  assert.equal(r.essential.length, r.complete.length, v.id);
  assert.deepEqual(v.evaluation, [...r.complete, ...r.checks]);
  const back = criteriaAnswer(v);
  for (const s of [...v.evaluation, ...r.sourcePages])
    assert(back.includes(s), v.id);
}
const checks = {
  "chest/lateral": [
    /hila/i,
    /trachea/i,
    /foramina/i,
    /scoliosis/i,
    /posterior ribs/i,
  ],
  "knee/lateral": [
    /20–30°/,
    /medial condyle/i,
    /rotation toward IR/i,
    /cephalad CR/i,
    /fibular head/i,
  ],
  "ankle/lateral": [/fibula .*posterior half of tibia/i],
  "hand/pa": [/evenly spaced metacarpal heads|metacarpal heads evenly spaced/i],
  "pelvis-proximal-femora/ap": [
    /obturator foramina/i,
    /ischial spines/i,
    /symphysis/,
  ],
  "abdomen/ap-upright": [/diaphragm/i, /crosswise/i],
  "clavicle/pa-axial": [/two-thirds/],
  "clavicle/pa": [/lateral half/i],
};
for (const [id, patterns] of Object.entries(checks))
  for (const mode of ["essential", "complete"])
    for (const re of patterns)
      assert.match(records[id][mode].join(" "), re, id);
assert.match(
  criteriaAnswer(views.find((v) => v.id === "ankle/ap-stress")),
  /Method description only/,
);
assert.equal(criteriaFor(data, "missing"), null);
assert.deepEqual(
  guideView({ id: "a" }, { id: "b", evaluation: ["old"] }, data).evaluation,
  [],
);
console.log(
  "130 criteria joins, modes, source references, grouping, search and card content passed",
);

import { bindCriteria } from "../criteria.js";
const prefs = new Map();
globalThis.localStorage = {
  getItem: (k) => prefs.get(k),
  setItem: (k, v) => prefs.set(k, v),
};
function render(id) {
  const buttons = ["essential", "complete"].map((mode) => ({
    dataset: { mode },
    setAttribute(k, v) {
      this[k] = v;
    },
  }));
  const body = {};
  const host = { querySelectorAll: () => buttons, querySelector: () => body };
  bindCriteria(
    host,
    views.find((v) => v.id === id),
    String,
  );
  return { buttons, body, host };
}
const first = render("chest/lateral");
assert.equal(first.buttons[1]["aria-pressed"], "true");
assert.doesNotMatch(first.body.innerHTML, /<details>/);
assert.match(first.body.innerHTML, /side marker/);
first.buttons[0].onclick();
const next = render("knee/lateral");
assert.equal(next.buttons[0]["aria-pressed"], "true");
assert.match(next.body.innerHTML, /<details>/);
assert.match(next.body.innerHTML, /cephalad CR/);
assert.match(
  render("ankle/ap-stress").host.innerHTML,
  /Method description only/,
);
const missing = {};
bindCriteria(missing, { criteria: null }, String);
assert.match(missing.textContent, /unavailable/);
for (const id of ["toes/ap", "foot/ap"])
  assert.match(render(id).body.innerHTML, /Axial comparison/);
for (const id of ["toes/ap-axial", "foot/ap-axial"])
  assert.doesNotMatch(render(id).body.innerHTML, /Axial comparison/);
for (const id of ["robert", "long-and-rafert", "lewis"])
  assert.match(
    records["first-cmc-joint/" + id].complete.join(" "),
    /Convex base/,
  );
for (const id of ["soft-tissue-neck/ap", "soft-tissue-neck/lateral"])
  assert(records[id].routine.includes("detail"));
console.log("Criteria preference, fallback and shared-page variants passed");
