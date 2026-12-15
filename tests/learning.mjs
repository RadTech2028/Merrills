import assert from "node:assert/strict";
import {
  optionsFor,
  matchesAnswers,
  dailyPool,
  termIndex,
  terms,
} from "../learning.js";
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
const pool = Array.from({ length: 30 }, (_, i) => ({
  id: String(i),
  course: i < 10 ? "RAD 102" : "RAD 101",
  question: "Prompt " + i,
}));
const state = (q) => (q.id < 10 ? "new" : q.id < 20 ? "again" : "good");
const select = () => dailyPool(pool, ["102"], state, "date");
assert.deepEqual(select(), select());
assert.deepEqual(
  ["new", "again", "good"].map(
    (s) => select().filter((q) => state(q) === s).length,
  ),
  [5, 3, 2],
);
assert.equal(
  dailyPool([...pool.slice(0, 3), pool[0]], [], state, "x").length,
  3,
);
console.log("Terms, answer ordering, grading and daily selection passed");
import { gradeSummary, required } from "../grades.js";
const exam = { score: "", max: 100, what: "" };
const groups = [
  { weight: 60, rows: [{ score: 90, max: 100 }] },
  { weight: 40, rows: [exam] },
];
assert.equal(gradeSummary(groups).percent, 90);
assert.equal(required(groups, exam, 86), 80);
exam.what = 80;
assert.equal(gradeSummary(groups, true).percent, 86);
exam.score = 0;
assert.equal(gradeSummary(groups).percent, 54);
groups[1].weight = 30;
assert.equal(required(groups, exam, 80), null);
assert(gradeSummary([{ weight: 100, rows: [{ score: 10, max: 0 }] }]).error);
console.log("Weighted grades, zero, forecasts and required marks passed");
import { dailySession } from "../personal.js";
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k),
  setItem: (k, v) => store.set(k, v),
};
const eligible = pool.map((item) => ({ ...item, choices: ["yes", "no"] }));
const resume = (user = "a", pool = eligible) =>
  dailySession(user, "101", pool, [], state);
const start = resume();
assert(start.items.every((x) => x.course === "RAD 101"));
start.session.answers.push(["yes"]);
start.store();
assert.deepEqual(resume().session, start.session);
assert.equal(resume("b").session.answers.length, 0);
assert.equal(
  resume(
    "a",
    eligible.filter((x) => x.id !== start.session.ids[0]),
  ).session.answers.length,
  0,
);
assert.equal(resume("a", []).items.length, 0);
assert.equal(
  dailyPool([pool[0], { ...pool[0], id: "different" }], [], state, "date")
    .length,
  1,
);
assert.equal(termIndex({}), -1);
assert.equal(termIndex({ stage: "Senior" }, new Date(2037, 1, 1)), 4);
assert.equal(
  gradeSummary([
    {
      weight: 100,
      rows: [
        { score: 0, max: 20 },
        { score: "", max: 20 },
        { score: 60, max: 80 },
      ],
    },
  ]).percent,
  60,
);
console.log(
  "Daily resume, account separation, replacement and point weighting passed",
);
