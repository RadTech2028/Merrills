import assert from "node:assert/strict";
import { optionsFor, matchesAnswers, termIndex, terms } from "../learning.js";
for (const y of [2028, 2032, 2042]) {
  for (const [i, [d, m]] of [
    [2, 9],
    [1, 1],
    [1, 6],
    [1, 9],
    [0, 2],
    [0, 6],
  ].entries())
    assert.equal(termIndex({ year: y }, new Date(y - d, m, 1)), i);
}
assert.deepEqual(terms[1][1], ["102", "104", "106", "108", "111"]);
const q = {
  choices: ["red", "green", "blue"],
  answer: ["red", "blue"],
  type: "multiple-select",
};
assert.deepEqual(
  optionsFor(q, () => 0),
  ["green", "blue", "red"],
);
assert(matchesAnswers(q, ["blue", "red"]));
assert(!matchesAnswers(q, ["red"]));
assert(!matchesAnswers(q, ["red", "red"]));
for (const x of [
  "All of the above",
  "None of the above",
  "Both A and B",
  "A and C only",
]) {
  const choices = [...q.choices, x];
  assert.deepEqual(
    optionsFor({ choices }, () => 0),
    choices,
  );
}
assert.deepEqual(optionsFor({ choices: ["False", "True"] }), ["True", "False"]);
assert.equal(termIndex({}), -1);
assert.equal(termIndex({ stage: "Senior" }, new Date(2037, 1, 1)), 4);
console.log("Terms, answer ordering and grading passed");
for (const [month, day, index] of [
  [11, 15, 0],
  [11, 16, 1],
  [4, 23, 1],
  [4, 24, 2],
  [7, 19, 2],
  [7, 20, 3],
  [11, 16, 4],
]) {
  assert.equal(
    termIndex(
      { year: 2028 },
      new Date(index <= 1 && month === 11 ? 2026 : 2027, month, day),
    ),
    index,
  );
}
