// Each technique has a position on one common kVp ladder. Going back
// traverses the very same steps, including after display rounding.
export const classroom = [
  ["A", 60, 200, 0.1, 40, 4],
  ["B", 69, 100, 0.1, 72, 3],
  ["C", 60, 300, 0.2, 72, 5],
  ["D", 69, 200, 0.05, 40, 1],
];
export function standardize(
  rows,
  ladder,
  ref = ladder.at(-1),
  sid = 72,
  grid = 1,
) {
  if (
    !Number.isFinite(sid) ||
    !Number.isInteger(grid) ||
    ladder.some(
      (v, j) =>
        !Number.isFinite(v) ||
        v <= 0 ||
        (j && v !== Math.round(ladder[0] * 1.15 ** j + 1e-9)),
    ) ||
    !ladder.includes(ref) ||
    ladder.length > 3 ||
    sid <= 0 ||
    grid < 1 ||
    grid > 6
  )
    throw RangeError("Invalid reference");
  return rows.map(([id, k, ma, t, d, g]) => {
    if (
      ![ma, t, d].every((v) => Number.isFinite(v) && v > 0) ||
      !Number.isInteger(g) ||
      g < 1 ||
      g > 6 ||
      !ladder.includes(k)
    )
      throw RangeError("Missing voltage step");
    const n = ladder.indexOf(ref) - ladder.indexOf(k);
    const initial = ma * t,
      volts = [initial];
    for (let j = 0; j < Math.abs(n); j++)
      volts.push(volts.at(-1) * (n > 0 ? 0.5 : 2));
    const distance = volts.at(-1) * (sid / d) ** 2;
    return { id, initial, volts, distance, result: (distance * grid) / g };
  });
}
export function comparison(
  q,
  { d, k, pick, num, fmt, voltage, gridName, field, variant },
) {
  const size = d === 0 ? 4 : pick([4, 5]);
  const ladder = Array.from(
    { length: d < 2 ? 2 : 3 },
    (_, j) => +fmt(voltage(k, j), 0),
  );
  const baseSID = pick([40, 48, 60, 72]),
    baseGrid = pick([1, 2, 3, 4]);
  const rows = [],
    values = [];
  for (let i = 0; i < size; i++) {
    for (let attempt = 0; attempt < 200; attempt++) {
      const row = [
        "ABCDE"[i],
        d === 0 ? k : pick(ladder),
        pick([100, 150, 200, 250, 300, 400]),
        pick([0.04, 0.05, 0.08, 0.1, 0.12, 0.15, 0.2]),
        d === 0 ? baseSID : pick([36, 40, 48, 60, 72]),
        d < 2 ? baseGrid : num(1, 6),
      ];
      const val = standardize([row], ladder)[0].result;
      if (
        val < 0.5 ||
        val > 180 ||
        values.some((v) => Math.abs(val - v) < 0.06 * Math.max(v, val))
      )
        continue;
      rows.push(row);
      values.push(val);
      break;
    }
  }
  if (rows.length !== size) throw Error("No distinct comparison");
  const ref = Math.max(...rows.map((row) => row[1]));
  const calc = standardize(rows, ladder, ref);
  const sorted = [...calc].sort((a, b) => a.result - b.result),
    lo = sorted[0],
    hi = sorted.at(-1);
  const kind =
    variant ??
    pick([
      "rank",
      "rank",
      "rank",
      "rank",
      "rank",
      "rank",
      "max",
      "min",
      "both",
      "factor",
    ]);
  q.comparison = { rows, ladder, ref, kind };
  q.table = [
    ["ID", "kVp", "mA", "Time (s)", "SID (in)", "Grid"],
    ...rows.map(([id, v, a, t, s, g]) => [
      id,
      v,
      a,
      t.toFixed(2),
      s,
      gridName(g),
    ]),
  ];
  q.title = {
    rank: "Rank the techniques",
    min: "Which gives the least exposure?",
    max: "Which gives the most exposure?",
    both: "Find both extremes",
    factor: "Compare two exposures",
  }[kind];
  q.prompt = {
    rank: "Arrange the rows from least to greatest receptor exposure.",
    min: "Select the lowest receptor exposure.",
    max: "Select the highest receptor exposure.",
    both: "Select the lowest and highest receptor exposures.",
    factor: `Find the exposure ratio of ${hi.id} to ${lo.id}. Divide the exposure for ${hi.id} by the exposure for ${lo.id}.`,
  }[kind];
  q.prompt += ` The voltage sequence is ${ladder.join(" → ")} kVp.`;
  const addChoice = (label, x) =>
    q.fields.push({
      unit: "",
      label,
      options: rows.map((r) => r[0]),
      rounded: x,
      exact: x,
    });
  if (kind === "rank") {
    q.descending = pick([true, false]);
    if (q.descending) {
      sorted.reverse();
      q.prompt = q.prompt.replace("least to greatest", "greatest to least");
    }
    const order = sorted.map((v) => v.id).join("");
    q.fields.push({ order: true, unit: "", exact: order, rounded: order });
    const start = rows.map((x) => x[0]);
    for (let i = size - 1; i > 0; i--) {
      const j = num(0, i);
      [start[i], start[j]] = [start[j], start[i]];
    }
    q.start = start.join("");
    if (q.start === order) q.start = order.slice(1) + order[0];
  } else if (kind === "factor") field(hi.result / lo.result, "×", 2);
  else {
    if (kind !== "max") addChoice("Least", lo.id);
    if (kind !== "min") addChoice("Greatest", hi.id);
  }
  q.steps = [
    `Use ${ref} kVp, 72 inches and no grid. Keep full precision while comparing. These are equivalent mAs, not measured exposures.`,
  ];
  calc.forEach(({ id, initial, volts, distance, result }, i) => {
    const [, v, ma, t, d, g] = rows[i];
    q.steps.push(
      `${id} · ${ma} × ${t} = ${fmt(initial)} mAs. ${volts
        .slice(1)
        .map(
          (x, j) =>
            `${ladder[ladder.indexOf(v) + j + 1]} kVp → divide by 2 to get ${fmt(x)} mAs. `,
        )
        .join(
          "",
        )}${fmt(volts.at(-1))} × (72 ÷ ${d})² ≈ ${fmt(distance)}. Divide by ${g} → ${fmt(result, 2)} equivalent mAs.`,
    );
  });
  q.steps.push(
    kind === "factor"
      ? `Divide ${hi.id} by ${lo.id} using unrounded values → ${fmt(hi.result / lo.result, 2)} times.`
      : sorted.map((x) => x.id).join(" → "),
  );
}
export function exposureProblem(
  q,
  { d, pick, num, gridName, fmt, field, a, b, k, i, variant },
) {
  const kind =
    variant ??
    pick([
      "measured",
      "factor",
      "fraction",
      "percent",
      "direction",
      "maintain",
    ]);
  const lower = kind === "fraction" || kind === "percent",
    higher = kind === "factor";
  // Only combine independent changes after single-factor practice.
  const moves = pick(
    d === 0
      ? ["time", "sid", "grid"]
      : d === 1
        ? ["current", "time", "sid", "grid", "kv"]
        : d === 2
          ? ["time sid", "grid kv", "sid grid"]
          : ["time sid grid kv"],
  );
  let A = 200,
    T = 0.1,
    D = a,
    G = pick([1, 2, 3, 4, 5, 6]),
    K = k;
  let B = moves.includes("current") ? pick([100, 400]) : A,
    U = moves.includes("time") ? pick([0.05, 0.2]) : T,
    E = moves.includes("sid") ? b : D,
    H = moves.includes("grid")
      ? pick([1, 2, 3, 4, 5, 6].filter((x) => x !== G))
      : G;
  let n = moves.includes("kv") ? pick(d === 3 ? [1, 2] : [1]) : 0,
    L = +fmt(K * 1.15 ** n, 0);
  if (kind === "direction" && pick([0, 0, 1])) {
    B = 400;
    U = 0.05;
    E = D;
    H = G;
    L = K;
    n = 0;
  }
  const ratio = () => ((((B * U) / (A * T)) * (D / E) ** 2 * G) / H) * 2 ** n;
  if ((higher && ratio() < 1) || (lower && ratio() > 1)) {
    [A, B, T, U, D, E, G, H, K, L] = [B, A, U, T, E, D, H, G, L, K];
    n = -n;
  }
  let factor = ratio();
  if (Math.abs(factor - 1) < 1e-7) factor = 1;
  if (
    (factor === 1 && kind !== "direction") ||
    factor > 16 ||
    factor < 1 / 16 ||
    A * T * factor > 600 ||
    (B * U) / factor > 160
  )
    return false;
  q.table = [
    ["Setup", "kVp", "mA", "Time (s)", "SID", "Grid"],
    ["Original", K, A, T, D + " in", gridName(G)],
    ["New", L, B, U, E + " in", gridName(H)],
  ];
  q.relative = { kind, factor, n, initial: i };
  q.title = "Receptor exposure";
  q.prompt = {
    measured: `The original receptor exposure was ${i} mR. What is the new reading?`,
    factor:
      "By what factor did receptor exposure increase? Enter the new exposure divided by the original exposure.",
    fraction:
      "What fraction of the original exposure remains? Enter a fraction or a decimal to four places.",
    percent:
      "What percentage of the original exposure remains? Round to hundredths.",
    direction: "How does the receptor exposure change?",
    maintain:
      "Starting from the new setup, what mAs would restore the original receptor exposure? Keep its kVp, grid and SID.",
  }[kind];
  const m = A * T,
    l = B * U;
  q.steps = [
    `Original mAs = ${A} × ${T} = ${fmt(m)}. New mAs = ${B} × ${U} = ${fmt(l)}.`,
  ];
  if (m !== l) q.steps.push(`Loading factor = ${fmt(l)} ÷ ${fmt(m)}.`);
  if (n)
    for (let j = 0; j < Math.abs(n); j++)
      q.steps.push(
        `${fmt(k * 1.15 ** (n > 0 ? j : -n - j), 0)} → ${fmt(k * 1.15 ** (n > 0 ? j + 1 : -n - j - 1), 0)} kVp. ${n > 0 ? "Double" : "Halve"} the exposure.`,
      );
  if (D !== E) q.steps.push(`Distance factor = (${D} ÷ ${E})².`);
  if (G !== H) q.steps.push(`Grid factor = ${G} ÷ ${H}.`);
  q.steps.push(
    `Multiply the factors. New exposure is about ${fmt(factor)} times the original.`,
  );
  if (kind === "direction") {
    const x = factor === 1 ? "Unchanged" : factor > 1 ? "Increase" : "Decrease";
    q.fields.push({
      label: "Change",
      unit: "",
      options: ["Increase", "Decrease", "Unchanged"],
      rounded: x,
      exact: x,
    });
  } else if (kind === "fraction") {
    const gcd = (x, y) => (y ? gcd(y, x % y) : x);
    const top = Math.round(l * 1000) * D ** 2 * G * 2 ** Math.max(n, 0),
      bottom = Math.round(m * 1000) * E ** 2 * H * 2 ** Math.max(-n, 0),
      div = gcd(top, bottom);
    field(factor, "", 4);
    q.fields[0].fraction = top / div + "/" + bottom / div;
    q.steps.push(`Simplify the ratio to ${q.fields[0].fraction}.`);
  } else if (kind === "measured") {
    field(i * factor, "mR");
    q.steps.push(`Multiply ${i} mR by the full factor.`);
  } else if (kind === "percent") {
    field(100 * factor, "%", 2);
    q.steps.push("Multiply by 100 for a percentage.");
  } else if (kind === "maintain") {
    field(l / factor, "mAs");
    q.steps.push(`Divide the new ${fmt(l)} mAs by the exposure factor.`);
  } else field(factor, "×", 2);
  if (D !== E) q.scene = { type: "beam", a: D, b: E, unit: "" };
  else if (G !== H) q.scene = { type: "grids", g: G, h: H };
  return true;
}
