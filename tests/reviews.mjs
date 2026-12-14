import assert from "node:assert/strict";
import { bounded, intervals } from "../intervals.js";
import { selectable } from "../quiz.js";
import { due } from "../review.js";
import { readFileSync } from "node:fs";
const load = (path) =>
  JSON.parse(readFileSync(new URL("../data/" + path, import.meta.url)));
const questions = load("banks.json").flatMap(load);
assert(questions.filter(selectable).length > 0);
assert(
  questions
    .filter(selectable)
    .every((q) => !["short-answer", "fill-in"].includes(q.type)),
);
assert.deepEqual(
  Object.values(intervals),
  [600000, 86400000, 259200000, 604800000],
);
const time = Date.now() - 8 * 86400000;
for (const [label, interval] of Object.entries(intervals)) {
  for (const invalid of [Number.MAX_VALUE, Infinity, null]) {
    const row = { time, value: { label, interval: invalid, due: invalid } };
    assert.equal(bounded(row).value.due, time + interval);
    assert(due({ id: "x" }, () => ({ cardRating: row }), true));
    assert(due({ id: "x" }, () => ({ practiceRating: row })));
  }
}
console.log(
  "Fixed intervals, overflow recovery and choice-only quizzes passed",
);
