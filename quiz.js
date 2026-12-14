import { rate } from "./review.js?v=8";
export function quiz(host, pool, exam, esc, save, value, limit) {
  const items = [...pool];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  if (limit) items.splice(limit);
  const results = [];
  const normalize = (s) => String(s).trim().toLowerCase().replace(/\s+/g," ").replace(/[.?!]$/,"");
  function step() {
    const q = items[results.length];
    if (results.length) host.scrollIntoView({block:"nearest"});
    if (!q) {
      host.innerHTML =
        `<h2>${results.filter((r) => r.correct).length} / ${results.length} correct</h2>` +
        results.map((r) => r.feedback).join("");
      return;
    }
    const options = q.choices || [],
      multi = q.type === "multiple-select";
    host.innerHTML = `<p>${results.length + 1} of ${items.length} · ${esc(q.course)} · ${esc(q.topic)}</p><h2>${esc(q.question)}</h2>${q.image ? `<img class="large" src="${esc(q.image)}" alt="Question image">` : ""}
 <form>${options.length ? options.map((c) => `<label class="item"><input type="${multi ? "checkbox" : "radio"}" name="answer" value="${esc(c)}">${esc(c)}</label>`).join("") : '<input name="answer" placeholder="Your answer" required>'}<button class="primary">${exam ? "Submit" : "Check answer"}</button></form>`;
    host.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      const submitted = new FormData(e.target).getAll("answer");
      const response = submitted
        .map(normalize)
        .filter(Boolean);
      if (!response.length) return;
      const answers = [q.answer].flat();
      const correct =
        response.every((a) => answers.map(normalize).includes(a)) &&
        (!multi || answers.length === response.length);
      const key="answer:"+crypto.randomUUID();
      save(key, { id: q.id, correct });
      const feedback = `<section><strong>${correct ? "Correct" : "Incorrect"} · ${esc(q.question)}</strong><p>Your answer — ${esc(submitted.join(", "))}<br>Answer — ${esc(answers.join(multi?", ":" / "))}</p>${esc(q.explanation!==q.answer && !answers.includes(q.explanation) ? q.explanation : "")}<small>${esc(q.source)}</small></section>`;
      results.push({ correct, feedback });
      if (exam) return step();
      host.innerHTML = feedback + "<p>How did that feel?</p>";
      if (!options.length && !correct) {
        const accept=document.createElement("button");
        accept.className="blue";
        accept.textContent="My wording means the same · Count correct";
        accept.onclick=()=>{
          save(key,{id:q.id,correct:true,selfChecked:true});
          const result=results.at(-1);
          result.correct=true;
          result.feedback=feedback.replace("Incorrect","Correct (self-checked)");
          host.querySelector("strong").textContent="Correct (self-checked) · "+q.question;
          accept.remove();
        };
        host.querySelector("section").append(accept);
      }
      rate(host, q, value, save, step);
    };
  }
  step();
}
