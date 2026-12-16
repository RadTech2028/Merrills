import { badge } from "./scope.js";
import {bookmark} from "./personal.js?v=25";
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
      next();
    };
    row.append(button);
  }
  host.append(row);
}
export function session(host, pool, value, start, limit, card = false) {
  function choose() {
    const ready = pool.filter((item) => due(item, value, card));
    const later = pool.filter((item) => !due(item, value, card));
    const next = later.length
      ? new Date(
          Math.min(...later.map((item) => schedule(item, value, card).due)),
        )
      : null;
    host.innerHTML = `<h2>${ready.length} due or new</h2>
      <p>${pool.length} total${next ? " · Next review " + next.toLocaleString() : ""}</p>
      <div class="study-actions">${ready.length ? '<button class="primary" data-ready>Study due & new</button>' : ""}
      <button data-all>${limit && pool.length > limit ? "Random " + limit : "Study all"}</button></div>`;
    if (ready.length)
      host.querySelector("[data-ready]").onclick = () => start(ready, choose);
    host.querySelector("[data-all]").onclick = () => start(pool, choose);
  }
  choose();
}
export function flashcards(host, pool, esc, save, value, limit) {
  session(
    host,
    pool,
    value,
    (items, back) => {
      const deck = [...items];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      deck.splice(Math.min(limit || 100, 100));
      let index = 0;
      function show() {
        const item = deck[index];
        if (!item) {
          window.dispatchEvent(new Event("study-complete"));
          host.innerHTML =
            '<h2>Session complete</h2><button class="primary">Return to deck</button>';
          host.querySelector("button").onclick = back;
          return;
        }
        host.innerHTML = `<div class="row"><small>${esc(item.unit)} ${badge(item)}</small><small>${index + 1} / ${deck.length}</small></div>
        <button class="flip" aria-expanded="false"><strong>${esc(item.front)}</strong>
        ${item.image ? `<img src="${esc(item.image)}" alt="Card illustration">` : ""}
        <span class="${item.region ? "criteria-answer" : ""}">Show answer</span></button>`;
        bookmark(host.querySelector(".row"),item,"card",value,save);
        flag(host.querySelector(".row"), item, "card");
        window.dispatchEvent(new Event("card-view"));
        const flip = host.querySelector(".flip");
        flip.focus({ preventScroll: true });
        flip.onclick = () => {
          const reveal = flip.getAttribute("aria-expanded") === "false";
          flip.setAttribute("aria-expanded", String(reveal));
          flip.querySelector("span").textContent = reveal
            ? item.back
            : "Show answer";
          host.querySelector(".ratings")?.remove();
          if (reveal)
            rate(
              host,
              item,
              value,
              save,
              () => {
                index++;
                show();
              },
              true,
            );
        };
      }
      show();
    },
    limit,
    true,
  );
}
