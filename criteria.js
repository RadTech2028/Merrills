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
    evaluation: criteria ? [...criteria.essential, ...criteria.checks] : [],
  };
}
function source(r) {
  return (
    (r.status === "method-description-only" ? method + " · " : "") +
    "Merrill’s 15e · PDF " +
    (r.sourcePages.length === 1 ? "p. " : "pp. ") +
    r.sourcePages.join(", ")
  );
}
export function criteriaAnswer(v) {
  if (!v.criteria) return missing;
  const lines = groupsFor(v.id, v.criteria.essential).map(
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
  return [...v.evaluation, ...(v.criteria?.complete || [])].join(" ");
}
export function bindCriteria(host, v, esc) {
  const r = v.criteria;
  if (!r) {
    host.textContent = missing;
    return;
  }
  const list = (lines) =>
    "<ul>" +
    lines.map((line) => "<li>" + esc(line) + "</li>").join("") +
    "</ul>";
  const groups = groupsFor(v.id, r.essential)
    .map(
      ([heading, ...lines]) =>
        (heading ? "<h4>" + esc(heading) + "</h4>" : "") + list(lines),
    )
    .join("");
  host.innerHTML = `<div class="row criteria-head"><strong>Evaluation Criteria</strong>
    <a class="blue" href="#criteria/${esc(v.id)}">Quiz this projection</a></div>
    ${r.status === "method-description-only" ? "<small>" + esc(method) + "</small>" : ""}
    <div class="criteria-body">${groups}
    <details><summary>${r.checks.length ? "Routine checks & source" : "Source"}</summary>
    ${r.checks.length ? list(r.checks) : ""}<small>${esc(source(r))}</small></details></div>`;
}
