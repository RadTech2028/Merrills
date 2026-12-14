import assert from "node:assert/strict";
import { status } from "../mastery.js";
import { seniorDate, promote } from "../year.js";
import { validate } from "../manager.js";
const now = Date.now();
const rated = (label) => ({
  time: now - 100,
  value: { label, due: now + 100 },
});
assert.equal(status(null, null, now), "new");
for (const [label, key] of Object.entries({
  Again: "again",
  Hard: "hard",
  Good: "good",
  Easy: "good",
})) {
  assert.equal(status(rated(label), null, now), key);
}
assert.equal(status(rated("Good"), null, now + 101), "due");
assert.equal(
  status(rated("Good"), { time: now - 200, value: { correct: false } }, now),
  "again",
);
assert.equal(
  status({ ...rated("Easy"), time: now - 15 * 86400000 }, null, now),
  "due",
);
const profile = {
  stage: "Junior",
  year: "2028",
  rotations: [{ term: "Clinical II" }, { term: "Clinical IV" }],
};
assert.equal(seniorDate(profile, now), new Date(2027, 8, 1).getTime());
assert.equal(
  seniorDate({}, new Date(2026, 11, 14)),
  new Date(2027, 8, 1).getTime(),
);
const senior = promote(profile, now);
assert.equal(senior.oldSites[0].term, "Clinical II");
assert.equal(senior.rotations[0].term, "Clinical IV");
assert.equal(senior.lockedBefore, now);
const card = { id: "a", front: "Q", back: "A" };
const result = validate(
  [card, { ...card, back: "" }],
  [card, { id: "b" }],
  "Flashcards",
);
assert.equal(result.issues.length, 2);
assert.deepEqual(result.missing, ["b"]);
console.log("Mastery, promotion and comparison passed");
