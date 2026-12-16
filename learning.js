export const terms = [
  ["Fall · Semester 1", ["101", "103", "105", "107", "219"]],
  ["Spring · Semester 2", ["102", "104", "106", "108", "111"]],
  ["First summer", ["112"]],
  ["Fall · Semester 3", ["209", "213", "217", "221"]],
  ["Spring · Semester 4", ["214", "216", "218", "222"]],
  ["Final summer", ["215"]],
];
export function termIndex(profile, date = new Date()) {
  // Approximate breaks, based on local calendar dates. December belongs to next spring.
  const day = (date.getMonth()+1)*100 + date.getDate();
  const year = date.getFullYear() + Number(day >= 1216);
  const season = day >= 1216 || day < 524 ? 1 : day < 820 ? 2 : 0;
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
