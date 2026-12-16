// Class coverage takes precedence over registry relevance. A mention of
// ARRT in a question (for example, professional history) is not a scope.
export function scope(item) {
  if (item.classWritten === true) return "class";
  if (item.classWritten === false && item.arrt2027Listed === true)
    return "arrt-only";
  return item.studyScope || "class";
}

export const registry = (item) => scope(item) === "arrt-only";
export const standard = (item) => scope(item) !== "supplemental";
export const badge = (item) =>
  registry(item) ? '<span class="registry-badge">ARRT</span>' : "";

export function studyLibrary(
  allParts,
  allChoices,
  allCards,
  arrt,
  supplemental,
) {
  const visible = (item) => arrt || !registry(item);
  // Filter the nested lists too, so navigation and section totals use
  // exactly the same projections as the quizzes.
  const parts = allParts
    .map((part) => ({
      ...part,
      views: part.views.filter(
        (v) => visible(v) && (supplemental || standard(v)),
      ),
    }))
    .filter((p) => p.views.length);
  return {
    parts,
    choices: allChoices.filter(visible),
    deck: allCards.filter(visible),
  };
}
