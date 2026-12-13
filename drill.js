// Only contrast terms with an explicit alternative. Never infer a wrong
// answer from its absence in a different projection's notes.
const contrasts = [
  ["greater tubercle", "lesser tubercle"],
  ["greater trochanter", "lesser trochanter"],
  ["greater trochanters", "lesser trochanters"],
  ["medial", "lateral"],
  ["anterior", "posterior"],
  ["superimposed", "separated"],
  ["open", "closed"],
  ["convex", "concave"],
  ["symmetric", "asymmetric"],
  ["above", "below"],
  ["visible", "obscured"],
  ["included", "excluded"],
  ["centered", "off-center"],
  ["ulnar deviation", "radial deviation"],
  ["elevated", "dependent"],
  ["slight", "complete"],
  ["equal", "unequal"],
  ["without rotation", "with rotation"],
  ["partial", "complete"],
  ["unrotated", "rotated"],
  ["overlaps", "clears"],
  ["no rotation", "marked rotation"],
  ["not rotated", "rotated"],
  ["free of", "obscured by"],
  ["clear of", "obscured by"],
  ["in profile", "out of profile"],
  ["demonstrated", "obscured"],
  ["with weights", "without weights"],
  ["entire", "partial"],
  ["maximum", "minimum"],
  ["adjacent to", "far from"],
  ["partly", "completely"],
  ["undistorted", "distorted"],
  ["foreshortened", "elongated"],
  ["without leg overlap", "with leg overlap"],
  ["no adjacent-digit overlap", "adjacent-digit overlap"],
  ["no overlap", "complete overlap"],
  ["slightly overlap", "fully overlap"],
  ["overlap ulna", "clear ulna"],
  ["normal", "absent"],
  ["moderate", "absent"],
  ["carpals, distal", "carpals, proximal"],
  ["overlap at glenoid", "separation at glenoid"],
  ["forefoot/hindfoot", "forefoot only"],
  ["joint and full", "joint and partial"],
  ["full neck", "partial neck"],
  ["in lateral profile", "out of lateral profile"],
  ["aligned with", "offset from"],
];
function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function criteria(v) {
  const lines = v.evaluation
    .flatMap((line) => line.split("; "))
    .map(
      (line) => line[0].toUpperCase() + line.slice(1).replace(/\.$/, "") + ".",
    );
  if (v.id === "shoulder/ap-external-rotation") {
    lines.splice(
      0,
      1,
      "The greater tubercle is in profile on the lateral aspect.",
      "The humeral head is in profile.",
    );
  }
  return lines.map((text) => {
    const blanks = [];
    for (const pair of contrasts) {
      for (const word of pair) {
        if (
          /^(medial|lateral)$/i.test(word) &&
          /medial\/lateral|lateral profile|medial\/intermediate/i.test(text)
        )
          continue;
        if (
          /^(anterior|posterior)$/i.test(word) &&
          /iliopubic|ilioischial/i.test(text)
        )
          continue;
        if (word === "normal" && !/^Normal/.test(text)) continue;
        const match = new RegExp("\\b" + word + "\\b", "i").exec(text);
        if (
          !match ||
          blanks.some(
            (b) =>
              b.index < match.index + word.length &&
              match.index < b.index + b.answer.length,
          )
        )
          continue;
        const other = pair.find((w) => w !== word);
        const alternative =
          match.index === 0 ? other[0].toUpperCase() + other.slice(1) : other;
        let answer = match[0],
          replacement = alternative;
        const common = word.endsWith(" tubercle")
          ? " tubercle"
          : word.endsWith(" deviation")
            ? " deviation"
            : "";
        if (common) {
          answer = answer.slice(0, -common.length);
          replacement = alternative.slice(0, -common.length);
        }
        blanks.push({ index: match.index, answer, alternative: replacement });
      }
    }
    return { text, blanks };
  });
}
export function drill(host, views, start, save, esc, flash = false) {
  let current = start,
    mode = flash ? "cards" : "terms",
    scope = current.part.id;
  let deck = [],
    scores = [];
  const names = {
    terms: "Fill the gaps",
    all: "Select all",
    odd: "Find the exception",
    cards: "Flashcards",
  };
  function reset() {
    scores = [];
    deck = shuffled(
      views.filter((v) => v !== current && (!scope || v.part.id === scope)),
    );
    show();
  }
  function show() {
    const v = current;
    const lines = criteria(v);
    const option = (id, name, selected) =>
      `<option value="${id}" ${selected ? "selected" : ""}>${esc(name)}</option>`;
    const parts = [...new Set(views.map((x) => x.part))];
    host.innerHTML = `<div class="filters"><label>Study set<select id="set">${option("", "All projections", !scope)}${parts.map((p) => option(p.id, p.name, p.id === scope)).join("")}</select></label><label>Format<select id="format">${Object.entries(
      names,
    )
      .map(([id, name]) => option(id, name, id === mode))
      .join("")}</select></label></div>
 <p>Projection ${scores.length + 1} of ${scores.length + deck.length + 1}</p><h2>${esc(v.part.name)} · ${esc(v.name)}</h2><form></form><div role="status"></div>`;
    host.querySelector("#set").onchange = (e) => {
      scope = e.target.value;
      current = views.find((x) => x.part.id === scope) || shuffled(views)[0];
      reset();
    };
    host.querySelector("#format").onchange = (e) => {
      mode = e.target.value;
      reset();
    };
    const form = host.querySelector("form");
    const feedback = host.querySelector("[role=status]");
    const inputs = [];
    const expected = [];
    function next() {
      if (deck.length) {
        current = deck.pop();
        show();
      } else {
        host.innerHTML = `<h2>Set complete</h2><p>${scores.filter(Boolean).length} of ${scores.length} projections correct</p><button class="primary">Review again</button>`;
        host.querySelector("button").onclick = reset;
      }
      host.scrollIntoView({ block: "start" });
    }
    function grade(results) {
      const correct = results.every(Boolean);
      scores.push(correct);
      save("answer:" + crypto.randomUUID(), { id: v.id, mode, correct });
      form
        .querySelectorAll("input,select")
        .forEach((input) => (input.disabled = true));
      form.querySelector("button").remove();
      feedback.innerHTML = `<span class="grade-summary">${correct ? "All correct" : results.filter((ok) => !ok).length === 1 ? "1 correction" : results.filter((ok) => !ok).length + " corrections"}</span><button class="primary">${deck.length ? "Next projection" : "See results"}</button>`;
      feedback.querySelector("button").onclick = next;
    }
    if (mode === "cards") {
      form.innerHTML =
        '<p>Recall the evaluation criteria.</p><button class="primary">Reveal criteria</button>';
      form.onsubmit = (e) => {
        e.preventDefault();
        form.innerHTML = `<ul>${lines.map((l) => `<li>${esc(l.text)}</li>`).join("")}</ul><div class="row"><button type="button">Study again</button><button type="button" class="primary">Got it</button></div>`;
        form.querySelectorAll("button").forEach(
          (b, i) =>
            (b.onclick = () => {
              save("card:" + v.id, !!i);
              if (!i) deck.unshift(v);
              else scores.push(true);
              next();
            }),
        );
      };
      return;
    }
    if (mode === "terms") {
      form.innerHTML = "<p>Complete each evaluation criterion.</p>";
      for (const line of lines) {
        const targets = line.blanks
          .slice(0, 2)
          .sort((a, b) => a.index - b.index);
        if (!targets.length) continue;
        const row = document.createElement("p");
        let cursor = 0;
        for (const blank of targets) {
          row.append(line.text.slice(cursor, blank.index));
          const select = document.createElement("select");
          select.required = true;
          select.setAttribute(
            "aria-label",
            "Missing term " + (inputs.length + 1),
          );
          select.add(new Option("Choose…", ""));
          for (const term of shuffled([blank.answer, blank.alternative]))
            select.add(new Option(term, term));
          inputs.push(select);
          expected.push(blank.answer);
          row.append(select);
          cursor = blank.index + blank.answer.length;
        }
        row.append(line.text.slice(cursor));
        form.append(row);
      }
    } else {
      const odd = mode === "odd";
      const candidates = shuffled(lines.filter((l) => l.blanks.length));
      const incorrect = candidates.slice(0, odd ? 1 : 2).map((line) => {
        const b = line.blanks[0];
        return (
          line.text.slice(0, b.index) +
          b.alternative +
          line.text.slice(b.index + b.answer.length)
        );
      });
      const choices = shuffled([...lines.map((l) => l.text), ...incorrect]);
      form.innerHTML = odd
        ? "<p>Which statement does not belong?</p>"
        : "<p>Select all correct evaluation criteria.</p>";
      for (const label of choices) {
        const row = document.createElement("label");
        row.className = "item";
        const input = document.createElement("input");
        input.type = odd ? "radio" : "checkbox";
        input.name = "choice";
        input.required = odd;
        inputs.push(input);
        expected.push(odd === incorrect.includes(label));
        row.append(input, label);
        form.append(row);
      }
    }
    const submit = document.createElement("button");
    submit.className = "primary";
    submit.textContent = "Check answer";
    form.append(submit);
    form.onsubmit = (e) => {
      e.preventDefault();
      if (mode === "all" && !inputs.some((i) => i.checked)) {
        feedback.textContent = "Choose at least one statement.";
        return;
      }
      // Score the entire group before changing a radio selection.
      const terms = mode === "terms";
      const answers = inputs.map((input) =>
        terms ? input.value : input.checked,
      );
      const results = answers.map((answer, i) => answer === expected[i]);
      inputs.forEach((input, i) => {
        const correct = results[i];
        const mark = document.createElement("span");
        mark.className = "grade-mark";
        mark.textContent = correct ? "✓" : "✕";
        const state = correct ? "matched" : "missed";
        if (terms) {
          const wrap = document.createElement("span");
          wrap.className = "graded-term " + state;
          input.replaceWith(wrap);
          wrap.append(input, mark);
          input.value = expected[i];
          if (!correct) {
            const original = document.createElement("del");
            original.textContent = answers[i];
            wrap.prepend(original);
          }
          input.setAttribute(
            "aria-label",
            correct ? "Correct answer" : "Corrected from " + answers[i],
          );
        } else {
          input.checked = expected[i];
          const row = input.parentElement;
          // Leave correctly rejected distractors neutral.
          if (correct && !expected[i]) return;
          row.classList.add(state);
          mark.textContent = correct
            ? "✓"
            : expected[i]
              ? "✕ Missed"
              : "✕ Your choice";
          row.append(mark);
        }
      });
      grade(results);
    };
  }
  reset();
}
