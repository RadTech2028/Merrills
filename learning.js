export const terms = [
  ["Fall · Semester 1", ["101", "103", "105", "107", "219"]],
  ["Spring · Semester 2", ["102", "104", "106", "108", "111"]],
  ["First summer", ["112"]],
  ["Fall · Semester 3", ["209", "213", "217", "221"]],
  ["Spring · Semester 4", ["214", "216", "218", "222"]],
  ["Final summer", ["215"]],
];
export function termIndex(profile, date = new Date()) {
  const month = date.getMonth(),
    year = date.getFullYear();
  const season = month >= 8 ? 0 : month < 5 ? 1 : 2;
  if (profile.year) {
    const level = year - Number(profile.year) + (season === 0 ? 2 : 1);
    return level < 0 || level > 1 ? -1 : level * 3 + season;
  }
  return ["Junior", "Senior"].includes(profile.stage)
    ? season + (profile.stage === "Senior" ? 3 : 0)
    : -1;
}
export function shuffle(list, random = Math.random) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export function optionsFor(q, random) {
  const choices = q.choices;
  if (
    choices.length === 2 &&
    choices.every((x) => /^(true|false)[.!]?$/i.test(x.trim()))
  )
    return choices
      .slice()
      .sort((a, b) => Number(/^true/i.test(b)) - Number(/^true/i.test(a)));
  const text = [q.question, q.explanation, ...choices].join("\n");
  if (
    q.type === "true-false" ||
    q.fixedOrder ||
    /\b(?:above|below|preceding|following answers|both (?:choices? )?[A-E1-5]|(?:option|answer|choice)s? [A-E1-5]|first (?:two|three)|last (?:two|three)|in order|sequence|ascending|descending)\b/i.test(
      text,
    ) ||
    /\b[A-E]\s*(?:and|or|&|,|\+)\s*[A-E]\b|^[A-E][.)]/m.test(text) ||
    choices.every((x) => /^\s*[<>≈+−-]?\d/.test(x))
  )
    return choices.slice();
  return shuffle(choices, random);
}
export function matchesAnswers(q, submitted) {
  const keys = [q.answer].flat();
  return (
    submitted.length > 0 &&
    new Set(submitted).size === submitted.length &&
    submitted.every((x) => keys.includes(x)) &&
    (q.type === "multiple-select"
      ? keys.length === submitted.length
      : submitted.length === 1)
  );
}
export function dailyPool(pool, current, state, seed) {
  let n = 2166136261;
  for (const ch of seed) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  const random = () =>
    (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  const list = shuffle(pool, random),
    selected = [],
    seen = new Set();
  const take = (test, count) => {
    for (const q of list) {
      if (!count || selected.length === 10) break;
      const key = q.question.trim().toLowerCase().replace(/\s+/g, " ");
      if (seen.has(key) || seen.has(q.id) || !test(q)) continue;
      seen.add(key);
      seen.add(q.id);
      selected.push(q);
      count--;
    }
  };
  const now = (q) =>
    [q.course, ...(q.relatedCourses || [])].some((c) =>
      current.includes(c.slice(4)),
    );
  const review = (q) => ["again", "hard", "due"].includes(state(q));
  take(review, 3);
  take((q) => !now(q) && state(q) !== "new" && !review(q), 2);
  take(now, 5);
  take((q) => state(q) !== "new", 2);
  take(now, 10);
  take(() => true, 10);
  return shuffle(selected, random);
}
