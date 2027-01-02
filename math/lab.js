import { dashboard, recordAnswer } from "./dashboard.js?v=26";
import {
  categories,
  core,
  formula,
  sheet,
  arithmetic,
} from "./modules.js?v=26";
import { course, pool } from "./course.js?v=26";
import { classroom } from "./techniques.js?v=18";
import { teach, lessons } from "./learn.js?v=26";
import { diagram, guidance } from "./visual.js?v=18";
import { topics, levels, groups, conversions, grid } from "./topics.js?v=18";
import { generate, grade, gridName } from "./engine.js?v=18";
const ids = Object.values(categories).flat();
const name = (id) =>
  course[{ reciprocity: "mas", filter: "hvl" }[id] || id]?.[0] ?? topics[id][0];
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
function work(q) {
  const lines = [guidance(q).formula, ...q.steps];
  const final = q.fields
    .filter((f) => !f.order)
    .map((f) => f.rounded + (f.unit === ":1" ? "" : " ") + f.unit)
    .join(" · ");
  if (final) lines.push("Result · " + final);
  return (
    `<div class="notation">${formula(q)}</div><ol>` +
    lines.map((line) => `<li>${arithmetic(line)}</li>`).join("") +
    "</ol>"
  );
}
function compare(q, answers, esc) {
  const list = (values) =>
    values
      .map((v, i) => {
        const f = q.fields[i];
        return `<div>${esc(f.order ? v.split("").join(" → ") : v)}${f.unit === ":1" ? ":1" : /[a-zA-Z%µ]/.test(v) ? "" : " " + f.unit}</div>`;
      })
      .join("") || "Skipped";
  return `<div class="comparison"><div><small>Your answer</small>${list(answers)}</div><div><small>Correct answer</small>${list(q.fields.map((f) => f.fraction || f.rounded))}</div></div>`;
}

const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const needsGrid = (id) =>
  ["grid", "big", "mixed", "combined", "rank"].includes(id);
function usesGrid(q) {
  if (!needsGrid(q.topic)) return false;
  if (q.topic === "rank")
    return q.table.slice(1).some((row) => row.at(-1) !== "No grid");
  return !q.table || q.table[1].at(-1) !== q.table[2].at(-1);
}
const gridDrawer = () =>
  `<details class="grid-drawer"><summary>Grid conversion factors</summary>${grids()}</details>`;
const grouped = (render) =>
  Object.entries(categories)
    .map(
      ([title, list]) =>
        `<section class="topic-group"><h2>${title}</h2><div class="topics">${list.map(render).join("")}</div></section>`,
    )
    .join("");
function reference() {
  const tips = Object.fromEntries(ids.map((id) => [id, course[id][2]]));
  return `<details class="quick-guide"><summary>Quick reference</summary><div class="lablinks"><button type="button" id="print-math">Print reference</button></div><div class="sheet">
 ${grouped((id) => `<div class="equation"><b>${name(id)}</b><p>${tips[id]}</p>${sheet(id)}</div>`)}
 <div class="labgrid"><section><h3>15% changes</h3>${table([["Steps", "Exposure", "Adjust mAs"], ...[-2, -1, 0, 1, 2].map((i) => [i, 2 ** i + "×", 2 ** -i + "×"])])}</section>
 <section><h3>Distance changes</h3>${table([
   ["Distance", "Intensity", "Adjust mAs"],
   ["Half", "4×", "¼"],
   ["Double", "¼", "4×"],
   ["Triple", "1/9", "9×"],
 ])}</section>
 <section><h3>Grid factors</h3>${grids()}</section>
 <section><h3>Unit conversions</h3>${table([["Quantity", "Equivalent"], ...conversions.map(([a, b, f]) => ["1 " + a, f + " " + b])])}</section></div></div></details>`;
}
export function lab(main, { code, unit, esc, uid }) {
  const key = "math-totals:" + (uid || "guest");
  const practicing = ["practice", "mixed", "exam"].includes(code);
  const topic = ids.includes(unit)
    ? unit
    : { basic: "units", reciprocity: "mas", filter: "hvl" }[unit] || null;
  main.innerHTML = `<div class="lab"><div class="lab-top"><h1><a href="#math" aria-label="Math Lab home"><span aria-hidden="true">÷</span> Math Lab</a></h1>${code ? `<div class="lab-tabs"><a href="#math/learn" ${practicing ? "" : 'aria-current="page"'}>Learn</a><a href="#math/practice" ${practicing ? 'aria-current="page"' : ""}>Practice</a></div>` : ""}</div><div id="workspace"></div></div>`;
  const host = main.querySelector("#workspace"),
    $ = (s) => host.querySelector(s);
  if (!code) host.innerHTML = dashboard(key);
  else if (practicing) setup();
  else if (code === "learn" && topic) {
    const index = ids.indexOf(topic);
    const neighbor = (i, label) =>
      ids[i]
        ? link("learn/" + ids[i], `<small>${label}</small>${name(ids[i])}`)
        : link("learn", "All lessons");
    host.innerHTML = `<div class="topic-nav">${neighbor(index - 1, "Previous")}${neighbor(index + 1, "Next")}</div><small>${Object.keys(categories).find((k) => categories[k].includes(topic))}</small><h2 class="lesson-title">${name(topic)}</h2><section id="teach"></section>${needsGrid(topic) ? gridDrawer() : ""}<div class="topic-nav bottom">${link("learn", "All lessons")}${link("practice/" + topic, "Practice this topic")}</div>`;
    const [, parts, rule, example, caution] = course[topic];
    const target = $("#teach");
    target.innerHTML = `<div class="lablinks parts">${parts.length > 1 ? parts.map((id) => `<button data-part="${id}">${lessons[id][0]}</button>`).join("") : ""}</div><p class="rule">${rule}</p>${sheet(topic)}
 ${topic === "rank" ? table([["ID", "kVp", "mA", "Time (s)", "SID (in)", "Grid"], ...classroom.map((row) => [...row.slice(0, 5), gridName(row[5])])]) : ""}
 <section id="interactive"></section><div id="extra"></div>
 <div class="example"><b>Worked example</b><p>${arithmetic(example)}</p><b>Watch for</b><p>${caution}</p></div>`;
    function show(id) {
      target
        .querySelectorAll("[data-part]")
        .forEach((b) =>
          b.setAttribute("aria-pressed", String(b.dataset.part === id)),
        );
      teach($("#interactive"), id);
      $("#extra").innerHTML =
        id === "science"
          ? table([
              ["Prefix", "Power of ten", "Value"],
              ["mega (M)", "10⁶", "1,000,000"],
              ["kilo (k)", "10³", "1,000"],
              ["base", "10⁰", "1"],
              ["centi (c)", "10⁻²", "0.01"],
              ["milli (m)", "10⁻³", "0.001"],
              ["micro (µ)", "10⁻⁶", "0.000001"],
              ["nano (n)", "10⁻⁹", "0.000000001"],
            ])
          : id === "units"
            ? table([
                ["Quantity", "Equivalent"],
                ...conversions.map(([a, b, x]) => ["1 " + a, x + " " + b]),
              ])
            : "";
    }
    target
      .querySelectorAll("[data-part]")
      .forEach((b) => (b.onclick = () => show(b.dataset.part)));
    show(
      parts.includes(unit) ? (unit === "units" ? parts[0] : unit) : parts[0],
    );
  } else {
    host.innerHTML =
      grouped(
        (id) =>
          `<a class="topic" href="#math/learn/${id}"><b>${name(id)}</b><small>${lessons[course[id][1][0]][0]}</small></a>`,
      ) + reference();
    $("#print-math").onclick = () => window.print();
    if (["reference", "grid"].includes(code)) $(".quick-guide").open = true;
  }
  function setup() {
    host.innerHTML = `<form id="options"><div class="pick-heading"><h2>${topic === "mixed" ? "Comprehensive Mixed Practice" : "Choose one or more topics"}</h2><button type="button" id="toggleTopics"></button></div>
 ${grouped((id) => (id === "mixed" ? "" : `<label class="pick"><input type="checkbox" name="topic" value="${id}" ${(topic && topic !== "mixed" ? topic === id : core.includes(id)) ? "checked" : ""}>${name(id)}</label>`))}
 <div class="session-settings"><label>Difficulty<select name="difficulty">${levels.map((x, i) => `<option value="${i}">${x}</option>`).join("")}</select></label>
 <label>Questions<select name="count">${[5, 10, 15, 20, 30, 50, 100].map((x) => `<option ${x === 10 ? "selected" : ""}>${x}</option>`).join("")}<option value="0">Unlimited</option></select></label>
 <label class="pick"><input type="checkbox" name="strict">Strict rounding</label>
 <button class="primary">Start practice</button></div><p class="local-note">Only answered and correct totals are saved on this device. Skips don’t count toward dashboard accuracy.</p></form><div id="study"></div>`;
    const selections = [...host.querySelectorAll("input[name=topic]")];
    function sync() {
      const any = selections.some((x) => x.checked);
      $("#toggleTopics").textContent = any ? "Clear all" : "Select all";
      $("#options .primary").disabled = !any;
    }
    sync();
    $("#toggleTopics").onclick = () => {
      const enable = !selections.some((x) => x.checked);
      selections.forEach((x) => (x.checked = enable));
      sync();
    };
    $("#options").onchange = sync;
    $("#options").onsubmit = (e) => {
      e.preventDefault();
      const data = new FormData(e.target),
        chosen = data.getAll("topic").flatMap(pool);
      if (!chosen.length) return;
      e.target.remove();
      run(
        chosen,
        +data.get("count"),
        +data.get("difficulty"),
        data.has("strict"),
      );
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

  function run(pool, count, d, strict) {
    const history = [];
    const study = $("#study"),
      queue = [],
      seen = new Set();
    let right = 0,
      answered = 0,
      number = 0;
    study.classList.add("math-study", "visual-session");
    study.innerHTML =
      '<div class="session-title"><small id="position"></small><button id="stop">Finish</button></div><section class="panel pad" id="problem"></section><div id="lookup"></div>';
    $("#stop").onclick = finish;
    function finish() {
      study.classList.remove("visual-session");
      study.innerHTML = `<section class="panel pad"><h2>Practice complete · ${number ? Math.round((100 * right) / number) + "%" : "No questions completed"}</h2><p>${answered} attempted · ${right} correct · ${number - answered} skipped</p><div class="lablinks"><button class="primary">Practice again</button>${link("learn", "Learn")}</div><div id="review"></div></section>`;
      history.forEach(({ q, answers, status }, i) => {
        const item = document.createElement("details");
        item.innerHTML = `<summary>${i + 1} · ${status} · ${name(q.topic)}</summary><p>${arithmetic(q.prompt)}</p>`;
        item.ontoggle = () => {
          if (item.open && !item.dataset.loaded) {
            item.dataset.loaded = "yes";
            item.insertAdjacentHTML(
              "beforeend",
              table(q.table) + compare(q, answers, esc) + work(q),
            );
          }
        };
        $("#review").append(item);
      });
      $("button.primary").onclick = () => run(pool, count, d, strict);
      scrollTo(0, 0);
      document.getElementById("page-scroll")?.scrollTo(0, 0);
    }
    function next(forced) {
      if (count && number >= count) {
        finish();
        return;
      }
      if (!queue.length) {
        queue.push(...pool);
        for (let i = queue.length - 1; i > 0; i--) {
          const j = seed() % (i + 1);
          [queue[i], queue[j]] = [queue[j], queue[i]];
        }
      }
      const id = forced?.topic || queue.pop();
      let q = forced,
        signature;
      for (let i = 0; i < 40; i++) {
        q = q || generate(id, d, seed());
        signature = q.prompt + JSON.stringify(q.table);
        if (!seen.has(signature) || i === 39) break;
        q = null;
      }
      if (seen.size >= 100) seen.delete(seen.values().next().value);
      seen.add(signature);
      const root = $("#problem");

      let locked = false,
        order = q.start?.split("");
      $("#position").textContent =
        `${levels[d]} · Question ${number + 1} / ${count || "∞"}`;
      const advice = guidance(q);
      const precision = q.fields
        .filter((f) => f.p != null && f.p <= 6 && !f.fraction)
        .map(
          (f) =>
            `${f.unit || "Answer"} to ${["whole numbers", "tenths", "hundredths", "three decimals", "four decimals", "five decimals", "six decimals"][f.p]}`,
        )
        .join(" · ");
      const graphic = diagram(q);
      const heading =
        q.title ||
        {
          basic: q.prompt.includes("√")
            ? "Find the square root"
            : q.prompt.includes("%")
              ? "Work with percentages"
              : q.prompt.startsWith("Convert")
                ? "Write the fraction as a decimal"
                : "Basic mathematics",
          big: "Keep exposure constant",
          mixed: "Adjust the exposure",
          ratio: "Find the grid measurement",
          grid: "What mAs do you need?",
          kv: "Adjust the technique",
          mas: {
            mAs: "What’s the tube loading?",
            s: "How long is the exposure?",
            mA: "What current is needed?",
          }[q.fields[0].unit],
          rank: "Rank the techniques",
          combined: "Find the receptor exposure",
          heat: "Calculate the energy",
          units: "Convert the measurement",
        }[id] ||
        "Solve the problem";
      root.innerHTML = `<div class="problem-head"><strong>${name(id)}</strong><button id="visual-toggle" role="switch" aria-controls="scene" hidden>Visual</button></div>
       <div id="scene" hidden></div>
       <div class="task"><div class="statement"><h2>${heading}</h2><p>${arithmetic(q.prompt).replace(/(\d+(?:\.\d+)? (?:inches|mAs|mA|kVp|mR|µGy|mGy|mm|ms|s)\b)/g, "<b>$1</b>")}</p>${table(q.table)}${precision ? `<small>${precision}</small>` : ""}</div>
 <form>${q.fields
   .filter((f) => !f.order)
   .map((f) =>
     f.options
       ? `<label class="answer">${f.label}<select required><option value="">Choose</option>${f.options.map((x) => `<option>${x}</option>`).join("")}</select></label>`
       : `<label class="answer"><input inputmode="${f.fraction ? "text" : "decimal"}" required maxlength="32" autocomplete="off" placeholder="Enter answer"> ${f.unit || "Answer"}</label>`,
   )
   .join("")}${order ? '<div id="order"></div>' : ""}
 <div class="lablinks task-actions"><button type="button" id="need-help" aria-expanded="false" aria-controls="tips">Need help? ＋</button><button type="button" id="skip">Skip</button><button class="primary">Check answer</button></div></form>
 <div id="feedback" aria-live="polite"></div></div>`;
      const toggle = $("#visual-toggle"),
        scene = $("#scene");
      function setGraphic(content) {
        scene.innerHTML = content;
        const visible =
          !!content && localStorage.getItem("math-visual") !== "off";
        root.classList.toggle("illustrated", visible);
        toggle.hidden = !content;
        toggle.setAttribute("aria-checked", String(visible));
        scene.hidden = !visible;
      }
      setGraphic(graphic);
      toggle.onclick = () => {
        localStorage.setItem("math-visual", scene.hidden ? "on" : "off");
        setGraphic(diagram(q, locked));
      };
      $("#lookup").innerHTML = usesGrid(q) ? gridDrawer() : "";
      const trigger = $("#need-help");
      const tips = document.createElement("div");
      tips.id = "tips";
      tips.hidden = true;
      trigger.closest("form").append(tips);
      tips.innerHTML = `${advice.hint ? '<button type="button">Hint</button>' : ""}<button type="button">Formula</button><p></p>`;
      const controls = [...tips.querySelectorAll("button")];
      function selectHint(btn) {
        controls.forEach((x) =>
          x.setAttribute("aria-pressed", String(x === btn)),
        );
        tips.querySelector("p").innerHTML =
          btn.textContent === "Hint"
            ? advice.hint
            : `<span class="notation">${formula(q)}</span>${advice.formula}`;
      }
      controls.forEach((btn) => (btn.onclick = () => selectHint(btn)));
      trigger.onclick = () => {
        tips.hidden = !tips.hidden;
        trigger.setAttribute("aria-expanded", String(!tips.hidden));
        trigger.textContent = tips.hidden ? "Need help? ＋" : "Hide help −";
        if (!tips.hidden) selectHint(controls[0]);
      };

      if (q.comparison) {
        const scratch = document.createElement("details");
        scratch.innerHTML =
          `<summary>Calculation table · optional</summary><p>Choose one reference for every row. Only your final answer is graded.</p><label>Reference kVp, SID and grid <input placeholder="Voltage, distance, grid"></label>` +
          table([
            ["ID", "mAs", "After kVp", "After SID", "After grid"],
            ...q.comparison.rows.map(([id]) => [
              id,
              ...["mAs", "voltage", "distance", "grid"].map(
                (x) =>
                  `<input inputmode="decimal" aria-label="${id} ${x}" size="6">`,
              ),
            ]),
          ]);
        $(".statement").after(scratch);
      }
      if (order) {
        const box = $("#order");
        box.insertAdjacentHTML(
          "beforebegin",
          `<small>${q.descending ? "Greatest → least" : "Least → greatest"} · Drag rows, tap two to swap or use arrow keys.</small>`,
        );
        let picked = null,
          from = null;
        function draw() {
          box.innerHTML = order
            .map(
              (id, j) =>
                `<button type="button" data-pos="${j}" aria-pressed="${picked === j}">⠿　${j + 1}　Technique ${id}</button>`,
            )
            .join("");
        }
        function move(i, j, swap = false) {
          if (i == null || j == null || j < 0 || j >= order.length || locked)
            return;
          if (swap) [order[i], order[j]] = [order[j], order[i]];
          else order.splice(j, 0, ...order.splice(i, 1));
          picked = null;
          draw();
          box.children[j].focus({ preventScroll: true });
        }
        let anchor, slot, spacing;
        box.onpointerdown = (e) => {
          const btn = e.target.closest("[data-pos]");
          if (!btn || from != null) return;
          from = slot = +btn.dataset.pos;
          anchor = e.clientY;
          spacing = box.children[1].offsetTop - box.children[0].offsetTop;
          box.setPointerCapture(e.pointerId);
          btn.classList.add("lifted");
        };
        box.onpointermove = (e) => {
          if (from == null) return;
          const delta = Math.max(
            -from * spacing,
            Math.min((order.length - 1 - from) * spacing, e.clientY - anchor),
          );
          slot = from + Math.round(delta / spacing);
          Array.from(box.children).forEach((b, i) => {
            const shift =
              i === from
                ? delta
                : i > from && i <= slot
                  ? -spacing
                  : i < from && i >= slot
                    ? spacing
                    : 0;
            b.style.transform = `translateY(${shift}px)`;
          });
        };
        box.onpointercancel = () => {
          from = null;
          draw();
        };
        function tap(i) {
          if (picked == null) {
            picked = i;
            draw();
            box.children[i].focus({ preventScroll: true });
          } else move(picked, i, true);
        }
        box.onpointerup = (e) => {
          const i = from,
            j = slot;
          from = null;
          if (i != null && i === j) tap(i);
          else if (j != null) move(i, j);
          else draw();
        };
        box.onclick = (e) => {
          if (!e.detail && e.target.dataset.pos != null)
            tap(+e.target.dataset.pos);
        };
        box.onkeydown = (e) => {
          if (["ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault();
            const i = +e.target.dataset.pos;
            move(i, i + (e.key === "ArrowUp" ? -1 : 1));
          }
        };
        draw();
      }
      function submit(skip) {
        if (locked || !root.isConnected) return;

        const answers = skip
          ? []
          : [...root.querySelectorAll(".answer input,.answer select")]
              .map((x) => x.value)
              .concat(order ? [order.join("")] : []);
        const checks = answers.map((x, i) => grade(q.fields[i], x, strict));
        const ok = !skip && checks.every((c) => c.ok);

        locked = true;
        const notes = checks
          .map((c) => c.note)
          .filter(Boolean)
          .join(" ");
        number++;
        if (!skip) {
          answered++;
          recordAnswer(key, ok);
          if (ok) right++;
        }
        history.push({
          q,
          answers,
          status: skip ? "Skipped" : ok ? "Correct" : "Incorrect",
        });
        root.querySelector("form").hidden = true;
        setGraphic(diagram(q, true));
        const last = number === count;
        $("#feedback").innerHTML =
          `<section class="response ${ok ? "success" : "correction"}"><h3>${skip ? "Skipped" : ok ? "✓ Correct" : "Incorrect"}</h3>${compare(q, answers, esc)}${notes ? "<p>" + notes + "</p>" : ""}
 <details ${ok ? "" : "open"}><summary>Steps</summary>${work(q)}</details></section>
 <div class="lablinks"><button class="primary" id="next">${last ? "See results" : "Next question"}</button><button id="similar">Generate similar</button></div>`;
        $("#next").onclick = () => next();
        {
          $("#similar").onclick = () => {
            if (last) {
              count = number + 1;
            }
            next(similar(q));
          };
        }
      }
      $("#skip").onclick = () => submit(true);
      root.querySelector("form").onsubmit = (e) => {
        e.preventDefault();
        submit(false);
      };
      study.scrollIntoView({ block: "start" });
    }
    next();
  }
}
