import { topics, levels, groups, conversions, grid } from "./topics.js";
import {
  generate,
  grade,
  fmt,
  gridName,
  intensity,
  voltage,
} from "./engine.js";
const ids = Object.keys(topics);
const name = (id) => topics[id][0];
const link = (path, label) => `<a href="#math/${path}">${label}</a>`;
const table = (rows) =>
  rows
    ? `<div class="numbers"><table>${rows.map((r, i) => "<tr>" + r.map((x) => (i ? `<td>${x}</td>` : `<th>${x}</th>`)).join("") + "</tr>").join("")}</table></div>`
    : "";
const grids = () =>
  table([
    ["Grid ratio", "Conversion factor"],
    ...grid.map((_, i) => [gridName(i + 1), i + 1]),
  ]);
const rules =
  "Round only the final result. Use whole kVp, mA and inches, tenths for mAs and hundredths for intensity, dose and exposure. Keep exact times and conversions unless precision is specified. Round halfway values up.";
function reference(showGrid = true, core = false) {
  return `<p>${rules}</p>${groups
    .map((group, i) =>
      core && i === 4
        ? ""
        : `<section><h3>${group}</h3>${ids
            .filter((id) => topics[id][1] === i)
            .map(
              (id) =>
                `<div class="equation"><b>${name(id)}</b><div>${topics[id][2]}</div></div>`,
            )
            .join("")}</section>`,
    )
    .join("")}
<section><h3>15% changes</h3>${table([["Steps", "IR exposure", "Maintain with mAs"], ...[-2, -1, 0, 1, 2].map((n) => [n, 2 ** n + "×", 2 ** -n + "×"])])}</section>
<section><h3>Distance factors</h3>${table([
    ["Distance", "Intensity", "Maintain with mAs"],
    ["⅓", "9×", "1/9"],
    ["½", "4×", "¼"],
    ["2×", "¼", "4×"],
    ["3×", "1/9", "9×"],
    ["4×", "1/16", "16×"],
  ])}</section>
<section><h3>Conversions</h3>${table([["Quantity", "Equivalent"], ...conversions.map(([a, b, f]) => ["1 " + a, f + " " + b])])}</section>
${showGrid ? "<section><h3>Grid conversion factors</h3>" + grids() + "</section>" : ""}`;
}
function solution(q) {
  return `<ol><li>Known values · ${q.prompt}${table(q.table)}</li><li>Equation · ${q.formula}</li><li>Substitute · ${q.steps.join("<br>")}</li><li>Calculate · ${q.fields.map((f) => (f.order ? f.exact : fmt(f.exact) + " " + f.unit)).join(" / ")}</li><li>${q.fields.map((f) => (f.order ? "Sort the scores" : f.p == null ? "Keep the exact result" : f.unit + " to " + f.p + " decimal places")).join(" · ")}</li></ol>
<strong>Final answer · ${q.fields.map((f) => f.rounded + " " + f.unit).join(" · ")}</strong><p>${q.why}</p>`;
}
function demo(host, id) {
  const inputs = {
    inverse: [
      ["Initial mR", 1, 400, 180],
      ["Original inches", 10, 100, 40],
      ["New inches", 10, 100, 60],
    ],
    maintain: [
      ["Initial mAs", 1, 50, 10],
      ["Original SID (in)", 10, 100, 40],
      ["New SID (in)", 10, 100, 72],
    ],
    kv: [
      ["Initial kVp", 70, 90, 80],
      ["15% steps", -2, 2, 1],
      ["Initial mAs", 1, 40, 20],
    ],
    ratio: [
      ["Height (mm)", 1, 8, 4],
      ["Gap (mm)", 0.1, 1, 0.5, 0.1],
    ],
  }[id];
  if (!inputs) return;
  host.innerHTML = `<h3>Try it</h3><div class="labgrid">${inputs.map(([title, min, max, x, step]) => `<label>${title} <b></b><input type="range" min="${min}" max="${max}" step="${step || 1}" value="${x}"></label>`).join("")}</div><div class="visual"></div>`;
  host.oninput = () => {
    const [x, a, b] = [...host.querySelectorAll("input")].map((e) => {
      e.previousElementSibling.textContent = e.value;
      return +e.value;
    });
    let text, shape;
    if (id === "kv") {
      text = `${fmt(voltage(x, a), 0)} kVp · ${2 ** a}× IR exposure · maintain with ${fmt(b / 2 ** a, 1)} mAs`;
      shape = `<rect x="5" y="18" width="${70 * 2 ** a}" height="18"/><rect x="5" y="48" width="${70 / 2 ** a}" height="18" opacity=".5"/>`;
    } else if (id === "ratio") {
      text = `Height ÷ gap = ${fmt(x / a, 2)}:1`;
      shape = Array.from(
        { length: 8 },
        (_, i) =>
          `<rect x="${90 + i * (5 + a * 12)}" y="${80 - 9 * x}" width="4" height="${9 * x}"/>`,
      ).join("");
    } else {
      text =
        id === "inverse"
          ? fmt(intensity(x, a, b), 2) + " mR"
          : fmt(intensity(x, b, a), 1) + " mAs to maintain IR exposure";
      shape = `<path d="M10 45 L290 3 V87 Z" opacity=".18"/><circle cx="10" cy="45" r="6"/>${[a, b].map((z, j) => `<rect opacity="${j ? 1 : 0.45}" x="${10 + 2.8 * z}" y="${45 - 0.42 * z}" width="4" height="${0.84 * z}"/>`).join("")}<circle cx="${12 + 2.8 * b}" cy="45" r="5"/>`;
    }
    host.querySelector(".visual").innerHTML =
      `<svg aria-hidden="true" viewBox="0 0 300 90">${shape}</svg><b>${text}</b>`;
  };
  host.oninput();
}
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const restore = (r) => generate(r.topic, r.d, r.seed);
const percent = (n, total) =>
  total ? Math.round((n * 100) / total) + "%" : "—";
export function lab(main, { code, unit, entries, value, save, esc }) {
  main.innerHTML = `<div class="lab"><small>RAD 101 &nbsp; / &nbsp; Principles of Radiographic Exposure I</small><h1>Math Lab</h1><div class="lablinks">${Object.entries(
    {
      overview: "Learn",
      practice: "Topic practice",
      mixed: "Mixed practice",
      exam: "Math exam",
      reference: "Formulas",
      grid: "Grid table",
      missed: "Incorrect answers",
      progress: "My progress",
    },
  )
    .map(
      ([p, label]) =>
        `<a href="#math/${p}" ${p === (code || "overview") ? 'aria-current="page"' : ""}>${label}</a>`,
    )
    .join("")}</div><div id="workspace"></div></div>`;
  const host = main.querySelector("#workspace"),
    $ = (s) => host.querySelector(s);
  const current = main.querySelector(".lablinks [aria-current]");
  if (current)
    current.parentElement.scrollLeft = Math.max(
      0,
      current.offsetLeft - current.parentElement.offsetLeft - 48,
    );
  const history = entries("math:")
    .map((key) => ({ ...value(key), key }))
    .filter((r) => ids.includes(r.topic));
  const stats = (id) => {
    const rows = history.filter((r) => r.topic === id),
      right = rows.filter((r) => r.ok && !r.help).length;
    return `<small>${right} / ${rows.length} independent · ${percent(right, rows.length)}</small>`;
  };
  const topic = ids.includes(unit) ? unit : ids[0];
  if (code === "reference") {
    host.innerHTML = `<div class="lablinks"><input type="search" aria-label="Search equations" placeholder="Search formulas or units"><button>Print sheet</button></div><div class="sheet">${reference()}</div>`;
    $("button").onclick = () => window.print();
    $("input").oninput = (e) => {
      const term = e.target.value.toLowerCase().trim();
      for (const el of host.querySelectorAll(".sheet section")) {
        for (const row of el.querySelectorAll(".equation"))
          row.hidden = !(row.textContent + el.firstChild.textContent)
            .toLowerCase()
            .includes(term);
        el.hidden = !el.textContent.toLowerCase().includes(term);
      }
    };
  } else if (code === "grid")
    host.innerHTML =
      "<h2>Grid conversion reference</h2>" +
      grids() +
      link("learn/grid", "Learn grid conversion");
  else if (code === "learn") {
    const [title, , formula, intro, hint] = topics[topic];
    host.innerHTML = `<section class="panel pad math-study"><h2>${title}</h2><p>${intro}</p><div class="formula">${formula}</div><p><b>Watch for</b> · ${hint}</p>${["inverse", "maintain"].includes(topic) ? '<details><summary>Which equation should I use?</summary><p>What happens to intensity at fixed technique? Use the inverse-square law, original distance over new distance.</p><p>What mAs keeps exposure constant? Use exposure maintenance, new distance over original distance.</p><div class="lablinks">' + link("learn/inverse", "Intensity") + link("learn/maintain", "Maintenance") + "</div></details>" : ""}<div id="demo"></div>
 ${topic === "units" ? table([["Unit", "Equivalent"], ...conversions.map(([a, b, f]) => ["1 " + a, f + " " + b])]) : ["grid", "big", "combined", "mixed", "rank"].includes(topic) ? grids() : ""}
 ${[0, 3].map((d) => `<details><summary>${d ? "Challenge" : "Basic"} worked example</summary>${solution(generate(topic, d, d ? 98032 : 172))}</details>`).join("")}
 <div class="lablinks">${link("practice/" + topic, "Practice this topic")}<button id="try" class="primary">Try a problem</button></div><div id="study"></div></section>`;
    demo($("#demo"), topic);
    $("#try").onclick = () => {
      $("#try").remove();
      run([topic], 1, 0, {});
    };
  } else if (code === "progress") {
    const rows = history.filter((r) => topics[r.topic][1] !== 4),
      ok = rows.filter((r) => r.ok),
      days = new Set(rows.map((r) => new Date(r.time).toDateString()));
    let streak = 0,
      date = new Date();
    if (!days.has(date.toDateString())) date.setDate(date.getDate() - 1);
    while (days.has(date.toDateString())) {
      streak++;
      date.setDate(date.getDate() - 1);
    }
    host.innerHTML =
      `<h2>PRE I progress</h2><p>${rows.length} attempted · ${ok.length} correct · ${ok.filter((r) => r.help).length} assisted · ${streak} day streak</p><p>Mastery is the percentage answered correctly without revealing the solution. Supplemental work is separate.</p><div class="labgrid">${ids.map((id) => `<article class="panel pad">${link("learn/" + id, name(id))}${stats(id)}</article>`).join("")}</div><h2>Recent sessions</h2>` +
      entries("math-session:")
        .slice(0, 20)
        .map((key) => {
          const s = value(key);
          return `<p>${new Date(s.time).toLocaleString()} · ${esc(s.mode)} · ${s.right}/${s.total} independent · ${percent(s.right, s.total)} ${s.done ? "" : "· unfinished"}</p>`;
        })
        .join("");
  } else if (code === "missed") {
    const missed = history.filter((r) => !r.ok);
    host.innerHTML = `<h2>Incorrect answers · ${missed.length}</h2><div id="misses"></div><button id="more">Show more</button>`;
    let index = 0;
    $("#more").onclick = () => {
      for (const r of missed.slice(index, index + 15)) {
        const q = restore(r);
        $("#misses").insertAdjacentHTML(
          "beforeend",
          `<article class="panel pad"><small>${name(r.topic)} · ${new Date(r.time).toLocaleDateString()}</small><h3>${q.prompt}</h3>${table(q.table)}<p>Your answer · ${esc(r.answers.join(" / "))}</p><details><summary>Full solution</summary>${solution(q)}</details><div class="lablinks">${link("retry/" + encodeURIComponent(r.key), "Retry original")}${link("similar/" + encodeURIComponent(r.key), "Similar problem")}${link("learn/" + r.topic, "Lesson")}</div></article>`,
        );
      }
      index += 15;
      $("#more").hidden = index >= missed.length;
    };
    $("#more").click();
  } else if (code === "retry" || code === "similar") {
    const r = history.find((r) => encodeURIComponent(r.key) === unit);
    if (!r) {
      host.textContent = "Attempt unavailable.";
      return;
    }
    host.innerHTML = '<div id="study"></div>';
    run(
      [r.topic],
      1,
      r.d,
      {},
      code === "retry" ? restore(r) : similar(restore(r)),
    );
  } else if (["mixed", "practice", "exam"].includes(code)) setup();
  else {
    const recent = history[0];
    host.innerHTML =
      `<div class="lablinks">${link("practice/" + (recent?.topic || "basic"), recent ? "Continue · " + name(recent.topic) : "Start with basic math")}<small>Classroom exercises only</small></div>` +
      groups
        .map(
          (group, i) =>
            `<h2>${group}</h2><div class="labgrid">${ids
              .filter((id) => topics[id][1] === i)
              .map(
                (id) =>
                  `<article class="panel pad"><h3>${name(id)}</h3><p>${topics[id][3].split(". ")[0].replace(/\.$/, "")}.</p>${stats(id)}<div class="lablinks">${link("learn/" + id, "Learn")}${link("practice/" + id, "Practice")}</div></article>`,
              )
              .join("")}</div>`,
        )
        .join("");
  }
  function setup() {
    const exam = code === "exam",
      single = code === "practice";
    host.innerHTML = `<form class="panel pad" id="options"><h2>${exam ? "Comprehensive PRE I math exam" : single ? "Topic practice" : "Mixed practice"}</h2>
 ${
   single
     ? `<label>Topic<select name="topic">${ids.map((id) => `<option value="${id}" ${id === topic ? "selected" : ""}>${name(id)}</option>`).join("")}</select></label>`
     : `<details open><summary>Included topics</summary><button type="button" id="toggleTopics">Clear all</button><div class="labgrid">${ids
         .filter((id) => !exam || id !== "heat")
         .map(
           (id) =>
             `<label><input type="checkbox" name="topic" value="${id}" ${id === "heat" ? "" : "checked"}>${name(id)}</label>`,
         )
         .join("")}</div></details>`
 }
 <div class="labgrid"><label>Difficulty<select name="difficulty">${levels.map((s, i) => `<option value="${i}" ${i === (exam ? 3 : 0) ? "selected" : ""}>${s}</option>`).join("")}</select></label>
 <label>Questions<select name="count">${[5, 10, 15, 20, 30, 50].map((x) => `<option ${x === 10 ? "selected" : ""}>${x}</option>`).join("")}${exam ? "" : '<option value="0">Unlimited</option>'}</select></label>
 ${exam ? '<label>Minutes (0 for untimed)<input type="number" min="0" max="300" name="minutes" value="0" required></label>' : ""}</div>
 <div class="labgrid">${(exam
   ? [
       ["sheet", "Formula sheet"],
       ["grid", "Grid table"],
       ["instant", "Immediate feedback"],
     ]
   : []
 )
   .concat([["strict", "Strict rounding"]])
   .map(
     ([id, title]) =>
       `<label><input type="checkbox" name="${id}">${title}</label>`,
   )
   .join("")}</div>
 <p>${rules}</p><button class="primary">Start ${exam ? "exam" : "practice"}</button><span role="alert"></span></form><div id="study"></div>`;
    if (!single)
      $("#toggleTopics").onclick = (e) => {
        const all = !!$('input[name="topic"]:not(:checked)');
        host
          .querySelectorAll('input[name="topic"]')
          .forEach((x) => (x.checked = all));
        e.target.textContent = all ? "Clear all" : "Select all";
      };
    $("#options").onsubmit = (e) => {
      e.preventDefault();
      const data = new FormData(e.target),
        pool = data.getAll("topic");
      if (!pool.length) {
        $("[role=alert]").textContent = " Choose at least one topic.";
        return;
      }
      e.target.remove();
      run(pool, +data.get("count"), +data.get("difficulty"), {
        exam,
        ...Object.fromEntries(data),
      });
    };
  }
  function similar(q) {
    let next;
    for (let i = 0; i < 150; i++) {
      next = generate(q.topic, q.difficulty, seed());
      if (
        next.template === q.template &&
        (next.prompt !== q.prompt ||
          JSON.stringify(next.table) !== JSON.stringify(q.table))
      )
        break;
    }
    return next;
  }
  function run(pool, count, d, opts, first) {
    const study = $("#study"),
      exam = opts.exam,
      instant = !exam || opts.instant;
    const session = "math-session:" + crypto.randomUUID(),
      mode = exam
        ? "Math exam"
        : pool.length > 1
          ? "Mixed practice"
          : name(pool[0]);
    let timer,
      finished = false,
      queue = [],
      results = [],
      right = 0,
      seen = new Set();
    const deadline = Date.now() + Number(opts.minutes) * 60000;
    if (exam) window.dispatchEvent(new Event("exam-start"));
    study.classList.add("math-study");
    study.innerHTML = `<div class="lablinks"><b id="clock"></b><small id="position"></small></div><section class="panel pad" id="problem"></section>
 ${!exam || opts.sheet ? `<details><summary>Formula sheet</summary>${reference(false, exam)}</details>` : ""}
 ${!exam || opts.grid ? `<details><summary>Grid conversion table</summary>${grids()}</details>` : ""}`;
    const total = () => (exam && finished ? count : results.length);
    function snapshot() {
      save(session, {
        mode,
        time: Date.now(),
        right,
        total: total(),
        done: finished,
      });
    }
    function finish() {
      if (finished || !study.isConnected) return;
      finished = true;
      clearInterval(timer);
      if (exam) {
        window.dispatchEvent(new Event("exam-end"));
        window.dispatchEvent(
          new CustomEvent("exam-score", { detail: (right * 100) / count }),
        );
      }
      snapshot();
      study.innerHTML =
        `<section class="panel pad"><small>${mode}</small><h2>${percent(right, total())} · ${right} / ${total()} independent</h2><p>${results.filter((r) => r.help).length} assisted · ${total() - results.filter((r) => r.answers.length).length} unanswered</p><div class="lablinks">${link("missed", "Review incorrect answers")}${link("progress", "My progress")}${link(code === "learn" ? "practice/" + topic : code === "practice" ? "practice/" + pool[0] : exam ? "exam" : "mixed", "New session")}</div></section>` +
        results
          .map(
            (r, j) =>
              `<details><summary>${j + 1}. ${name(r.q.topic)} · ${r.help ? "Assisted" : r.ok ? "Correct" : r.answers.length ? "Incorrect" : "Skipped"}</summary><p>Your answer · ${esc(r.answers.join(" / ") || "Skipped")}</p><p>${r.notes}</p>${solution(r.q)}</details>`,
          )
          .join("");
      study.scrollIntoView({ block: "start" });
    }
    function tick() {
      if (!study.isConnected) {
        clearInterval(timer);
        return;
      }
      const s = Math.ceil((deadline - Date.now()) / 1000);
      if (s <= 0) {
        finish();
        return;
      }
      $("#clock").textContent =
        Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }
    if (opts.minutes > 0) timer = setInterval(tick, 250);
    function next(forced) {
      if (finished) return;
      if (count && results.length >= count) {
        finish();
        return;
      }
      if (!queue.length) {
        queue = [...pool];
        for (let i = queue.length - 1; i > 0; i--) {
          const j = seed() % (i + 1);
          [queue[i], queue[j]] = [queue[j], queue[i]];
        }
      }
      const id = forced?.topic || queue.pop();
      let q = forced,
        key;
      for (let i = 0; i < 40; i++) {
        q = q || generate(id, d, seed());
        key = q.prompt + JSON.stringify(q.table);
        if (!seen.has(key) || i === 39) break;
        q = null;
      }
      seen.add(key);
      const root = $("#problem");
      let locked = false,
        help = false,
        order = q.start?.split("");
      $("#position").textContent =
        `${exam ? "PRE I exam" : pool.length > 1 ? "Mixed practice" : name(id)} · ${levels[d]} · ${results.length + 1} / ${count || "∞"}`;
      root.innerHTML = `<h2>${q.prompt}</h2>${table(q.table)}
 ${!exam ? `<details><summary>Show hint</summary>${q.hint}</details><details ${d === 0 && pool.length === 1 ? "open" : ""}><summary>Show formula</summary>${q.formula}</details><details id="reveal"><summary>Show solution</summary>${solution(q)}</details>` : ""}
 <form>${q.fields
   .filter((f) => !f.order)
   .map(
     (f) =>
       `<label class="answer"><input inputmode="decimal" required maxlength="20" pattern="[0-9]*[.]?[0-9]+" autocomplete="off" placeholder="Enter answer"> ${f.unit || "Answer"}</label>`,
   )
   .join("")}${order ? '<div id="order"></div>' : ""}
 <div class="lablinks"><button class="primary">${instant ? "Check answer" : "Submit answer"}</button><button type="button" id="skip">Skip</button></div></form><div id="feedback" aria-live="polite"></div>`;
      if (!exam) {
        $("#reveal").ontoggle = (e) => {
          if (e.target.open && !locked) help = true;
        };
        $("#reveal").querySelector("summary").onclick = () => {
          if (!locked) help = true;
        };
      }
      function reorder() {
        $("#order").innerHTML = order
          .map(
            (s, i) =>
              `<div draggable="true" class="lablinks"><b>⠿ &nbsp; ${s}</b><button type="button" aria-label="Move ${s} up" ${i ? "" : "disabled"}>↑</button><button type="button" aria-label="Move ${s} down" ${i === order.length - 1 ? "disabled" : ""}>↓</button></div>`,
          )
          .join("");
        const rows = [...$("#order").children];
        function move(from, to) {
          if (locked || from < 0 || from >= rows.length) return;
          order.splice(to, 0, ...order.splice(from, 1));
          reorder();
          $("#order")
            .children[to].querySelector("button:not(:disabled)")
            .focus();
        }
        rows.forEach((el, i) => {
          el.ondragstart = (e) =>
            e.dataTransfer.setData("text/plain", order[i]);
          el.ondragover = (e) => e.preventDefault();
          el.ondrop = (e) => {
            e.preventDefault();
            move(order.indexOf(e.dataTransfer.getData("text/plain")), i);
          };
          el.children[1].onclick = () => move(i, i - 1);
          el.children[2].onclick = () => move(i, i + 1);
        });
      }
      if (order) reorder();
      function submit(skip) {
        if (locked || finished || !root.isConnected) return;
        if (opts.minutes > 0 && Date.now() >= deadline) {
          finish();
          return;
        }
        const answers = skip
          ? []
          : [...root.querySelectorAll("input")]
              .map((x) => x.value)
              .concat(order ? [order.join("")] : []);
        const checks = answers.map((x, i) =>
          grade(q.fields[i], x, opts.strict),
        );
        const ok = !skip && checks.every((c) => c.ok);
        help = help || !!$("#reveal")?.open;
        locked = true;
        const notes = checks
          .map((c) => c.note)
          .filter(Boolean)
          .join(" ");
        const row = {
          topic: id,
          d,
          seed: q.seed,
          answers,
          help,
          ok,
          time: Date.now(),
        };
        results.push({ ...row, q, notes });
        if (ok && !help) right++;
        if (!skip || help) {
          save("math:" + crypto.randomUUID(), row);
          const day = "day:" + new Date().toDateString();
          if (!value(day)) save(day, true);
        }
        snapshot();
        if (!instant) {
          next();
          return;
        }
        root.querySelector("form").hidden = true;
        if ($("#reveal")) $("#reveal").remove();
        const last = results.length === count;
        $("#feedback").innerHTML =
          `<h3>${skip ? "Skipped" : ok ? "Correct" : "Incorrect"}${help ? " · Assisted" : ""}</h3><p>${notes}</p><details ${ok ? "" : "open"}><summary>Worked solution</summary>${solution(q)}</details>
 <div class="lablinks"><button class="primary" id="next">${last ? "See results" : "Next question"}</button>${exam ? "" : '<button id="similar">Generate similar</button><button id="finish">Finish</button>'}</div>`;
        $("#next").onclick = () => next();
        if (!exam) {
          $("#similar").onclick = () => {
            if (last) {
              count = results.length + 1;
            }
            next(similar(q));
          };
          $("#finish").onclick = finish;
        }
      }
      $("#skip").onclick = () => submit(true);
      root.querySelector("form").onsubmit = (e) => {
        e.preventDefault();
        submit(false);
      };
      if (root.getBoundingClientRect().top < 40) study.scrollIntoView();
    }
    next(first);
  }
}
