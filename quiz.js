import { matchesAnswers, optionsFor } from "./learning.js";
import { bookmark } from "./personal.js";
import { flag } from "./flags.js";
export const selectable = (q) =>
  Array.isArray(q.choices) &&
  q.choices.length > 1 &&
  [q.answer].flat().every((a) => q.choices.includes(a));
import { studyText } from "./study-text.js";
import { rate } from "./review.js?v=21";
export function quiz(host, pool, exam, esc, save, value, limit, daily) {
  const items = pool.filter(selectable);
  if (!items.length) {
    host.textContent = "No choice questions available.";
    return;
  }
  if (exam) window.dispatchEvent(new Event("exam-start"));
  if (!daily)
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
  items.splice(Math.min(100, limit || 100));
  const results = [];
  const normalize = (s) =>
    String(s)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[.?!]$/, "");
  function step() {
    const q = items[results.length];
    if (results.length) host.scrollIntoView({ block: "nearest" });
    if (!q) {
      if (exam) window.dispatchEvent(new Event("exam-end"));
      if (!daily || !daily.session.done)
        window.dispatchEvent(new Event("study-complete"));
      if (daily) {
        daily.session.done = true;
        daily.store();
      }
      const right = results.filter((r) => r.correct).length;
      const percent = (100 * right) / results.length;
      host.innerHTML =
        `<div class="score"><small>${exam ? "Exam" : "Practice"} complete</small>
        <b>${Math.round(percent)}%</b><strong>${right} of ${results.length} correct</strong>
        <button class="blue">Try again</button></div>` +
        results.map((r) => r.feedback).join("");
      host
        .querySelectorAll("section")
        .forEach((el, i) => flag(el, items[i], "question"));
      host.querySelector(".score button").onclick = () =>
        quiz(host, pool, exam, esc, save, value, limit);
      if (daily) {
        const button = host.querySelector(".score button");
        button.textContent = "Back to dashboard";
        button.onclick = () => (location.hash = "home");
      }
      host.scrollIntoView({ block: "start" });
      if (exam) {
        window.dispatchEvent(
          new CustomEvent("exam-score", { detail: percent }),
        );
        if (
          percent > 85 &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          for (let i = 0; i < 54; i++) {
            const dot = document.createElement("i");
            dot.style.left = Math.random() * 100 + "%";
            dot.style.background = ["#79c2ff", "#ffcc66", "#ac98ff", "#70e3ba"][
              i % 4
            ];
            host.querySelector(".score").append(dot);
            dot.animate(
              [
                { transform: "translateY(-12px)" },
                { transform: "translateY(240px) rotate(480deg)", opacity: 0 },
              ],
              {
                duration: 1300 + Math.random() * 800,
                delay: Math.random() * 450,
                fill: "both",
              },
            ).onfinish = () => dot.remove();
          }
        }
      }
      return;
    }
    const index = results.length;
    const permutation = daily?.session.orders[index];
    const options =
        permutation &&
        permutation.length === q.choices.length &&
        permutation.every((i) => q.choices[i] != null)
          ? permutation.map((i) => q.choices[i])
          : optionsFor(q),
      multi = q.type === "multiple-select";
    host.innerHTML = `<p>${results.length + 1} of ${items.length} · ${esc(q.course)} · ${esc(q.topic)}</p><h2>${esc(studyText(q.question))}</h2>${q.image ? `<img class="large" src="${esc(q.image)}" alt="Question image">` : ""}
 <form>${options.map((c) => `<label class="item option"><input type="${multi ? "checkbox" : "radio"}" name="answer" value="${esc(c)}">${esc(c)}</label>`).join("")}<button class="primary">${exam ? "Submit" : "Check answer"}</button></form>`;
    if (!exam) bookmark(host, q, "question", value, save);
    flag(host, q, "question");
    let submittedOnce = false;
    host.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      const submitted = new FormData(e.target).getAll("answer");
      const response = submitted.map(normalize).filter(Boolean);
      if (!response.length || submittedOnce || !e.target.isConnected) return;
      submittedOnce = true;
      const answers = [q.answer].flat();
      const correct = matchesAnswers(q, submitted);
      const restored = daily?.session.answers[index];
      if (!restored) {
        save("answer:" + crypto.randomUUID(), { id: q.id, correct, exam });
        if (daily) {
          daily.session.answers.push(submitted);
          daily.store();
        }
      }
      const answer = answers.map(studyText).join(multi ? ", " : " / ");
      const explanation = studyText(q.explanation);
      const note =
        explanation &&
        !answers.some((a) => normalize(studyText(a)) === normalize(explanation))
          ? `<p>${esc(explanation)}</p>`
          : "";
      function review(ok) {
        return `<section><b class="${ok ? "right" : "wrong"}">${ok ? "✓ Correct" : "✕ Incorrect"}</b>
          <h3>${esc(studyText(q.question))}</h3>
          ${ok ? "" : `<p class="wrong">✕ ${esc(submitted.join(", "))}</p>`}
          <div class="right">✓ ${esc(answer)}</div>${note}</section>`;
      }
      results.push({ correct, feedback: review(correct) });
      if (exam || restored) return step();
      const form = e.target;
      form.onsubmit = (event) => event.preventDefault();
      form.querySelector("button").remove();
      for (const input of form.querySelectorAll("input")) {
        input.disabled = true;
        if (!options.length) continue;
        const right = answers.includes(input.value);
        if (!right && !input.checked) continue;
        const label = input.closest("label");
        label.classList.add(right ? "right" : "wrong");
        const mark = document.createElement("b");
        mark.textContent = right
          ? input.checked
            ? "✓"
            : "✓ Correct answer"
          : "✕";
        label.append(mark);
      }
      form.insertAdjacentHTML(
        "afterend",
        `<div class="verdict" role="status">
        <strong class="${correct ? "right" : "wrong"}">${correct ? "✓ Correct" : "✕ Incorrect"}</strong>
        ${note}</div>`,
      );
      rate(host, q, value, save, step);
      host.querySelector(".ratings").scrollIntoView({ block: "nearest" });
    };
    if (daily?.session.answers[index]) {
      const form = host.querySelector("form");
      for (const input of form.querySelectorAll("input"))
        input.checked = daily.session.answers[index].includes(input.value);
      form.requestSubmit();
    }
  }
  step();
}
