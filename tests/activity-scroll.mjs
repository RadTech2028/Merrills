import assert from "node:assert/strict";
import { trackActivity } from "../activity.js";

const events = {};
const listen = (name, fn, options) => { events[name] = {fn, options}; };
let now = 0, timer, screen = "#drill .quiz-round form", log;
globalThis.localStorage = {getItem: () => "device", setItem() {}};
globalThis.window = {addEventListener: listen};
globalThis.document = {
  addEventListener: listen, hasFocus: () => true,
  querySelector: selector => selector.split(", ").includes(screen),
};
globalThis.setInterval = fn => { timer = fn; };
Date.now = () => now;
const flush = trackActivity(() => log, (_, value) => { log = value; });
const advance = seconds => {
  for (let s = 0; s < seconds; s += 10) { now += 10000; timer(); }
  flush();
};
assert.equal(events.scroll.options.capture, true);
timer();
for (let n = 0; n < 8; n++) {
  advance(30);
  events.scroll.fn({target: {id: "page-scroll"}});
}
assert.equal(log.ms, 240000);
advance(150);
events.scroll.fn({target: {id: "navigation"}});
advance(60);
assert.equal(log.ms, 420000);
screen = "#study .flip";
events["card-view"].fn();
events.pointerdown.fn();
advance(10);
events["card-rated"].fn();
document.hidden = true;
events.visibilitychange.fn();
advance(30);
assert.deepEqual([log.ms, log.cards, log.rated], [430000, 1, 1]);
document.hidden = false;
screen = "dialog[open]";
events.focus.fn();
advance(30);
assert.equal(log.ms, 430000);
console.log("Projection time, tablet scroll, idle cutoff and card activity passed");
