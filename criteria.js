const preference = "guide-criteria-mode";
const missing = "Evaluation criteria unavailable for this projection.";
const method = "Method description only · no separate evaluation list";
const sections = {
  "knee/lateral": [
    ["Flexion and alignment", 0],
    ["Rotation", 1, 3],
    ["Central ray angle", 2],
    ["Patella and joint spaces", 4, 5],
  ],
  "chest/lateral": [
    ["Coverage", 0, 1],
    ["Rotation and posture", 2, 3],
    ["Thoracic spine", 4],
    ["Contours and vessels", 5, 6],
  ],
  "chest/pa": [
    ["Coverage", 0],
    ["Rotation and alignment", 1, 2, 3, 4],
    ["Respiration", 5],
    ["Contours and vessels", 6, 7, 8],
  ],
  "pelvis-proximal-femora/ap": [
    ["Coverage", 0],
    ["Centering and symmetry", 1, 2],
    ["Proximal femora", 3],
  ],
  "foot/ap": [
    ["Frontal view", 0, 1, 2, 4],
    ["Axial comparison", 3],
  ],
  "toes/ap": [
    ["Frontal view", 0, 1, 2],
    ["Axial comparison", 3],
  ],
};
export function groupsFor(id, lines) {
  const groups = sections[id];
  if (!groups) return [["", ...lines]];
  const indices = groups.flatMap((g) => g.slice(1));
  if (new Set(indices).size !== lines.length || indices.some((i) => !lines[i]))
    return [["", ...lines]];
  return groups.map(([heading, ...items]) => [
    heading,
    ...items.map((i) => lines[i]),
  ]);
}
export function criteriaFor(data, id) {
  const r = data?.records?.[id];
  if (
    !["method-description-only", "source-checked-draft"].includes(r?.status) ||
    !Array.isArray(r.complete) ||
    !r.complete.length ||
    !Array.isArray(r.essential) ||
    !Array.isArray(r.sourcePages) ||
    !r.essential?.length ||
    !r.sourcePages?.length ||
    !Array.isArray(r.routine) ||
    r.routine.some((key) => !data.routine?.[key])
  )
    return null;
  return { ...r, checks: r.routine.map((key) => data.routine[key]) };
}
export function guideView(part, view, data) {
  const id = part.id + "/" + view.id,
    criteria = criteriaFor(data, id);
  return {
    ...view,
    id,
    part,
    criteria,
    evaluation: criteria ? [...criteria.complete, ...criteria.checks] : [],
  };
}
function source(r) {
  return (
    (r.status === "method-description-only" ? method : "Source-checked draft") +
    " · Merrill’s 15e · PDF " +
    (r.sourcePages.length === 1 ? "p. " : "pp. ") +
    r.sourcePages.join(", ")
  );
}
export function criteriaAnswer(v) {
  if (!v.criteria) return missing;
  const lines = groupsFor(v.id, v.criteria.complete).map(
    ([heading, ...items]) =>
      [heading, ...items.map((line) => "• " + line)].filter(Boolean).join("\n"),
  );
  if (v.criteria.checks.length)
    lines.push(
      ["Routine checks", ...v.criteria.checks.map((s) => "• " + s)].join("\n"),
    );
  return [...lines, source(v.criteria)].join("\n\n");
}
export function criteriaSearch(v) {
  return [...v.evaluation, ...(v.criteria?.essential || [])].join(" ");
}
export function bindCriteria(host, v, esc) {
  const r = v.criteria;
  if (!r) {
    host.textContent = missing;
    return;
  }
  let mode = "complete";
  try {
    if (localStorage.getItem(preference) === "essential") mode = "essential";
  } catch {}
  const list = (lines) =>
    "<ul>" + lines.map((s) => "<li>" + esc(s) + "</li>").join("") + "</ul>";
  host.innerHTML = `<div class="row criteria-head"><strong>Evaluation criteria</strong><div role="group" aria-label="Evaluation criteria detail"><button type="button" data-mode="essential">Essential</button><button type="button" data-mode="complete">Complete</button></div></div>
 <small>${esc(source(r))}</small><div class="criteria-body"></div>`;
  const buttons = host.querySelectorAll("[data-mode]");
  function draw() {
    for (const b of buttons)
      b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
    const routine = r.checks.length
      ? mode === "complete"
        ? "<h4>Routine checks</h4>" + list(r.checks)
        : "<details><summary>Routine checks</summary>" +
          list(r.checks) +
          "</details>"
      : "";
    host.querySelector(".criteria-body").innerHTML =
      groupsFor(v.id, r[mode])
        .map(
          ([heading, ...lines]) =>
            (heading ? "<h4>" + esc(heading) + "</h4>" : "") + list(lines),
        )
        .join("") + routine;
  }
  for (const b of buttons)
    b.onclick = () => {
      mode = b.dataset.mode;
      try {
        localStorage.setItem(preference, mode);
      } catch {}
      draw();
    };
  draw();
}
