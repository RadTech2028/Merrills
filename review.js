import { badge } from "./scope.js";
import { bookmark } from "./personal.js?v=25";
import { flag } from "./flags.js";
import { bounded, intervals } from "./intervals.js";
// Preserve legacy records and keep new card and practice ratings separate.
const day = 86400000;
const key = (item) => "review:" + item.id;
function schedule(item, value, card) {
  const saved = value(key(item));
  const row = card ? saved?.cardRating : saved?.practiceRating;
  if (row) return bounded(row)?.value;
  return !!saved?.cardSeen === card ? saved : null;
}
export function due(item, value, card = false) {
  return !(schedule(item, value, card)?.due > Date.now());
}
export function rate(host, item, value, save, next, card = false) {
  const choices = Object.entries(intervals);
  let submitted = false;
  const row = document.createElement("div");
  row.className = "ratings";
  for (const [label, interval] of choices) {
    const button = document.createElement("button");
    button.innerHTML =
      label +
      "<small>" +
      (interval < day ? "10 min" : interval / day + "d") +
      "</small>";
    button.onclick = () => {
      if (submitted || !row.isConnected) return;
      submitted = true;
      row.remove();
      const previous = value(key(item)) || {};
      const rating = { interval, due: Date.now() + interval, label };
      const channel = card ? "cardRating" : "practiceRating";
      save(key(item), {
        ...previous,
        ...rating,
        cardSeen: card || !!previous.cardSeen,
        [channel]: { time: Date.now(), value: rating },
      });

      if (card) window.dispatchEvent(new Event("card-rated"));
      next(rating);
    };
    row.append(button);
  }
  host.append(row);
}
export function session(host, pool, value, start, limit, card, classify) {
  const ready = [],
    fresh = [],
    reviews = [];
  const counts = { new: 0, learning: 0, review: 0 };
  let earliest = Infinity;
  const now = Date.now();
  for (const item of pool) {
    const time = schedule(item, value, card)?.due;
    if (time > now) {
      earliest = Math.min(earliest, time);
      continue;
    }
    const kind = classify(item);
    counts[kind]++;
    ready.push(item);
    (kind === "new" ? fresh : reviews).push(item);
  }
  const next = Number.isFinite(earliest) ? new Date(earliest) : null;
  const mixed = fresh.length && reviews.length;
  const label = mixed ? "due & new" : fresh.length ? "new" : "due";
  host.innerHTML = `<div class="queue-counts"><b>${counts.new} New</b><b>${counts.learning} Learning</b><b>${counts.review} Review</b></div>
      <p>${pool.length} total${next ? " · Next review " + next.toLocaleString() : ""}</p>
      <div class="study-actions">${ready.length ? `<button class="primary" data-ready>Study ${Math.min(limit, ready.length)} ${label}</button>` : ""}
      ${mixed ? `<button data-new>New only · ${Math.min(limit, fresh.length)}</button><button data-review>Review only · ${Math.min(limit, reviews.length)}</button>` : ""}
      <button data-all>${limit && pool.length > limit ? "Random " + limit : "Study all"}</button></div>`;
  if (mixed) {
    host.querySelector("[data-new]").onclick = () => start(fresh, "due");
    host.querySelector("[data-review]").onclick = () => start(reviews, "due");
  }
  if (ready.length)
    host.querySelector("[data-ready]").onclick = () => start(ready, "due");
  host.querySelector("[data-all]").onclick = () => start(pool, "all");
}

export function showCard(host, item, esc, save, value, next, progress) {
  host.innerHTML = `<div class="row"><small>${esc(item.unit)} ${badge(item)}</small></div>
        <button class="flip" aria-expanded="false"><strong>${esc(item.front)}</strong>
        ${item.image ? `<img src="${esc(item.image)}" alt="Card illustration">` : ""}
        <span class="${item.region ? "criteria-answer" : ""}">Show answer</span></button>`;
  bookmark(host.querySelector(".row"), item, "card", value, save);
  flag(host.querySelector(".row"), item, "card");
  if (!progress?.seen) window.dispatchEvent(new Event("card-view"));
  const flip = host.querySelector(".flip");
  flip.focus({ preventScroll: true });
  flip.onclick = () => {
    const reveal = flip.getAttribute("aria-expanded") === "false";
    progress?.reveal(reveal);
    flip.setAttribute("aria-expanded", String(reveal));
    flip.querySelector("span").textContent = reveal ? item.back : "Show answer";
    host.querySelector(".ratings")?.remove();
    if (reveal) rate(host, item, value, save, next, true);
  };
  if (progress?.revealed) flip.click();
}
