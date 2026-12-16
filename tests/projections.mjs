import assert from "node:assert/strict";
import fs from "node:fs";
import { makeQuestions } from "../drill.js";
import { matchesAnswers } from "../learning.js";
const read = (name) =>
  JSON.parse(fs.readFileSync("data/guides/" + name + ".json"));
const bank = read("quiz");
assert.deepEqual(
  Object.keys(bank).sort(),
  Object.keys(read("evaluation-criteria").records).sort(),
);
let total = 0;
for (const [id, entry] of Object.entries(bank)) {
  assert(
    entry.pairs.length >= 2 && entry.pairs.every((p) => p.length === 2),
    id,
  );
  for (let i = 0; i < 20; i++) {
    const qs = makeQuestions({ id }, entry);
    if (!i) total += qs.length;
    for (const q of qs) {
      assert(
        q.choices.every((s) => s.trim()) &&
          new Set(q.choices).size === q.choices.length,
        id,
      );
      assert(matchesAnswers(q, [q.answer].flat().reverse()), id);
      assert(!matchesAnswers(q, []));
      assert(
        !matchesAnswers(
          q,
          q.choices.filter((x) => ![q.answer].flat().includes(x)),
        ),
        id,
      );
    }
  }
}
assert.equal(bank["hip/danelius-miller"].cr[0], "Femoral neck");
console.log(
  total,
  "projection quiz prompts across",
  Object.keys(bank).length,
  "guides passed",
);
