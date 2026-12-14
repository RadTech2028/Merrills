import { teach, lessons } from "./learn.js?v=16";
import { diagram, guidance } from "./visual.js?v=16";
import { topics, levels, groups, conversions, grid } from "./topics.js";
import { generate, grade, gridName } from "./engine.js?v=16";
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
function work(q) {
  const lines = [guidance(q).formula, ...q.steps];
  const final = q.fields
    .filter((f) => !f.order)
    .map((f) => f.rounded + (f.unit === ":1" ? "" : " ") + f.unit)
    .join(" · ");
  if (final) lines.push("Result · " + final);
  return "<ol>" + lines.map((line) => `<li>${line}</li>`).join("") + "</ol>";
}
function compare(q, answers, esc) {
  const list = (values) =>
    values
      .map((v, i) => {
        const f = q.fields[i];
        return `<div>${esc(v)}${f.unit === ":1" ? ":1" : " " + f.unit}</div>`;
      })
      .join("") || "Skipped";
  return `<div class="comparison"><div><small>Your answer</small>${list(answers)}</div><div><small>Correct answer</small>${list(q.fields.map((f) => f.rounded))}</div></div>`;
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
  groups
    .map(
      (title, n) =>
        `<section class="topic-group"><h2>${title}</h2><div class="topics">${ids
          .filter((id) => topics[id][1] === n)
          .map(render)
          .join("")}</div></section>`,
    )
    .join("");
function reference() {
  const tips = {
    basic: "25% means one quarter. To find 25% of 80, divide 80 by 4.",
    units:
      "Seconds to milliseconds → multiply by 1,000.\nMilliseconds to seconds → divide by 1,000.",
    mas: "Multiply current by seconds to get mAs. Divide mAs by current to find seconds.",
    reciprocity: "Keep mAs steady. Twice the current needs half the time.",
    direct:
      "Twice the mAs gives twice the exposure when everything else stays the same.",
    inverse:
      "Divide old distance by new distance. Multiply the original intensity by that number twice.",
    maintain:
      "Divide new SID by old SID. Multiply the original mAs by that number twice.",
    kv: "Raise kVp by 15% → halve mAs.\nLower kVp by 15% → double mAs.",
    ratio: "Divide strip height by gap width. Use the same unit for both.",
    grid: "Divide mAs by the old grid factor. Multiply by the new factor.",
    big: "Adjust mAs for distance, then the grid, then kVp. Round once at the end.",
    combined:
      "Start with the original exposure. More mAs raises it. More distance or a stronger grid lowers it.",
    mixed:
      "Find the mAs for constant exposure first. Then double or halve it as requested.",
    rank: "Compare one change at a time. Rank the resulting scores in the requested direction.",
    hvl: "Each layer halves what remains. After two layers, a quarter remains.",
    filter: "Add inherent and added filtration to get total filtration.",
    photon:
      "A slowing electron releases the energy it loses. Subtract the energy left from the starting energy.",
    path: "Find the stated percentage of the original value. Add it for an increase or subtract it for a decrease.",
    protect: "Multiply dose per exposure by the number of equal exposures.",
    heat: "Multiply kVp by mAs, then by the supplied generator factor and exposure count.",
  };
  return `<details class="quick-guide"><summary>Quick reference</summary><div class="lablinks"><button type="button" id="print-math">Print reference</button></div><div class="sheet">
 ${grouped((id) => `<div class="equation"><b>${name(id)}</b><p>${tips[id]}</p></div>`)}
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
export function lab(main, { code, unit, account, esc }) {
  const practicing = ["practice", "mixed", "exam"].includes(code);
  const topic = ids.includes(unit) ? unit : null;
  const key = "rad:math:attempts:" + account;
  const total = () => Number(localStorage.getItem(key)) || 0;
  main.innerHTML = `<div class="lab"><div class="lab-top"><h1><span aria-hidden="true">÷</span> Math Lab</h1><div class="lab-tabs"><a href="#math" ${practicing ? "" : 'aria-current="page"'}>Learn</a><a href="#math/practice" ${practicing ? 'aria-current="page"' : ""}>Practice</a></div><small id="local-total"></small></div><div id="workspace"></div></div>`;
  const host = main.querySelector("#workspace"),
    $ = (s) => host.querySelector(s);
  const refresh = () =>
    (main.querySelector("#local-total").textContent = total()
      ? total() + " practiced on this device"
      : "RAD 101");
  refresh();
  if (practicing) setup();
  else if (code === "learn" && topic) {
    host.innerHTML = `<div class="lesson-nav">${link("", "‹ All lessons")}${link("practice/" + topic, "Practice this topic →")}</div><h2 class="lesson-title">${name(topic)}</h2><section id="teach"></section>${needsGrid(topic) ? gridDrawer() : ""}`;
    teach($("#teach"), topic);
  } else {
    host.innerHTML =
      grouped(
        (id) =>
          `<a class="topic" href="#math/learn/${id}"><b>${name(id)}</b><small>${lessons[id][0]}</small></a>`,
      ) + reference();
    $("#print-math").onclick = () => window.print();
    if (["reference", "grid"].includes(code)) $(".quick-guide").open = true;
  }
  function setup() {
    host.innerHTML = `<form id="options"><div class="pick-heading"><h2>Choose one or more topics</h2><button type="button" id="toggleTopics"></button></div>
 ${grouped((id) => `<label class="pick"><input type="checkbox" name="topic" value="${id}" ${(topic ? topic === id : id !== "heat") ? "checked" : ""}>${name(id)}</label>`)}
 <div class="session-settings"><label>Difficulty<select name="difficulty">${levels.map((x, i) => `<option value="${i}">${x}</option>`).join("")}</select></label>
 <label>Questions<select name="count">${[5, 10, 15, 20, 30, 50, 100].map((x) => `<option ${x === 10 ? "selected" : ""}>${x}</option>`).join("")}<option value="0">Unlimited</option></select></label>
 <label class="pick"><input type="checkbox" name="strict">Strict rounding</label>
 <button class="primary">Start practice</button></div><p class="local-note">Only the number of problems you try is saved on this device.</p></form><div id="study"></div>`;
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
        pool = data.getAll("topic");
      if (!pool.length) return;
      e.target.remove();
      run(
        pool,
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
      study.innerHTML = `<section class="panel pad"><h2>Practice complete</h2><p>${answered} attempted · ${right} correct · ${number - answered} skipped</p><div class="lablinks"><button class="primary">Practice again</button>${link("", "Learn")}</div></section>`;
      $("button.primary").onclick = () => run(pool, count, d, strict);
      scrollTo(0, 0);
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
       <div class="task"><div class="statement"><h2>${heading}</h2><p>${q.prompt.replace(/(\d+(?:\.\d+)? (?:inches|mAs|mA|kVp|mR|µGy|mGy|mm|ms|s)\b)/g, "<b>$1</b>")}</p>${table(q.table)}</div>
 <form>${q.fields
   .filter((f) => !f.order)
   .map(
     (f) =>
       `<label class="answer"><input inputmode="decimal" required maxlength="20" pattern="[0-9]*[.]?[0-9]+" autocomplete="off" placeholder="Enter answer"> ${f.unit || "Answer"}</label>`,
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
        tips.querySelector("p").textContent =
          btn.textContent === "Hint" ? advice.hint : advice.formula;
      }
      controls.forEach((btn) => (btn.onclick = () => selectHint(btn)));
      trigger.onclick = () => {
        tips.hidden = !tips.hidden;
        trigger.setAttribute("aria-expanded", String(!tips.hidden));
        trigger.textContent = tips.hidden ? "Need help? ＋" : "Hide help −";
        if (!tips.hidden) selectHint(controls[0]);
      };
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
        if (locked || !root.isConnected) return;

        const answers = skip
          ? []
          : [...root.querySelectorAll("input")]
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
          if (ok) right++;
          try {
            localStorage.setItem(key, String(total() + 1));
            refresh();
          } catch {
            main.querySelector("#local-total").textContent =
              "Count unavailable";
          }
        }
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
