import assert from "node:assert/strict";
import { createSet, advance, selectNext } from "../sets.js";

const pool = Array.from({ length: 120 }, (_, id) => ({
  id,
  kind: id === 1 ? "learning" : id === 2 ? "review" : "new",
}));
const build = (n) => createSet(pool, n, (i) => i.kind, "due");
assert.equal(build(120).rows.length, 100);
const twenty = build(20);
assert.equal(new Set(twenty.rows.map((x) => x.id)).size, 20);
assert.deepEqual(
  twenty.rows.slice(0, 2).map((r) => r.kind),
  ["learning", "review"],
);
const s = build(2);
s.current = { started: true, selected: ["wrong"], correct: false, again: true };
advance(s, { label: "Again", due: 111 });
assert.equal(selectNext(s, 110), "ready");
assert.equal(s.rows[0].id, 2);
s.current = {
  started: true,
  selected: ["right"],
  correct: true,
  submitted: true,
};
const resumed = JSON.parse(JSON.stringify(s));
assert.equal(selectNext(resumed, 112), "ready");
assert.equal(resumed.rows[0].id, 2);
advance(resumed, { label: "Good" });
assert.equal(selectNext(resumed, 110), "waiting");
assert.equal(selectNext(resumed, 111), "ready");
assert.equal(resumed.rows[0].id, 1);
resumed.current = { started: true, selected: ["right"], correct: true };
advance(resumed, { label: "Good" });
assert.equal(selectNext(resumed, 112), "complete");
assert.equal(resumed.rows.filter((r) => r.first.correct).length, 1);
assert.deepEqual(resumed.rows.find((r) => r.id === 1).first.selected, [
  "wrong",
]);
console.log(
  "Study queues, resumption, learning delays and first attempts passed",
);
