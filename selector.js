import { flashcards, session } from "./review.js?v=25";
import { quiz } from "./quiz.js?v=25";
import { states } from "./mastery.js";

export function selectStudy({
  main,
  mode,
  code,
  topic,
  classes,
  codes,
  level,
  inCourse,
  items,
  deck,
  esc,
  value,
  save,
  state,
  standard,
}) {
  const cards = mode === "flashcards",
    exam = mode === "exams";
  const selected = classes.find((c) => codes(c).includes(code));
  const available = classes.filter((c) =>
    codes(c).some((n) => deck.concat(items).some((q) => inCourse(q, n))),
  );
  const initial = location.hash.split("/")[3];
  const $ = (s) => main.querySelector(s);
  const checked = (s) =>
    [...main.querySelectorAll(s + " input:checked")].map((el) => el.value);
  const check = (v, name, on) =>
    `<label><input type="checkbox" value="${esc(v)}" ${on ? "checked" : ""}>${esc(name)}</label>`;
  main.innerHTML = `<h1>${cards ? "Flashcards" : exam ? "Exams" : "Practice questions"}</h1>
    <p>${cards ? "Reveal the answer and rate your recall." : exam ? "Choice questions only. Review your score and answers at the end." : "Check each answer and schedule your next review."}</p>
    <fieldset id="builder" class="panel pad">
    <label>Class<select id="class-filter"><option value="">All classes</option>${available.map((c) => `<option value="${codes(c)[0]}" ${c === selected ? "selected" : ""}>${esc(c[0])}</option>`).join("")}</select></label>
    <div id="level-heading" class="row"></div><div id="levels" class="checks"></div><div id="sets"></div>
    <div class="study-options">${
      exam
        ? '<label>Exam length<select id="length"><option>10</option><option selected>20</option><option>50</option><option>100</option></select></label>'
        : `
      <label>Review status<select id="status-filter"><option value="">All statuses</option>${Object.entries(
        states,
      )
        .map(
          ([k, n]) =>
            `<option value="${k}" ${initial === k ? "selected" : ""}>${n}</option>`,
        )
        .join("")}</select></label>
      <label>Session size <output></output><input id="length" type="range" min="1"></label>`
    }</div>
    <div id="extras" class="checks"></div></fieldset><section class="panel pad study" id="study"></section>`;
  const host = $("#study"),
    length = $("#length");
  let pool = [],
    size = 20,
    all = false;
  const toggle = (id, label) =>
    `<button type="button" class="blue" id="${id}">${label}</button>`;
  $("#class-filter").onchange = (e) => {
    const target = "#" + mode + (e.target.value ? "/" + e.target.value : "");
    if (location.hash === target) location.hash = mode;
    else location.hash = target;
  };
  if (selected && codes(selected).length > 1) {
    $("#levels").innerHTML =
      codes(selected)
        .map((n, i) =>
          check(
            n,
            n === "217"
              ? "Positioning III · Comprehensive"
              : level(selected, i) + " · RAD " + n,
            n === code,
          ),
        )
        .join("");
    $("#level-heading").innerHTML="<strong>Course levels</strong>"+toggle("every","Select all");
    $("#every").onclick = () => {
      const on=checked("#levels").length!==codes(selected).length;
      main.querySelectorAll("#levels input").forEach(el=>el.checked=on);
      sets();
    };
    $("#levels").onchange = () => sets();
  }
  function sets(preselect = "") {
    const levels = selected
      ? codes(selected).length === 1
        ? codes(selected)
        : checked("#levels")
      : [];
    if($("#every"))$("#every").textContent=levels.length===codes(selected).length?"Clear all":"Select all";
    const matches = (q) =>
      !selected ||
      (levels.includes("217") ? codes(selected) : levels).some((n) =>
        inCourse(q, n),
      );
    pool = items.filter(matches);
    const units = [...new Set(pool.map((q) => q.unit))];
    const chosen = units.find(
      (u) => u.toLowerCase() === preselect.toLowerCase(),
    );
    $("#sets").innerHTML =
      selected && !exam && units.length
        ? `<div class="row"><strong>Study sets</strong>${toggle("toggle", "Clear all")}</div><div id="units" class="checks">${units.map((u) => check(u, u, !chosen || chosen === u)).join("")}</div>`
        : "";
    if ($("#toggle"))
      $("#toggle").onclick = () => {
        const on = checked("#units").length !== units.length;
        main
          .querySelectorAll("#units input")
          .forEach((el) => (el.checked = on));
        start();
      };
    $("#extras").innerHTML = exam
      ? ""
      : (selected && pool.some((q) => q.focus === "Exact numbers")
          ? check("numbers", "Exact numbers only", false)
          : "") +
        (pool.some((q) => !standard(q))
          ? check("supplement", "Include supplemental material", false)
          : "");
    if (cards && selected && pool.some((q) => q.region)) {
      $("#extras").insertAdjacentHTML(
        "beforeend",
        `<label>Projection cards<select id="part-filter"></select></label>`,
      );
    }
    start();
    if (
      !pool.length &&
      selected &&
      levels.length &&
      !cards &&
      deck.some(matches)
    ) {
      host.innerHTML = `<h2>No choice questions in this class yet</h2><a class="blue" href="#flashcards/${levels[0]}">Study flashcards instead →</a>`;
    }
  }
  function start() {
    const units = checked("#units"),
      extras = checked("#extras"),
      status = $("#status-filter")?.value,
      region = $("#part-filter");
    if ($("#toggle"))
      $("#toggle").textContent =
        units.length === main.querySelectorAll("#units input").length
          ? "Clear all"
          : "Select all";
    const eligible = pool.filter(
      (q) =>
        (!$("#units") || units.includes(q.unit)) &&
        (standard(q) || extras.includes("supplement")) &&
        (!extras.includes("numbers") || q.focus === "Exact numbers") &&
        (!status || state(q, mode) === status),
    );
    if(region){
      const previous=region.value;
      const options=new Map(eligible.filter(q=>q.region).map(q=>[q.region,q.front.split(" · ")[0]]));
      region.replaceChildren(new Option("All material",""),...[...options].map(([id,name])=>new Option(name,id,false,id===previous)));
      region.parentElement.hidden=!options.size;
    }
    const list=region?.value?eligible.filter(q=>q.region===region.value):eligible;
    if (!exam) {
      const max=Math.min(100,list.length);
      length.min = list.length ? 1 : 0;
      length.max = max;
      length.value = all ? max : Math.min(size,max);
      length.disabled = list.length < 2;
      $("output").textContent = length.value + " / " + max;
    }
    if (!list.length) {
      host.innerHTML =
        "<h2>No matching items</h2><p>Choose another class, set or review status.</p>";
      return;
    }
    const limit = Math.min(100,list.length, Number(length.value));
    if (exam) {
      host.innerHTML = `<h2>${limit} questions</h2><button class="primary">Start exam</button>`;
      host.querySelector("button").onclick = () =>
        quiz(host, list, true, esc, save, value, limit);
    } else if (cards) flashcards(host, list, esc, save, value, limit);
    else
      session(
        host,
        list,
        value,
        (ready) => quiz(host, ready, false, esc, save, value, limit),
        limit,
      );
  }
  for (const id of ["#sets", "#extras", "#status-filter"])
    if ($(id)) $(id).onchange = start;
  length.oninput = () => {
    size = Number(length.value);
    all = length.value === length.max;
    start();
  };
  sets(topic);
  // Rebuild from the new library without losing a student's current selections.
  return (choices, cardsPool) => {
    const selectedUnits = checked("#units");
    const selectedExtras = checked("#extras");
    const region = $("#part-filter")?.value;
    const allUnits = selectedUnits.length === main.querySelectorAll("#units input").length;
    deck = cardsPool;
    items = cards ? deck : choices;
    sets();
    if (!allUnits) main.querySelectorAll("#units input").forEach(el => {
      el.checked = selectedUnits.includes(el.value);
    });
    main.querySelectorAll("#extras input").forEach(el => {
      el.checked = selectedExtras.includes(el.value);
    });
    start();
    const part = $("#part-filter");
    if (region && part && [...part.options].some(o => o.value === region)) {
      part.value = region;
      start();
    }
  };
}
