export const states = {
  again: "Needs practice",
  hard: "Hard",
  due: "Due",
  good: "Confident",
  new: "Unseen",
};
export function status(row, attempt, now = Date.now()) {
  if (attempt && (!row || attempt.time >= row.time || !attempt.value.correct)) {
    if (!attempt.value.correct) return "again";
    if (!row || attempt.time >= row.time)
      return now - attempt.time >= 14 * 86400000 ? "due" : "good";
  }
  if (!row) return "new";
  const { label, due } = row.value;
  if (label === "Again") return "again";
  if (due <= now || now - row.time >= 14 * 86400000) return "due";
  return label === "Hard" ? "hard" : "good";
}
export function bar(items, state, href) {
  const counts = {};
  for (const item of items) {
    const key = state(item);
    counts[key] = (counts[key] || 0) + 1;
  }
  const tag = href ? "a" : "span";
  return (
    '<div class="segments">' +
    Object.keys(states)
      .filter((k) => counts[k])
      .map(
        (k) =>
          `<${tag} class="tone ${k}" style="flex:${counts[k]}" title="${states[k]} · ${counts[k]}" aria-label="${states[k]} · ${counts[k]}" ${href ? 'href="' + href(k) + '"' : ""}></${tag}>`,
      )
      .join("") +
    "</div>"
  );
}
