import { topics, grid, conversions } from "./topics.js";
export const loading = (ma, t) => ma * t;
export const missingFactor = (product, known) => product / known;
export const distance = (a, i, j) => a * Math.sqrt(i / j);
export const gridRatio = (height, gap) => height / gap;
export const attenuate = (i, n) => i / 2 ** n;
export const filtration = (x, y) => x + y;
export const photon = (x, y) => x - y;
export const change = (x, p) => x * (1 + p / 100);
export const heat = (k, ma, t, f, n) => k * ma * t * f * n;
const places = {
  mAs: 1,
  kVp: 0,
  mA: 0,
  in: 0,
  mR: 2,
  R: 2,
  mGy: 2,
  µGy: 2,
  mSv: 2,
  ":1": 0,
};
export const fmt = (x, p) =>
  p == null
    ? String(+x.toPrecision(13))
    : (Math.round((x + Number.EPSILON * x * 4) * 10 ** p) / 10 ** p).toFixed(p);
export const voltage = (k, n) => k * (n > 0 ? 1.15 : 0.85) ** Math.abs(n);
export const intensity = (i, a, b) => i * (a / b) ** 2;
export const adjust = (m, a, b, g, h, n) => (m * (b / a) ** 2 * h) / g / 2 ** n;
export const receive = (i, m, l, a, b, g, h, n) =>
  ((i * (l / m) * (a / b) ** 2 * g) / h) * 2 ** n;
export const score = (ma, t, n, d, g) => (ma * t * 2 ** n) / (d * d * g);
export const gridName = (g) => (grid[g - 1] ? grid[g - 1] + ":1" : "No grid");
export function grade(f, input, strict = false) {
  const s = String(input).trim();
  if (f.order) return { ok: s === f.rounded };
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(s) || !Number.isFinite(+s))
    return { ok: false, note: "Enter a positive number without units." };
  const extra = f.p != null && (s.split(".")[1]?.length || 0) > f.p;
  if (+s === +f.rounded || (extra && fmt(+s, f.p) === f.rounded)) {
    const note = extra
      ? `Round to ${f.p} decimal places. Enter ${f.rounded} ${f.unit}.`
      : "";
    return { ok: !strict || !extra, note };
  }
  return {
    ok: false,
    note:
      f.errors.find(([x]) => Number.isFinite(x) && +fmt(x, f.p) === +s)?.[1] ||
      "Check the units and substitution below.",
  };
}
export function generate(
  id,
  d = 0,
  seed = Date.now() >>> 0,
  variant,
  version = 2,
) {
  const [title, group, formula, lesson, hint] = topics[id];
  let state = seed;
  const variables = [];
  const pick = (a) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const v = a[Math.floor((state / 4294967296) * a.length)];
    variables.push(v);
    return v;
  };
  const num = (a, b) =>
    pick(Array.from({ length: b - a + 1 }, (_, i) => i + a));
  const other = (a, v) => pick(a.filter((x) => x !== v));
  const form = (...options) =>
    (q.kind = variant ?? pick(options[d] || options.at(-1)));
  const q = {
    topic: id,
    version,
    course: "RAD 101",
    difficulty: d,
    seed,
    id: [id, d, seed, variant ?? ""].join("-"),
    variables,
    formula,
    hint,
    fields: [],
    steps: [],
    why: lesson,
  };
  function field(x, u = "", p = places[u], errors = []) {
    if (!(x > 0 && Number.isFinite(x))) throw Error(id + " invalid result");
    q.fields.push({ exact: x, rounded: fmt(x, p), unit: u, p, errors });
  }
  function ask(prompt, calc, x, u, p, errors) {
    q.prompt = prompt;
    q.steps.push(calc);
    field(x, u, p, errors);
  }
  const ma = pick([50, 100, 150, 200, 250, 300, 400]),
    t = pick([0.005, 0.01, 0.02, 0.05, 0.08, 0.1, 0.125, 0.2]),
    m = pick([4, 6, 8, 10, 12, 15, 20, 24, 32, 40]),
    l = other([5, 10, 15, 20, 25, 30], m);
  const distances = [36, 40, 48, 50, 60, 72, 80, 100],
    a = pick(distances),
    b = other(distances, a),
    i = num(5, 50) * 4,
    u = pick(["mR", "R", "mGy", "µGy"]);
  const g = num(1, 6),
    h = other([1, 2, 3, 4, 5, 6], g),
    n = pick(d < 2 ? [-1, 1] : [-2, -1, 1, 2]),
    k = pick([65, 70, 75, 80, 85, 90]),
    v = fmt(voltage(k, n), 0),
    F = 2 ** n;
  const ms = "Convert milliseconds to seconds first.",
    rev = "Reverse the distance ratio. " + hint;
  const time = d ? t * 1000 + " ms" : t + " s",
    convert = d ? `${t * 1000} ÷ 1000 = ${t} s. ` : "";
  const al = "mm Al equivalent",
    r = pick(grid.slice(1)),
    w = num(1, 6) / 10,
    H = +fmt(r * w),
    count = num(1, 6);
  switch (id) {
    case "basic": {
      const x = num(2, 15),
        y = pick([2, 4, 5, 8, 10]),
        p = num(1, 9) * 5;
      const [s, c, z] = pick([
        [`Convert ${x}/${y} to a decimal.`, `${x} ÷ ${y}`, x / y],
        [`Find ${p}% of ${i}.`, `${i} × ${p / 100}`, (i * p) / 100],
        [`Find √${x * x}.`, `${x} × ${x} = ${x * x}, so take ${x}`, x],
        [`Square ${x}.`, `${x} × ${x}`, x * x],
        [`Write ${x / 10} × 10³ as a number.`, `${x / 10} × 1000`, x * 100],
        [`Increase ${i} by ${p}%.`, `${i} × ${fmt(1 + p / 100)}`, change(i, p)],
        [
          `Decrease ${i} by ${p}%.`,
          `${i} × ${fmt(1 - p / 100)}`,
          change(i, -p),
        ],
        ...(d
          ? [
              [
                `Solve ${x}/${y} = z/${y * m}.`,
                `z = ${x} × ${y * m} ÷ ${y}`,
                x * m,
              ],
              [
                `Evaluate (${x} + ${y})² ÷ 2.`,
                `${x + y}² ÷ 2`,
                (x + y) ** 2 / 2,
              ],
            ]
          : []),
      ]);
      ask(s, c, z);
      if (s.includes("%"))
        q.scene = {
          type: "percent",
          p,
          label: "Given percentage",
          caption: "The entire bar represents the starting amount.",
        };
      break;
    }
    case "units": {
      const [from, to, f] = pick(conversions),
        x = num(1, 100) / 10,
        back = d && pick([true, false]),
        y = +fmt(x * f);
      ask(
        `Convert ${back ? y : x} ${back ? to : from} to ${back ? from : to}.`,
        back ? `${y} ÷ ${f}` : `${x} × ${f}`,
        back ? x : y,
        back ? from : to,
        null,
      );
      q.formula = `1 ${from} = ${f} ${to}`;
      break;
    }
    case "mas": {
      const j = form([0], [0, 1, 2]),
        mt = +fmt(loading(ma, t));
      if (j === 0)
        ask(
          `${ma} mA for ${time}. Find mAs.`,
          convert + `${ma} × ${t}`,
          mt,
          "mAs",
          1,
          [[mt * 1000, ms]],
        );
      if (j === 1)
        ask(
          `${mt} mAs in ${time}. Find current.`,
          convert + `${mt} ÷ ${t}`,
          missingFactor(mt, t),
          "mA",
        );
      if (j === 2)
        ask(
          `${mt} mAs at ${ma} mA. Find exposure time.`,
          `${mt} ÷ ${ma}`,
          missingFactor(mt, ma),
          "s",
        );
      break;
    }
    case "reciprocity": {
      const x = pick([0.5, 2]),
        s = `Maintain ${ma} mA × ${time}`;
      if (form([0], [0, 1]))
        ask(
          s + ` with ${t * x} s. Find current.`,
          convert + `${ma} × ${t} ÷ ${t * x}`,
          ma / x,
          "mA",
        );
      else
        ask(
          s + ` with ${ma * x} mA. Find time.`,
          convert + `${ma} × ${t} ÷ ${ma * x}`,
          t / x,
          "s",
        );
      break;
    }
    case "direct": {
      if (form([0], [0, 1]))
        ask(
          `${m} mAs gives ${i} mR. Find mAs for ${i * 1.5} mR at fixed geometry and kVp.`,
          `${m} × ${i * 1.5} ÷ ${i}`,
          m * 1.5,
          "mAs",
        );
      else
        ask(
          `${m} mAs gives ${i} mR. Find exposure at ${l} mAs, all else fixed.`,
          `${i} × ${l} ÷ ${m}`,
          (i * l) / m,
          "mR",
        );
      break;
    }
    case "inverse":
    case "maintain": {
      const inv = id === "inverse",
        x = inv ? i : m,
        U = inv ? u : "mAs",
        j = form([0], [0, 1], [0, 1, 2, 3]),
        goal = inv ? "Fixed technique in free space." : "Maintain IR exposure.";
      if (j % 2) {
        // Keep existing saved attempts reproducible. New problems use pairs
        // with a common scale so both given readings are exact decimals.
        let start = x,
          end,
          unknown;
        if (version === 1) {
          const z = pick([0.25, 4]);
          end = x * z;
          unknown = distance(a, inv ? start : end, inv ? end : start);
        } else {
          const gcd = (x, y) => (y ? gcd(y, x % y) : x);
          const divisor = gcd(a, b);
          const left = ((inv ? b : a) / divisor) ** 2,
            right = ((inv ? a : b) / divisor) ** 2;
          const factor =
            (inv ? 1 : 0.1) *
            Math.max(1, Math.floor(100 / Math.max(left, right))) *
            pick([1, 2, 3]);
          start = +fmt(left * factor);
          end = +fmt(right * factor);
          unknown = b;
        }
        const top = inv ? start : end,
          bottom = inv ? end : start;
        q.prompt = `At ${a} inches, you measure ${start} ${U}. Find the distance for ${end} ${U}. ${goal}`;
        if (!inv)
          q.prompt = `You use ${start} mAs at a ${a}-inch SID. What SID needs ${end} mAs for the same receptor exposure?`;
        q.steps = [
          `Divide ${top} by ${bottom}.`,
          `Take the square root of that ratio (about ${+Math.sqrt(top / bottom).toPrecision(6)}).`,
          `Multiply by ${a} inches using the unrounded value.`,
        ];
        field(unknown, "in");
        q.scene = {
          type: "beam",
          a,
          b: unknown,
          x: start,
          y: end,
          unit: U,
          after: true,
        };
        q.hint = inv
          ? "A lower intensity means a greater distance. Take a square root to undo the square."
          : "A larger mAs is needed at a greater SID. Use the square root of the mAs ratio.";
        q.formula = inv
          ? "New distance = old distance × √(old intensity ÷ new intensity)"
          : "New SID = old SID × √(new mAs ÷ old mAs)";
        q.title = inv ? "What’s the new distance?" : "What’s the new SID?";
      } else {
        const [A, B] = inv ? [a, b] : [b, a];
        q.title = inv
          ? "What’s the new intensity?"
          : "What mAs keeps exposure constant?";
        q.prompt = inv
          ? `At ${a} inches, the reading is ${x} ${U}. Move to ${b} inches and keep the technique unchanged in free space.`
          : `You use ${x} mAs at a ${a}-inch SID. Change the SID to ${b} inches without changing the grid or kVp.`;
        q.formula = inv
          ? "New intensity = old intensity × (old distance ÷ new distance)²"
          : "New mAs = old mAs × (new SID ÷ old SID)²";
        q.steps = [
          `${A} ÷ ${B} ≈ ${+(A / B).toPrecision(6)}`,
          `Square the ratio. (${A} ÷ ${B})² ≈ ${+((A / B) ** 2).toPrecision(6)}`,
          `Multiply ${x} by the squared ratio. Use the unrounded value.`,
        ];
        field(intensity(x, A, B), U, undefined, [[intensity(x, B, A), rev]]);
        q.scene = { type: "beam", a, b, x, unit: U };
      }
      break;
    }
    case "kv": {
      const j = form([0], [0, 1, 3, 4], [1, 2, 3, 4]),
        change = `${Math.abs(n)} successive 15% ${n > 0 ? "increase" : "decrease"}(s)`;
      q.scene = { type: "kv", k, n, after: j === 4 };
      if (j === 4)
        ask(
          `${k} to ${v} kVp. How many 15% steps, ignoring direction?`,
          `${k} × ${n > 0 ? 1.15 : 0.85}^${Math.abs(n)} ≈ ${v}`,
          Math.abs(n),
          "steps",
          0,
        );
      else if (j === 3)
        ask(
          `${i} mR at ${k} kVp. Find receptor exposure at ${v} kVp with other factors fixed.`,
          `${i} × ${F}`,
          i * F,
          "mR",
        );
      else {
        q.prompt = `${k} kVp and ${m} mAs. Apply ${change}. Find ${["new kVp", "mAs for constant IR exposure", "both values for constant IR exposure"][j]}.`;
        q.steps.push(
          `${k} × ${n > 0 ? 1.15 : 0.85}^${Math.abs(n)} = ${fmt(voltage(k, n))} kVp`,
        );
        if (j !== 1) field(voltage(k, n), "kVp");
        if (j) {
          q.steps.push(`Exposure factor ${F}. ${m} ÷ ${F}`);
          field(m / F, "mAs", 1, [
            [m * F, "Divide by the exposure factor."],
            [m / 2 ** Math.sign(n), "Apply both steps. " + hint],
          ]);
        }
      }
      break;
    }
    case "ratio": {
      const j = form([0], [1, 2, 3], [1, 2, 3, 4]);
      q.scene = { type: "ratio", r, w, H, after: j === 1 || j === 2 };
      if (j === 1)
        ask(
          `${r}:1 grid, gap ${w} mm. Find strip height.`,
          `${r} × ${w}`,
          H,
          "mm",
        );
      else if (j === 2)
        ask(`${r}:1 grid, height ${H} mm. Find gap.`, `${H} ÷ ${r}`, w, "mm");
      else {
        const R = other(grid.slice(1), r);
        ask(
          `Height ${j === 3 ? fmt(H / 10) + " cm" : H + " mm"}, gap ${w} mm. Find ${j === 4 ? "the higher ratio of this grid and a " + R + ":1 grid" : "the grid ratio"}.`,
          (j === 3 ? "Convert cm to mm by multiplying by 10. " : "") +
            `${H} ÷ ${w} = ${r}` +
            (j === 4 ? `. Compare with ${R}` : ""),
          j === 4 ? Math.max(r, R) : gridRatio(H, w),
          ":1",
        );
      }
      break;
    }
    case "grid":
      q.scene = { type: "grids", g, h };
      ask(
        `${m} mAs with ${gridName(g)}. Switch to ${gridName(h)}. Maintain receptor exposure.`,
        `GCF ${g} → ${h}. ${m} × ${h} ÷ ${g}`,
        adjust(m, 1, 1, g, h, 0),
        "mAs",
        1,
        [
          [(m * grid[h - 1]) / grid[g - 1], hint],
          [(m * g) / h, "New GCF goes on top."],
        ],
      );
      break;
    case "big":
    case "mixed":
    case "combined": {
      const exposure = id === "combined",
        j = form([0], [0, 1, 2], [3], [3]),
        B = j === 2 ? a : b,
        G = j === 1 ? g : h,
        N = j === 0 ? 0 : n;
      const target = id === "mixed" ? pick([0.5, 2]) : 1,
        source = d === 3,
        M = source ? +fmt(ma * t) : m;
      const result = adjust(M, a, B, g, G, N) * target;
      const extra = !exposure && d === 3 ? pick([1, 2]) : 0;
      if (
        !exposure &&
        (result < 0.5 ||
          result > 120 ||
          (extra === 2 &&
            Math.abs(result * 10 - Math.round(result * 10)) > 1e-8))
      )
        return generate(id, d, (seed + 1) >>> 0, variant);
      const current = pick([100, 200, 400]),
        seconds = extra === 2 ? result / current : 0;
      if (
        extra === 2 &&
        (seconds < 0.005 || Math.abs(+fmt(seconds) * current - result) > 1e-10)
      )
        return generate(id, d, (seed + 1) >>> 0, variant);
      const msTime = source && extra !== 1 && seed % 2 === 0;
      const duration = (seconds) => fmt(seconds * (msTime ? 1000 : 1));
      q.table = [
        [
          "Setup",
          "kVp",
          "mA",
          msTime ? "Time (ms)" : "Time (s)",
          "mAs",
          "SID",
          "Grid",
        ],
        [
          "Original",
          k,
          source ? ma : 100,
          duration(source ? t : M / 100),
          source ? "?" : M,
          a + " in",
          gridName(g),
        ],
        [
          "New",
          N ? v : k,
          exposure ? 100 : extra === 1 ? current : extra === 2 ? "?" : "—",
          exposure
            ? duration(l / 100)
            : extra === 2
              ? duration(seconds)
              : extra === 1
                ? "?"
                : "—",
          exposure ? l : "?",
          B + " in",
          gridName(G),
        ],
      ];
      q.prompt = exposure
        ? `Original IR exposure is ${i} mR. Calculate the new receptor exposure.`
        : `Find new mAs for ${target === 1 ? "unchanged" : target === 2 ? "double" : "half"} receptor exposure.${extra === 1 ? " Also find time in seconds at " + current + " mA (4 decimals)." : extra === 2 ? " Also find current for " + duration(seconds) + (msTime ? " ms." : " s.") : ""}`;
      if (source)
        q.steps.push((msTime ? convert : "") + `${ma} × ${t} = ${M} mAs`);
      if (exposure)
        ask(
          q.prompt,
          `${i} × (${l}/${M}) × (${a}/${B})² × (${g}/${G}) × ${2 ** N}`,
          receive(i, M, l, a, B, g, G, N),
          "mR",
        );
      else {
        const sid = adjust(M, a, B, 1, 1, 0);
        q.steps.push(
          `SID adjustment = ${M} × (${B}/${a})² ≈ ${fmt(sid)} mAs`,
          `Grid adjustment = SID adjustment × ${G}/${g} ≈ ${fmt((sid * G) / g)} mAs`,
          `Divide by ${2 ** N} for kVp and multiply by ${target} for the target. Keep full precision throughout.`,
        );
        field(result, "mAs");
        if (extra) {
          q.steps.push(
            `Unrounded mAs ÷ ${extra === 1 ? current : fmt(seconds)}`,
          );
          field(
            extra === 1 ? result / current : current,
            extra === 1 ? "s" : "mA",
            extra === 1 ? 4 : 0,
          );
        }
      }
      break;
    }
    case "rank": {
      const desc = pick([true, false]),
        rows = [],
        size = d < 2 ? 3 : num(3, 5);
      for (let j = 0; j < size; j++) {
        const A = pick([100, 200, 300, 400]),
          T = pick([0.05, 0.1, 0.2]),
          N = num(0, d < 2 ? 1 : 2),
          D = pick(distances),
          G = num(1, 6),
          label = "ABCDE"[j];
        rows.push({
          label,
          x: score(A, T, N, D, G),
          row: [label, fmt(voltage(k, N), 0), A, T, D, gridName(G)],
        });
        q.steps.push(
          `${label} = ${A} × ${T} × ${2 ** N} ÷ (${D}² × ${G}) ≈ ${score(A, T, N, D, G).toPrecision(6)}`,
        );
      }
      q.table = [
        ["ID", "kVp", "mA", "s", "in", "Grid"],
        ...rows.map((x) => x.row),
      ];
      for (const row of rows) field(row.x, "Score " + row.label, 6);
      rows.sort((x, y) => x.x - y.x);
      if (rows.some((x, j) => j && x.x < rows[j - 1].x * 1.04))
        return generate(id, d, (seed + 1) >>> 0);
      if (desc) rows.reverse();
      q.prompt = `Rank IR exposure from ${desc ? "highest to lowest" : "lowest to highest"}. Reference ${k} kVp. Enter each relative score to six decimal places, then arrange the letters.`;
      const order = rows.map((x) => x.label).join("");
      q.fields.push({ order: true, exact: order, rounded: order, unit: "" });
      const shuffled = [...order];
      for (let i = size - 1; i > 0; i--) {
        const j = num(0, i);
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      q.start = shuffled.join("");
      if (q.start === order) q.start = order.slice(1) + order[0];
      break;
    }
    case "hvl": {
      const j = form([0, 3], [0, 1, 2, 3, 4, 6], [1, 2, 4, 5, 6]),
        y = i * 2 ** count;
      q.scene = { type: "hvl", count, after: [2, 5].includes(j) };
      if (j === 0)
        ask(
          `${y} mR passes through ${count} HVLs. Find remaining intensity.`,
          `${y} ÷ 2^${count}`,
          attenuate(y, count),
          "mR",
        );
      if (j === 1)
        ask(
          `${i} mR remains after ${count} HVLs. Find original intensity.`,
          `${i} × 2^${count}`,
          y,
          "mR",
        );
      if (j === 2 || j === 5)
        ask(
          `From ${y} mR, find the minimum whole HVLs to reach ${j === 5 ? "below " + (i + 1) : i} mR.`,
          Array.from({ length: count + 1 }, (_, j) => y / 2 ** j).join(" → "),
          count,
          "HVL",
          0,
        );
      if (j === 3 || j === 4)
        ask(
          `What percentage is ${j === 3 ? "left" : "removed"} after ${count} HVLs?`,
          (j === 4 ? "100 − " : "") + `100 ÷ 2^${count}`,
          j === 3 ? attenuate(100, count) : 100 - attenuate(100, count),
          "%",
        );
      if (j === 6)
        ask(
          `Each HVL is ${w} mm. Find thickness for ${count} HVLs.`,
          `${w} × ${count}`,
          w * count,
          "mm",
        );
      break;
    }
    case "filter": {
      const j = form([0], [1, 2, 3]),
        x = num(6, 15) / 10,
        y = num(10, 25) / 10,
        z = +fmt(filtration(x, y));
      q.scene = {
        type: "layers",
        x: j === 3 ? y : x,
        y: j === 3 ? x : y,
        j,
        after: j !== 0,
      };
      ask(
        [
          `Inherent ${x}, added ${y}. Find total.`,
          `Total ${z}, inherent ${x}. Find added.`,
          `Total ${z}, added ${y}. Find inherent.`,
          `Current total ${y}, required ${z}. Find additional filtration.`,
        ][j] +
          " All in " +
          al +
          ".",
        j ? `${z} − ${j === 1 ? x : y}` : `${x} + ${y}`,
        j === 1 ? y : j ? x : z,
        al,
      );
      break;
    }
    case "photon": {
      const j = form([0, 1], [1, 2, 3]),
        x = num(10, 50),
        p = num(1, 4);
      if (id === "photon" && [1, 2].includes(q.kind))
        q.scene = {
          type: "bars",
          x: k + (q.kind === 2 ? 0.5 : 0),
          y: x + (q.kind === 2 ? 0.5 : 0),
          unit: "keV",
          labels:
            q.kind === 2
              ? ["Inner shell", "Outer shell"]
              : ["Initial", "Remaining"],
        };
      if (!j)
        ask(
          `Find maximum photon energy at ${k} kVp.`,
          `Maximum = ${k} keV`,
          k,
          "keV",
        );
      if (j === 1)
        ask(
          `An electron slows from ${k} to ${x} keV. Find the bremsstrahlung photon energy.`,
          `${k} − ${x}`,
          photon(k, x),
          "keV",
        );
      if (j === 2)
        ask(
          `A 120 keV electron creates a vacancy. Binding energies are ${k}.5 and ${x}.5 keV. Find characteristic photon energy.`,
          `${k}.5 − ${x}.5`,
          photon(k, x),
          "keV",
        );
      if (j === 3)
        q.scene = {
          type: "percent",
          p,
          label: "X-ray energy",
          caption: "The colored fraction becomes X-rays.",
        };
      if (j === 3)
        ask(
          `${p}% of ${i} J produces X-rays. Find X-ray energy.`,
          `${i} × ${p / 100}`,
          (i * p) / 100,
          "J",
        );
      break;
    }
    case "path": {
      const up = pick([true, false]),
        p = up ? num(5, 10) * 5 : num(1, 3) * 5,
        x = up ? m : k,
        f = 1 + ((up ? 1 : -1) * p) / 100;
      q.scene = {
        type: "percent",
        p,
        label: up ? "Increase" : "Decrease",
        caption: up
          ? "Add this fraction of the original mAs."
          : "Subtract this fraction of the original kVp.",
      };
      ask(
        up
          ? `Destructive pathology exercise. Increase ${m} mAs by ${p}%.`
          : `Additive pathology exercise. Decrease ${k} kVp by ${p}%.`,
        `${x} × ${fmt(f)}`,
        change(x, up ? p : -p),
        up ? "mAs" : "kVp",
      );
      break;
    }
    case "protect": {
      const j = form([0, 1, 2], [1, 2, 3, 4]),
        p = num(1, 9) * 10;
      if (j === 0)
        ask(`Convert ${i} µSv to mSv.`, `${i} ÷ 1000`, i / 1000, "mSv", null);
      if (j === 1) q.scene = { type: "repeat", count, w };
      if (j === 1)
        ask(
          `${count} exposures of ${w} mSv each. Find total dose.`,
          `${count} × ${w}`,
          count * w,
          "mSv",
        );
      if (j === 2)
        ask(
          `Shielding blocks ${p}% of ${i} mR. Find transmitted exposure.`,
          `${i} × (1 − ${p / 100})`,
          i * (1 - p / 100),
          "mR",
        );
      if (j === 3)
        ask(
          `Exercise limit ${m} mSv this year. After ${count} doses of ${w} mSv this year, how much remains?`,
          `${m} − ${count} × ${w}`,
          m - count * w,
          "mSv",
        );
      if (j === 4) q.scene = { type: "beam", a, b, x: i, unit: "mR" };
      if (j === 2)
        q.scene = {
          type: "percent",
          p,
          label: "Blocked",
          caption: "The rest of the beam passes through the shield.",
        };
      if (j === 4)
        ask(
          `Fixed free-space source, ${i} mR at ${a} inches. Exposure at ${b} inches?`,
          `${i} × (${a}/${b})²`,
          intensity(i, a, b),
          "mR",
        );
      break;
    }
    case "heat": {
      const j = form([0], [0, 1, 2]),
        [name, f] = pick([
          ["Single-phase", 1],
          ["Three-phase", 1.35],
          ["High-frequency", 1.4],
        ]);
      if (!j)
        ask(
          `${name} factor ${f}. ${count} exposures at ${k} kVp, ${ma} mA for ${t} s each. Find heat units.`,
          `${k} × ${ma} × ${t} × ${f} × ${count}`,
          heat(k, ma, t, f, count),
          "HU",
        );
      else
        ask(
          `Use 1 HU = 0.78 J. Convert ${j === 1 ? i + " HU to joules" : fmt(i * 0.78) + " J to heat units"}.`,
          j === 1 ? `${i} × 0.78` : `${fmt(i * 0.78)} ÷ 0.78`,
          j === 1 ? i * 0.78 : i,
          j === 1 ? "J" : "HU",
        );
      break;
    }
    default:
      throw Error("Unknown topic");
  }
  if (id === "maintain" || id === "inverse") {
    const inv = id === "inverse";
    q.why = inv
      ? "A wider beam spreads the same output over more area. Greater distance gives lower intensity."
      : "Increasing distance spreads the beam, so increasing mAs compensates for that loss at the IR.";
  }
  if (id === "big" || id === "combined" || id === "mixed") {
    const first = q.table[1],
      last = q.table[2];
    q.why = `The SID ${first[3] === last[3] ? "stays constant" : parseInt(first[3]) < parseInt(last[3]) ? "increases, spreading the beam" : "decreases, concentrating the beam"}. ${id === "combined" ? "Apply the changes directly to IR exposure." : "Compensate for each change to reach the requested IR exposure."}`;
  }
  if (id === "direct")
    q.scene = {
      type: "bars",
      x: q.kind ? i : m,
      y: q.kind ? i * 1.5 : l,
      unit: q.kind ? "mR" : "mAs",
    };

  if (["big", "mixed", "combined"].includes(id)) {
    const end = parseInt(q.table[2][5]);
    q.scene =
      end === a
        ? { type: "grids", g, h }
        : { type: "beam", a, b: end, unit: "" };
  }
  q.template = q.prompt.replace(/[0-9.]+/g, "#");
  return q;
}
