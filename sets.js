import { shuffle, optionsFor } from "./learning.js?v=24";
import { showCard } from "./review.js?v=27";
import { showQuestion } from "./quiz.js?v=27";
import { local, keep, studyTools } from "./personal.js?v=27";
import { studyText } from "./study-text.js";

const labels = ["new", "learning", "review"];
export function createSet(pool, limit, classify, kind) {
  const rows = shuffle(pool).map((item) => ({
    id: item.id,
    kind: classify(item),
  }));
  // Finish relearning and due reviews before introducing new material.
  if (kind === "due")
    rows.sort(
      (a, b) =>
        Number(a.kind === "new") - Number(b.kind === "new") ||
        Number(b.kind === "learning") - Number(a.kind === "learning"),
    );
  return {
    token: crypto.randomUUID(),
    rows: rows.slice(0, Math.min(100, limit)),
    current: {},
  };
}
export function advance(set, rating, single = false) {
  const row = set.rows.shift();
  const { again, correct, selected } = set.current;
  row.first ??= { again, correct, selected };
  row.rating = rating.label;
  if (!single && rating.label === "Again") {
    row.kind = "learning";
    row.due = rating.due;
  } else row.kind = "done";
  set.rows.push(row);
  set.current = {};
}
export function selectNext(set, now = Date.now()) {
  // Keep a partially answered prompt fixed across reloads.
  if (set.current.started) return "ready";
  const remaining = set.rows.filter((r) => r.kind !== "done");
  if (!remaining.length) return "complete";
  const row =
    remaining.find((r) => r.due <= now) ||
    remaining.find((r) => !r.due) ||
    remaining[0];
  set.rows.splice(set.rows.indexOf(row), 1);
  set.rows.unshift(row);
  return row.due > now ? "waiting" : "ready";
}
const memory = new Map();
export function studySets({ main, mode, items, esc, save, value, state, uid }) {
  const cards = mode === "flashcards",
    title = cards ? "Flashcards" : "Practice questions";
  const key = "unfinished:v1:" + (uid || "guest") + ":" + mode;
  const library = new Map(items.map((i) => [i.id, i]));
  const classify = (item) => {
    const status = state(item, mode);
    return status === "new"
      ? "new"
      : status === "again"
        ? "learning"
        : "review";
  };
  function load() {
    const s = memory.get(key) || local(key, null);
    if (
      !s?.token ||
      !Array.isArray(s.rows) ||
      !s.rows.length ||
      s.rows.length > 100 ||
      !s.current ||
      !s.rows.every(
        (r) =>
          r && typeof r.id === "string" && [...labels, "done"].includes(r.kind),
      )
    )
      return null;
    return s;
  }
  function store(s) {
    if (keep(key, s)) {
      memory.delete(key);
      return true;
    }
    memory.set(key, s);
    return false;
  }
  function launch(pool, limit, kind) {
    if (
      load() &&
      !confirm(
        "Replace the unfinished set? Your saved answers and ratings will stay.",
      )
    )
      return;
    const s = createSet(pool, limit, classify, kind);
    store(s);
    location.hash = mode + "/session/" + s.token;
  }
  function offer() {
    const s = load();
    if (!s) return;
    const n = s.rows.filter((r) => r.kind === "done").length;
    main
      .querySelector("h1")
      .insertAdjacentHTML(
        "afterend",
        `<div class="resume-set panel"><strong>Unfinished set · ${n} of ${s.rows.length} complete</strong><a class="primary" href="#${mode}/session/${encodeURIComponent(s.token)}">Resume</a></div>`,
      );
  }
  function open(token, one) {
    const s = one ? createSet([one], 1, classify, "all") : load();
    const exit = `<a class="blue" href="#${mode}">← ${title}</a>`;
    if (!s || (!one && token !== s.token)) {
      main.innerHTML = exit + "<p>This set is no longer active.</p>";
      return;
    }
    if (s.rows.some((r) => !library.has(r.id))) {
      main.innerHTML =
        exit +
        "<p>Some items are hidden or unavailable. Check ARRT mode before resuming.</p>";
      return;
    }
    const size = s.rows.length;
    main.innerHTML = `<div id="study" class="study runner"><div class="row run-head"><strong>${title}</strong><a class="blue" href="#${mode}" id="pause">${one ? "Close" : "Pause & exit"}</a></div><div id="meter"></div><div id="prompt" class="panel"></div></div>`;
    const root = main.querySelector("#study"),
      host = root.querySelector("#prompt"),
      meter = root.querySelector("#meter");
    const persist = () => {
      if (one) return;
      if (!store(s)) {
        root.dataset.temporary = "true";
        root.querySelector("#pause").textContent = "Pause · tab only";
      } else delete root.dataset.temporary;
    };
    function finish() {
      if (!one) store(null);
      delete root.dataset.temporary;
      window.dispatchEvent(new Event("study-complete"));
      meter.replaceChildren();
      root.querySelector("#pause").textContent = "Done";
      const right = s.rows.filter((r) => r.first.correct).length;
      const missed = s.rows.filter((r) =>
        cards ? r.first.again : !r.first.correct,
      );
      host.innerHTML =
        `<div class="score"><small>Session complete</small><b>${cards ? size : Math.round((100 * right) / size) + "%"}</b><strong>${cards ? "Cards reviewed" : right + " of " + size + " correct on the first try"}</strong><div class="study-actions">${missed.length ? '<button id="missed">Review ' + missed.length + " again</button>" : ""}<button class="primary">Try again</button></div></div>` +
        s.rows
          .map((r) => {
            const item = library.get(r.id);
            const result = r.first;
            return `<section><small>${cards ? esc(r.rating) : result.correct ? "✓ Correct" : "✕ Incorrect"}</small><h3>${esc(cards ? item.front : studyText(item.question))}</h3>
          ${!cards && !result.correct ? `<p class="wrong">${esc(result.selected.join(", "))}</p>` : ""}
          <div class="right">${esc(cards ? item.back : [item.answer].flat().map(studyText).join(", "))}</div>
          ${!cards && item.explanation ? `<p>${esc(studyText(item.explanation))}</p>` : ""}</section>`;
          })
          .join("");
      host.querySelectorAll("section").forEach((el, i) => {
        const item = library.get(s.rows[i].id),
          kind = cards ? "card" : "question";
        studyTools(el, item, kind, value, save);
      });
      function restart(rows) {
        if (one) return open(null, one);
        launch(
          rows.map((r) => library.get(r.id)),
          rows.length,
          "all",
        );
      }
      host.querySelector(".primary").onclick = () => restart(s.rows);
      if (missed.length)
        host.querySelector("#missed").onclick = () => restart(missed);
    }
    function draw() {
      if (!root.isConnected) return;
      root.scrollTop = 0;
      window.scrollTo(0, 0);
      document.getElementById("page-scroll")?.scrollTo(0, 0);
      const status = selectNext(s);
      if (status === "complete") return finish();
      const row = s.rows[0],
        item = library.get(row.id),
        cur = s.current;
      const count = (k) => s.rows.filter((r) => r.kind === k).length;
      meter.innerHTML = `<div class="queue-counts" aria-live="polite">${labels.map((k) => `<b class="${k === row.kind ? "current" : ""}">${count(k)} ${k}</b>`).join("")}<span>${count("done")} / ${size} done</span></div><progress max="${size}" value="${count("done")}"></progress>`;
      if (status === "waiting") {
        persist();
        host.innerHTML = `<h2>Learning break</h2><p>Next review at ${new Date(row.due).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}. Pause and resume later, or review early.</p><button class="primary">Review now</button>`;
        host.querySelector("button").onclick = () => {
          cur.started = true;
          draw();
        };
        const wait = setTimeout(
          () => {
            if (s.current === cur && !cur.started && root.isConnected) draw();
          },
          row.due - Date.now() + 50,
        );
        host
          .querySelector("button")
          .addEventListener("click", () => clearTimeout(wait));
        return;
      }
      const next = (rating) => {
        if (cur !== s.current || !root.isConnected) return;
        cur.again = rating.label === "Again";
        advance(s, rating, !!one);
        draw();
      };
      const seen = cur.started;
      cur.started = true;
      if (cards) {
        showCard(host, item, esc, save, value, next, {
          seen,
          revealed: cur.revealed,
          reveal(on) {
            cur.revealed = on;
            persist();
          },
        });
      } else {
        cur.options ??= optionsFor(item);
        if (
          cur.options.length !== item.choices.length ||
          cur.options.some((c) => !item.choices.includes(c))
        ) {
          host.textContent =
            "This question changed. Start a fresh set to use the revised choices.";
          return;
        }
        showQuestion(host, item, esc, save, value, next, {
          progress: {
            options: cur.options,
            selected: cur.selected || [],
            submitted: cur.submitted,
            select(selected) {
              cur.selected = selected;
              persist();
            },
            submit(selected, correct) {
              Object.assign(cur, { selected, correct, submitted: true });
              persist();
            },
          },
        });
      }
      persist();
    }
    draw();
  }
  function single(id) {
    if (library.has(id)) return open(null, library.get(id));
    main.textContent = "This item is no longer available.";
  }
  return { classify, launch, open, offer, single };
}
