import assert from "node:assert/strict";
import { bookmark } from "../personal.js";
import { quiz } from "../quiz.js";

// Exercise the actual result handlers, including the transition out of exam mode.
const rows = new Map(),
  save = (id, v) => rows.set(id, v),
  value = (id) => rows.get(id);
const node = () => ({
  buttons: [],
  append(b) {
    this.buttons.push(b);
  },
  setAttribute(k, v) {
    this[k] = v;
  },
  prepend(b) {
    this.button = b;
  },
  scrollIntoView() {},
});
globalThis.document = { createElement: node };
globalThis.window = { dispatchEvent() {} };
globalThis.FormData = class {
  getAll() {
    return ["wrong"];
  }
};
const q = {
  id: "q",
  question: "Test",
  choices: ["right", "wrong"],
  answer: "right",
};
for (const exam of [true, false]) {
  const form = {
    isConnected: true,
    querySelector: () => ({ remove() {} }),
    querySelectorAll: () => [],
    insertAdjacentHTML() {},
  };
  const result = node(),
    rating = node();
  const host = {
    ...node(),
    querySelectorAll: () => [result],
    querySelector: (s) =>
      s === "form" ? form : s === ".ratings" ? rating : node(),
    append(r) {
      this.rating = r;
    },
  };
  quiz(host, [q], exam, String, save, value, 1);
  assert.equal(!!host.button, !exam);
  if (!exam) host.button.onclick();
  form.onsubmit({ preventDefault() {}, target: form });
  if (!exam) {
    assert.equal(host.button["aria-pressed"], "false");
    host.rating.isConnected = true;
    host.rating.remove = () => {};
    host.rating.buttons[0].onclick();
  }
  assert.equal(result.button["aria-pressed"], "false");
  result.button.onclick();
  assert.equal(value("star:question:q"), true);
}
const card = node();
bookmark(card, q, "card", value, save);
card.button.onclick();
assert.deepEqual(
  [...rows.keys()].filter((k) => k.startsWith("star:")),
  ["star:question:q", "star:card:q"],
);
assert.equal([...rows.keys()].filter((k) => k.startsWith("answer:")).length, 2);
console.log("Exam, practice and card bookmark transitions passed");
