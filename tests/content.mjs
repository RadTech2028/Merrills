import { guideView } from "../criteria.js";
import assert from "node:assert/strict";
import fs from "node:fs";
import { catalog } from "../catalog.js";
import { optionsFor, matchesAnswers, terms } from "../learning.js";
import { selectable } from "../quiz.js";
const data = (p) => JSON.parse(fs.readFileSync("data/" + p));
const courses = Object.fromEntries(
  data("classes.json").flatMap((c) => Object.entries(c[3])),
);
assert.deepEqual(
  terms.flatMap((t) => t[1]).sort(),
  Object.keys(courses).sort(),
);
const originals = catalog(data("banks.json").flatMap(data));
const variants = data("pre-practice.json");
for (const [id, v] of Object.entries(variants)) {
  assert.equal(originals.find((x) => x.id === id)?.course, "RAD 101", id);
  assert(
    Object.keys(v).every((k) =>
      ["answer", "choices", "question", "type"].includes(k),
    ),
  );
  assert(selectable(v), id);
}
for (const original of originals) {
  const q = { ...original, ...variants[original.id] };
  const { id, question, topic, unit, type, choices } = q;
  assert(
    question?.trim() &&
      topic?.trim() &&
      courses[q.course.slice(4)]?.split(",").includes(unit),
    id,
  );
  const keys = [q.answer].flat();
  assert(keys.length && keys.every((x) => x.trim()), id);
  if (!choices?.length) {
    assert(["short-answer", "fill-in"].includes(type), id);
    continue;
  }
  assert(
    ["multiple-select", "multiple-choice", "true-false"].includes(type),
    id,
  );
  assert(
    selectable(q) &&
      new Set(choices).size === choices.length &&
      choices.every((x) => x.trim()),
    id,
  );
  const options = optionsFor(q, () => 0.33);
  assert.deepEqual(new Set(options), new Set(choices));
  assert(matchesAnswers(q, type === "multiple-select" ? keys : [keys[0]]), id);
  for (const x of options)
    if (!keys.includes(x)) assert(!matchesAnswers(q, [x]), id);
}
const criteria = data("guides/evaluation-criteria.json"),
  media = data("media.json"),
  guides = data("guides/projections.json").parts.flatMap((p) =>
    p.views.map((v) => guideView(p, v, criteria)),
  );
for (const [id, reference] of Object.entries(data("references.json").shared)) {
  assert(guides.some(view => (view.mediaKey || view.id) === id), id);
  assert(["patient", "xray"].includes(reference.kind), id);
  assert(reference.caption?.trim(), id);
  assert(fs.existsSync("images/" + reference.file), reference.file);
}
for (const v of catalog(guides)) {
  if (v.competency)
    assert(
      data("competencies.json").some((r) => r.id === v.competency),
      v.id,
    );
  if (v.studyScope)
    assert(
      v.ir.length &&
        v.respiration &&
        v.collimation.length &&
        v.sourcePages.length,
      v.id,
    );
  assert(
    v.name &&
      v.position?.length &&
      v.cr?.angle &&
      v.cr?.target &&
      v.evaluation?.length &&
      v.purpose?.length,
    v.id,
  );
  for (const file of [
    media[v.mediaKey || v.id],
    v.images?.patient,
    v.images?.xray,
  ]
    .flat(2)
    .filter(Boolean)) {
    assert(fs.existsSync("images/" + file), file);
  }
}
console.log(
  originals.length,
  "bank questions,",
  Object.keys(variants).length,
  "PRE I alternatives,",
  guides.length,
  "guides verified",
);
