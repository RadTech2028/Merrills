import { badge } from "./scope.js";
import { shuffle, matchesAnswers } from "./learning.js?v=24";
let bank;
export function makeQuestions(v, entry) {
  const pairs = shuffle(entry.pairs),
    good = pairs.map((p) => p[0]),
    bad = pairs.map((p) => p[1]);
  function item(question, choices, answer) {
    return {
      v,
      question,
      choices: shuffle(choices),
      answer,
      type: Array.isArray(answer) ? "multiple-select" : "multiple-choice",
    };
  }
  const result = [
    item(
      "Which findings belong on a correctly positioned image? Select all that apply.",
      [...good, ...bad].slice(0, good.length + 2),
      good,
    ),
    item(
      "Which finding does NOT meet the guide criteria?",
      [...good.slice(0, 2), bad[0]],
      bad[0],
    ),
    item("Which finding is expected?", [good[1], ...bad.slice(0, 2)], good[1]),
  ];
  if (entry.cr)
    result.push(
      item(
        "What is the CR target or centering landmark?",
        entry.cr,
        entry.cr[0],
      ),
    );
  for (const [prompt, ...choices] of entry.errors || [])
    result.push(item(prompt, choices, choices[0]));
  return shuffle(result);
}
export async function drill(host, views, start, save, esc, single, value) {
  try {
    bank ??= await fetch("data/guides/quiz.json", { cache: "no-cache" }).then(
      (r) => {
        if (!r.ok) throw Error();
        return r.json();
      },
    );
  } catch {
    host.textContent = "Quiz unavailable. Reload to retry.";
    return;
  }
  if (!host.isConnected) return;
  const available = views.filter((v) => bank[v.id] && v.criteria);
  const sections = [...new Set(available.map((v) => v.part.region))];
  const label = (v) => esc(v.part.name + " · " + v.name);
  host.innerHTML = `<label>Study set<select><option value="">All projections</option>${available.includes(start) ? `<option value="one" ${single ? "selected" : ""}>${label(start)}</option>` : ""}${sections.map((s) => `<option>${esc(s)}</option>`).join("")}</select></label><div class="quiz-round"></div>`;
  const select = host.querySelector("select"),
    round = host.querySelector(".quiz-round");
  function begin() {
    const pool = shuffle(
      available.filter(
        (v) =>
          !select.value ||
          (select.value === "one"
            ? v === start
            : v.part.region === select.value),
      ),
    );
    const sets = pool.map((v) => makeQuestions(v, bank[v.id]));
    const questions = [];
    while (questions.length < 10 && sets.some((a) => a.length))
      for (const set of sets)
        if (set.length && questions.length < 10) questions.push(set.pop());
    const results = [];
    function show() {
      const q = questions[results.length];
      if (!q) {
        round.innerHTML =
          `<h2>${results.filter(Boolean).length} of ${results.length} correct</h2><button class="primary">Practice again</button>` +
          questions
            .map(
              (x, i) =>
                `<div class="panel pad"><strong>${results[i] ? "Correct" : "Review"} · <a class="blue" href="#guides/${x.v.id}">${label(x.v)} ${badge(x.v)}</a></strong><p>${esc(x.question)}</p>${esc([x.answer].flat().join(" · "))}</div>`,
            )
            .join("");
        round.querySelector("button").onclick = begin;
        return;
      }
      round.innerHTML = `<p>${results.length + 1} of ${questions.length}</p><div class="row"><h2>${label(q.v)} ${badge(q.v)}</h2><button class="save-item" type="button"></button></div><p>${esc(q.question)}</p><form>${q.choices.map((s, i) => `<label class="item option"><input type="${q.type === "multiple-select" ? "checkbox" : "radio"}" name="choice" value="${i}">${esc(s)}</label>`).join("")}<button class="primary" disabled>Check answer</button></form><div role="status"></div>`;
      const star = round.querySelector(".save-item"),
        key = "star:" + q.v.id;
      function refresh() {
        star.textContent = value(key) ? "Guide bookmarked" : "Bookmark guide";
        star.setAttribute("aria-pressed", String(!!value(key)));
      }
      star.onclick = () => {
        save(key, !value(key));
        refresh();
      };
      refresh();
      const form = round.querySelector("form"),
        button = form.querySelector("button");
      form.onchange = () => (button.disabled = !form.querySelector(":checked"));
      form.onsubmit = (e) => {
        e.preventDefault();
        if (button.disabled || !form.isConnected) return;
        button.disabled = true;
        button.remove();
        const submitted = new FormData(form)
          .getAll("choice")
          .map((i) => q.choices[i]);
        const ok = matchesAnswers(q, submitted);
        results.push(ok);
        save("answer:" + crypto.randomUUID(), {
          id: q.v.id,
          mode: "criteria",
          correct: ok,
        });
        for (const input of form.querySelectorAll("input")) {
          input.disabled = true;
          if ([q.answer].flat().includes(q.choices[input.value]))
            input.parentElement.classList.add("right");
          else if (input.checked) input.parentElement.classList.add("wrong");
        }
        const feedback = round.querySelector("[role=status]");
        feedback.innerHTML = `<p><strong class="${ok ? "right" : "wrong"}">${ok ? "Correct" : "Incorrect"}</strong> · ${esc([q.answer].flat().join(" · "))}</p><div class="study-actions"><button class="primary">${questions.length === results.length ? "Results" : "Next"}</button><a class="blue" href="#guides/${q.v.id}">Open guide</a></div>`;
        feedback.querySelector("button").onclick = () => {
          show();
          host.scrollIntoView({ block: "nearest" });
        };
      };
    }
    show();
  }
  select.onchange = begin;
  begin();
}
