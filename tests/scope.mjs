import assert from "node:assert/strict";
import fs from "node:fs";
import { registry, standard, studyLibrary, badge } from "../scope.js";
import { recallCard } from "../study-text.js";
const read = (name) => JSON.parse(fs.readFileSync("data/" + name));
const banks = read("banks.json").flatMap(read);
const { parts } = read("guides/projections.json");
const cards = banks.map(recallCard).filter(Boolean);
const extra = banks.filter(registry);
assert.equal(extra.length, 26);
for (const q of banks) {
  if (q.course === "RAD 105") {
    assert.equal(
      registry(q),
      !q.classWritten && q.arrt2027Listed === true,
      q.id,
    );
    assert.equal(standard(q), q.studyScope !== "supplemental", q.id);
  }
  if (q.classWritten) assert.equal(badge(q), "", q.id);
}
assert(
  !registry({
    classWritten: true,
    arrt2027Listed: true,
    studyScope: "arrt-only",
  }),
);
assert(registry({ classWritten: false, arrt2027Listed: true }));
for (const on of [false, true]) {
  for (const extras of [false, true]) {
    const lib = studyLibrary(parts, banks, cards, on, extras);
    for (const [pool, source] of [
      [lib.choices, banks],
      [lib.deck, cards],
    ]) {
      assert.deepEqual(
        pool.map((q) => q.id),
        source
          .filter((q) => on || q.studyScope !== "arrt-only")
          .map((q) => q.id),
      );
      assert.equal(pool.filter(standard).some(registry), on);
    }
    const ids = lib.parts.flatMap((p) => p.views.map((v) => p.id + "/" + v.id));
    assert.equal(ids.includes("shoulder/lawrence-inferosuperior-axial"), on);
    assert(ids.includes("shoulder/lawrence-transthoracic-lateral"));
    assert.equal(ids.includes("chest/ap-oblique"), extras);
    assert.equal(ids.includes("chest/pa-oblique"), extras);
    assert(ids.includes("clavicle/pa-axial"));
    assert(ids.includes("chest/ap-axial"));
    assert(ids.includes("chest/lateral-decubitus"));
    assert.equal(ids.includes("scapula/ap-oblique"), extras);
  }
}
console.log(
  banks.length,
  "questions checked across ARRT and supplemental settings",
);
