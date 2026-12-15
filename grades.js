import { keep, local } from "./personal.js";
const present = (x) => x !== "" && x != null;
const valid = (n, max = 100) =>
  present(n) && Number.isFinite(+n) && +n >= 0 && +n <= max;
export function gradeSummary(groups, forecast = false) {
  let total = 0,
    weighted = 0,
    used = 0;
  for (const g of groups) {
    if (!valid(g.weight))
      return { error: "Enter a weight from 0 to 100 for every category." };
    total += +g.weight;
    let points = 0,
      earned = 0;
    for (const row of g.rows) {
      const score = forecast && present(row.what) ? row.what : row.score;
      if (!present(score)) continue;
      if (!valid(row.max, 1e8) || +row.max === 0 || !valid(score, +row.max))
        return {
          error:
            "Enter positive possible points and scores between zero and the possible points.",
        };
      points += +row.max;
      earned += +score;
    }
    if (points) {
      weighted += (earned / points) * g.weight;
      used += +g.weight;
    }
  }
  return { total, used, percent: used ? (weighted / used) * 100 : null };
}
export function required(groups, row, target) {
  if (!valid(target) || !valid(row.max, 1e8) || +row.max <= 0) return null;
  const scenarios = [0, +row.max].map((what) =>
    gradeSummary(
      groups.map((g) => ({
        ...g,
        rows: g.rows.map((r) => (r === row ? { ...r, what } : r)),
      })),
      true,
    ),
  );
  const [a, b] = scenarios;
  if (
    a.error ||
    b.error ||
    Math.abs(a.total - 100) > 1e-7 ||
    Math.abs(a.used - 100) > 1e-7 ||
    !(b.percent > a.percent)
  )
    return null;
  return ((target - a.percent) * 100) / (b.percent - a.percent);
}
export function calculator(root, account, code, esc) {
  const key = "course-grades:" + account + ":" + code;
  const data = local(key, { groups: [], pass: "", target: "" });
  const groups = data.groups;
  function input(obj, key, label, text = false) {
    return `<label>${label}<input data-field="${key}" ${text ? 'maxlength="60"' : 'type="number" min="0" step="any"'} value="${esc(obj[key] ?? "")}"></label>`;
  }
  function draw() {
    root.innerHTML = `<p>Unofficial · saved in this browser for RAD ${code}. Blank scores are ungraded. Zero counts. Assignments within a category are weighted by points.</p>
 <div class="grade-fields">${input(data, "pass", "Passing %")}${input(data, "target", "Target final %")}</div>
 <output aria-live="polite"></output>
 ${groups
   .map(
     (
       g,
       i,
     ) => `<section data-category="${i}"><div class="grade-fields">${input(g, "name", "Category", true)}${input(g, "weight", "Weight %")}<button data-action="delete">Remove category</button></div>
 ${g.rows.map((r, j) => `<div class="grade-fields" data-row="${j}">${input(r, "name", "Assignment", true)}${input(r, "score", "Earned")}${input(r, "max", "Possible")}${input(r, "what", "What if?")}<button data-action="remove">Remove</button><small></small></div>`).join("")}
 <button data-action="add">Add assignment</button></section>`,
   )
   .join("")}
 <button class="primary" data-action="category">Add category</button>
 <p>Current grade uses graded categories only. What-if scores replace actual scores in the projection only. For an upcoming exam, enter possible points and leave earned blank. Set a target and account for all other work to see the minimum needed.</p><small role="alert"></small>`;
    update();
  }
  function update() {
    const actual = gradeSummary(groups),
      future = gradeSummary(groups, true);
    const pct = (x) => (x == null ? "—" : x.toFixed(2) + "%");
    const full =
      Math.abs(future.total - 100) < 1e-7 &&
      Math.abs(future.used - 100) < 1e-7 &&
      groups.every((g) =>
        g.rows.every((r) => present(r.score) || present(r.what)),
      );
    const status =
      valid(data.pass) && actual.percent != null
        ? actual.percent >= +data.pass
          ? " · passing"
          : " · below passing"
        : "";
    root.querySelector("output").textContent =
      actual.error ||
      `Current ${pct(actual.percent)}${status} · ${future.error || (full ? "Projected final " : "What-if (scored work) ") + pct(future.percent)} · Weights ${+actual.total.toFixed(5)}% ${Math.abs(actual.total - 100) > 1e-7 ? "(must total 100%)" : ""}`;
    for (const el of root.querySelectorAll("[data-row]")) {
      const row =
        groups[el.closest("section").dataset.category].rows[el.dataset.row];
      const needed = required(groups, row, data.target);
      const remaining = groups.some((g) =>
        g.rows.some((r) => r !== row && !present(r.score) && !present(r.what)),
      );
      el.querySelector("small").textContent =
        present(row.score) || !present(data.target)
          ? ""
          : remaining || needed == null
            ? "Complete other categories and estimates to calculate the target."
            : needed > 100 + 1e-8
              ? "Target exceeds 100% on this assignment."
              : `Minimum for target · ${Math.max(0, Math.ceil(needed * 100 - 1e-7) / 100)}% (${Math.max(0, Math.ceil(needed * row.max - 1e-7) / 100)} points)`;
    }
  }
  function store() {
    root.querySelector("[role=alert]").textContent = keep(key, data)
      ? ""
      : "Unable to save in this browser.";
  }
  root.oninput = (e) => {
    const g = groups[e.target.closest("section")?.dataset.category],
      r = g?.rows[e.target.closest("[data-row]")?.dataset.row];
    (r || g || data)[e.target.dataset.field] = e.target.value;
    update();
    store();
  };
  root.onclick = (e) => {
    const action = e.target.dataset.action;
    if (!action) return;
    const i = e.target.closest("section")?.dataset.category;
    if (action === "category") groups.push({ name: "", weight: "", rows: [] });
    if (action === "delete") {
      if (
        groups[i].rows.length &&
        !confirm("Remove this category and its assignments?")
      )
        return;
      groups.splice(i, 1);
    }
    if (action === "add")
      groups[i].rows.push({ name: "", score: "", max: "", what: "" });
    if (action === "remove")
      groups[i].rows.splice(e.target.closest("[data-row]").dataset.row, 1);
    draw();
    store();
  };
  draw();
}
