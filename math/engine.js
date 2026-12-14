import { comparison, exposureProblem } from "./techniques.js?v=18";
import { topics, grid, conversions } from "./topics.js?v=18";
export const loading = (ma, t) => {
  positive(ma, t);
  return ma * t;
};
export const missingFactor = (product, known) => {
  positive(product, known);
  return product / known;
};
export const distance = (a, i, j) => {
  positive(a, i, j);
  return a * Math.sqrt(i / j);
};
export const gridRatio = (height, gap) => {
  positive(height, gap);
  return height / gap;
};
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

function positive(...xs) {
  if (!xs.every((x) => Number.isFinite(x) && x > 0))
    throw RangeError("Expected positive finite measurements");
}
function steps(n) {
  if (!Number.isInteger(n) || Math.abs(n) > 2)
    throw RangeError("Invalid voltage step");
}
export function voltage(k, n) {
  positive(k);
  steps(n);
  return k * (n < 0 ? 0.85 : 1.15) ** Math.abs(n);
}
export function intensity(i, a, b) {
  positive(i, a, b);
  return i * (a / b) ** 2;
}
export function gridName(g) {
  if (!Number.isInteger(g) || g < 1 || g > 6)
    throw RangeError("Invalid grid factor");
  return g === 1 ? "No grid" : grid[g - 1] + ":1";
}
export function gridFactor(label) {
  const i = grid
    .map((_, j) => gridName(j + 1))
    .indexOf(label === "none" ? "No grid" : label);
  if (i < 0) throw RangeError("Invalid grid label");
  return i + 1;
}
export function adjust(m, a, b, g, h, n) {
  positive(m, a, b);
  steps(n);
  gridName(g);
  gridName(h);
  return ((m / 2 ** n) * (b / a) ** 2 * h) / g;
}
export function receive(i, m, l, a, b, g, h, n) {
  positive(i, l);
  return (i * l) / adjust(m, a, b, g, h, n);
}
export function score(ma, t, n, d, g) {
  positive(ma, t, d);
  steps(n);
  gridName(g);
  return (ma * t * 2 ** n) / (d * d * g);
}
export function geometry(sid, oid, size, spot) {
  positive(sid, size, spot);
  if (!Number.isFinite(oid) || oid < 0 || oid >= sid)
    throw RangeError("Invalid object distance");
  const sod = sid - oid,
    mf = sid / sod;
  return { sod, mf, image: size * mf, blur: (spot * oid) / sod };
}
export function grade(f, input, strict = false) {
  let s = String(input).trim().replaceAll("μ", "µ");
  if (!f.order && !f.options && f.unit) {
    const match = s.match(/^(\d*\.?\d+)\s*(.+?)$/);
    if (match) {
      const [, v, u] = match;
      if (
        u === f.unit ||
        (f.unit === "mAs" && ["mA·s", "mA s", "mA⋅s"].includes(u)) ||
        (f.unit === "×" && u === "x")
      )
        s = v;
      else if (f.unit === "s" && u === "ms") s = fmt(+v / 1000);
      else if (f.unit === "ms" && u === "s") s = fmt(+v * 1000);
      else if (f.unit === "s" && ["sec", "seconds", "second"].includes(u))
        s = v;
      else if (f.unit === "in" && ['"', "inch", "inches"].includes(u)) s = v;
    }
  }
  if (f.fraction && /^\d+ *\/ *\d+$/.test(s)) {
    const [a, b] = s.split("/").map(Number);
    return { ok: b > 0 && Math.abs(a / b - f.exact) < 1e-12 };
  }
  if (f.order || f.options) return { ok: s === f.rounded };
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(s) || !Number.isFinite(+s) || +s <= 0)
    return {
      ok: false,
      note: "Enter a positive number in the indicated unit.",
    };
  const extra =
    +s !== +f.rounded && f.p != null && (s.split(".")[1]?.length || 0) > f.p;
  if (+s === +f.rounded || (extra && fmt(+s, f.p) === f.rounded)) {
    const note = extra
      ? `Round to ${f.p} decimal places. Enter ${f.rounded} ${f.unit}.`
      : "";
    return { ok: !strict || !extra, note };
  }
  return {
    ok: false,
    note:
      f.errors?.find(([x]) => Number.isFinite(x) && +fmt(x, f.p) === +s)?.[1] ||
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
    u = pick(["mR", "µGy"]);
  const g = num(1, 6),
    h = other([1, 2, 3, 4, 5, 6], g),
    n = pick(d < 2 ? [-1, 1] : [-2, -1, 1, 2]),
    k = pick([60, 80, 100]),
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
      if (pick([0, 1])) {
        const e = pick([-1, 1]) * num(1, 3 + d * 2),
          x = num(1, 9);
        ask(
          `Write ${x} × 10^(${e}) as a decimal.`,
          `Move the decimal ${Math.abs(e)} places ${e > 0 ? "right" : "left"}.`,
          x * 10 ** e,
          "",
          Math.max(0, -e),
        );
        q.advice = {
          hint: e > 0 ? "The value grows." : "The value gets smaller.",
          formula:
            "Each positive step multiplies by 10. Each negative step divides by 10.",
        };
        break;
      }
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
      if (variant == null && num(1, 5) === 1) {
        const ms = pick([true, false]),
          x = num(1, 500);
        ask(
          ms
            ? `Convert ${x} ms to seconds.`
            : `Convert ${x / 1000} seconds to milliseconds.`,
          ms ? `${x} ÷ 1000` : `${x / 1000} × 1000`,
          ms ? x / 1000 : x,
          ms ? "s" : "ms",
        );
        q.title = "Convert time";
        q.advice = {
          hint: ms
            ? "A second is larger than a millisecond."
            : "There are many milliseconds in one second.",
          formula: "1 second = 1,000 milliseconds",
        };
        break;
      }
      const j = form([0, 1, 2], [0, 1, 2]),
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
      if (variant == null && pick([true, false])) {
        const equal = pick([true, false]),
          y = equal ? t / 2 : t;
        q.prompt = `Compare ${ma} mA for ${t} s with ${ma * 2} mA for ${y * 1000} ms. Are their mAs equal?`;
        q.steps = [
          `${y * 1000} ÷ 1000 = ${y} s.`,
          `${ma} × ${t} = ${fmt(ma * t)} mAs. ${ma * 2} × ${y} = ${fmt(ma * 2 * y)} mAs.`,
        ];
        q.fields = [
          {
            label: "Equal mAs",
            options: ["Yes", "No"],
            rounded: equal ? "Yes" : "No",
            unit: "",
          },
        ];
        q.advice = {
          hint: "Convert the second time to seconds.",
          formula: "Compare mA × seconds for each technique.",
        };
        break;
      }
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
      const j = form([0, 1], [0, 1, 3, 4], [1, 2, 3, 4]);
      const ladder = Array.from(
        { length: Math.abs(n) + 1 },
        (_, z) => +fmt(voltage(k, z * Math.sign(n)), 0),
      );
      const start = k,
        end = ladder.at(-1);
      q.scene = {
        type: "kv",
        k,
        n,
        ladder,
        m: j === 3 ? null : m,
        after: j === 4,
      };
      q.prompt =
        j === 4
          ? `${start} to ${end} kVp. How many 15% steps?`
          : j === 3
            ? `${i} mR at ${start} kVp. Find exposure at ${end} kVp with all else fixed.`
            : `${start} kVp and ${m} mAs. Apply ${Math.abs(n)} successive 15% ${n > 0 ? "increase" : "decrease"}${Math.abs(n) > 1 ? "s" : ""}. Find ${["new kVp", "mAs for constant exposure", "both kVp and mAs for constant exposure"][j]}.`;
      if (j === 0 || j === 2) field(end, "kVp");
      if (j === 1 || j === 2) field(m / F, "mAs");
      if (j === 3) field(i * F, "mR");
      if (j === 4) field(Math.abs(n), "steps", 0);
      q.steps = ladder
        .slice(1)
        .map(
          (v, z) =>
            `${ladder[z]} → ${v} kVp (× ${n > 0 ? "1.15" : "0.85"}, displayed to whole kVp). ${j === 3 ? (n > 0 ? "Double" : "Halve") + " exposure → " + fmt(i * 2 ** ((z + 1) * Math.sign(n))) + " mR." : j === 4 ? "Step " + (z + 1) : (n > 0 ? "Halve" : "Double") + " mAs to maintain exposure → " + fmt(m / 2 ** ((z + 1) * Math.sign(n))) + " mAs."}`,
        );
      break;
    }
    case "ratio": {
      if (variant == null && d >= 1 && num(1, 4) === 1) {
        const a = num(4, 8),
          b = num(1, 3),
          x = pick([2, 3, 4]);
        q.performance = x;
        q.title = [
          "Measured grid factor",
          "Grid selectivity",
          "Contrast improvement",
        ][x - 2];
        if (x === 2)
          ask(
            `A matched exposure takes ${m} mAs without a grid and ${m * g} mAs with it. Find the grid conversion factor.`,
            `${m * g} ÷ ${m}`,
            g,
            "",
            2,
          );
        if (x === 3)
          ask(
            `A grid transmits ${a * 10}% of primary radiation and ${b * 10}% of scatter. Find selectivity.`,
            `${a * 10} ÷ ${b * 10}`,
            a / b,
            "",
            2,
          );
        if (x === 4)
          ask(
            `Contrast is ${a / 10} with a grid and ${b / 10} without. Find the contrast improvement factor.`,
            `${a / 10} ÷ ${b / 10}`,
            a / b,
            "",
            2,
          );
        q.advice = {
          hint: "Compare both measurements under matched conditions.",
          formula: [
            "mAs with grid divided by mAs without",
            "Primary transmission divided by scatter transmission",
            "Contrast with grid divided by contrast without",
          ][x - 2],
        };
        break;
      }
      if (variant == null && pick([true, false])) {
        const length = d ? num(2, 10) : 1,
          freq = num(3, 8) * 10;
        q.title = "Find grid frequency";
        ask(
          `A grid has ${freq * length} strips across ${length} cm. Find strips per cm.`,
          `${freq * length} ÷ ${length}`,
          freq,
          "strips/cm",
          0,
        );
        q.advice = {
          hint: "Count strips along the grid, not their height.",
          formula: "Frequency = number of strips ÷ length",
        };
        break;
      }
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
      if (d >= 2 && pick([true, false])) {
        const initial = g * m,
          final = h * m;
        ask(
          `A switch from ${gridName(g)} to ${gridName(h)} leaves exposure unchanged at ${final} mAs with the new grid. Find the original mAs.`,
          `To reverse the switch, start with ${final} mAs. Divide by ${h}, then multiply by ${g}.`,
          initial,
          "mAs",
        );
        q.advice = {
          hint: "Start at the known technique and work backward.",
          formula: "Original mAs = new mAs × original factor ÷ new factor",
        };
        break;
      }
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

    case "rank":
      comparison(q, {
        d,
        k,
        pick,
        num,
        fmt,
        voltage,
        gridName,
        field,
        variant,
      });
      break;
    case "combined":
      if (
        !exposureProblem(q, {
          d,
          pick,
          num,
          gridName,
          fmt,
          field,
          a,
          b,
          k,
          i,
          variant,
        })
      )
        return generate(id, d, (seed + 1) >>> 0, variant);
      break;
    case "big":
    case "mixed": {
      const timeOnly = d === 1 && pick([true, false]),
        solveTime = timeOnly || d === 3;
      const N = n,
        D = timeOnly ? a : b,
        G = d < 2 ? g : h;
      const ladder = Array.from(
        { length: Math.abs(N) + 1 },
        (_, j) => +fmt(voltage(k, j), 0),
      );
      if (N < 0) ladder.reverse();
      const originalCurrent = pick([100, 200, 400]),
        result = adjust(m, a, D, g, G, N),
        current = pick([200, 250, 300, 400, 500]),
        seconds = result / current;
      if (
        result < 1 ||
        result > 180 ||
        (solveTime &&
          (seconds < 0.005 ||
            Math.abs(seconds * 10000 - Math.round(seconds * 10000)) > 1e-7))
      )
        return generate(id, d, (seed + 1) >>> 0, variant);
      q.table = [
        ["Setup", "kVp", "mA", "Time (s)", "SID (in)", "Grid"],
        [
          "Original",
          ladder[0],
          originalCurrent,
          m / originalCurrent,
          a,
          gridName(g),
        ],
        ["New", ladder.at(-1), current, "?", D, gridName(G)],
      ];
      q.prompt =
        "Maintain receptor exposure. " +
        (solveTime
          ? "Find the new time in seconds (up to four decimals)."
          : "Find the required mAs.") +
        (N ? " Follow " + ladder.join(" → ") + " kVp." : "");
      let x = m;
      q.steps = [`${originalCurrent} × ${m / originalCurrent} = ${m} mAs.`];
      ladder.slice(1).forEach((v, j) => {
        x *= N > 0 ? 0.5 : 2;
        q.steps.push(
          `${ladder[j]} → ${v} kVp. ${N > 0 ? "Halve" : "Double"} mAs → ${fmt(x)}.`,
        );
      });
      if (a !== D)
        q.steps.push(
          `Distance × (${D} ÷ ${a})² → about ${fmt(x * (D / a) ** 2)} mAs.`,
        );
      if (g !== G)
        q.steps.push(`Grid × (${G} ÷ ${g}) → about ${fmt(result)} mAs.`);
      if (solveTime) {
        q.steps.push(
          `Divide unrounded mAs by ${current} mA to get ${fmt(seconds)} seconds (${fmt(seconds * 1000)} ms).`,
        );
        field(seconds, "s", 4);
      } else field(result, "mAs");
      if (a !== D) q.scene = { type: "beam", a, b: D, unit: "" };
      break;
    }
    case "hvl": {
      if (d && pick([true, false])) {
        const thickness = num(2, 5);
        ask(
          `A monoenergetic beam starts at ${i} mGy. One half-value layer is ${thickness} mm Al. What remains after ${count * thickness} mm Al?`,
          `${count * thickness} ÷ ${thickness} = ${count} layers. ${Array.from({ length: count + 1 }, (_, j) => i / 2 ** j).join(" → ")} mGy.`,
          i / 2 ** count,
          "mGy",
        );
        q.advice = {
          hint: "Divide total thickness by one layer’s thickness.",
          formula: "Halve intensity once for each constant HVL.",
        };
        break;
      }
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
      const j = form([0, 1, 2, 4], [1, 2, 4, 5]),
        x = num(10, 50),
        p = num(1, 4);
      if (j === 4 || j === 5) {
        const scatter = j === 5 ? 5 : 0;
        ask(
          `A ${k} keV photon ${scatter ? "scatters with 5 keV remaining" : "is absorbed"}. Binding energy is ${x} keV. Find electron kinetic energy.`,
          `${k} − ${x} − ${scatter}`,
          k - x - scatter,
          "keV",
          2,
        );
        q.advice = {
          hint: "Account for binding energy once.",
          formula: scatter
            ? "Incident energy − scattered energy − binding energy"
            : "Incident energy − binding energy",
        };
        break;
      }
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
    case "geometry":
    case "magnify":
    case "blur":
    case "resolution": {
      const sid = pick([90, 100, 120, 150]),
        oid = pick([10, 15, 20, 25]),
        size = num(3, 12),
        spot = pick([0.6, 1, 1.2]),
        { sod, mf, image, blur } = geometry(sid, oid, size, spot);
      const start = `SID is ${sid} cm and OID is ${oid} cm. `;
      if (id === "geometry")
        ask(start + "Find SOD.", `${sid} − ${oid}`, sod, "cm", 0);
      if (id === "magnify")
        ask(
          start + `Find the image size of a ${size} cm object.`,
          `SOD = ${sid} − ${oid} = ${sod} cm. Multiply ${size} by (${sid} ÷ ${sod}).`,
          image,
          "cm",
          2,
        );
      if (id === "blur")
        ask(
          start + `The focal spot is ${spot} mm. Find geometric unsharpness.`,
          `SOD = ${sid} − ${oid} = ${sod} cm. Multiply ${spot} by (${oid} ÷ ${sod}).`,
          blur,
          "mm",
          2,
        );
      if (id === "resolution")
        ask(
          `Count ${size * 5} line pairs over 5 mm. Find the spatial frequency.`,
          `${size * 5} ÷ 5`,
          size,
          "lp/mm",
          2,
        );
      break;
    }
    case "path": {
      const up = pick([true, false]),
        p = up ? num(1, 3) * 5 : num(5, 10) * 5,
        x = up ? k : m;
      ask(
        up
          ? `Additive condition exercise. Increase ${k} kVp by ${p}%.`
          : `Destructive condition exercise. Reduce ${m} mAs by ${p}%.`,
        `${x} × (1 ${up ? "+" : "−"} ${p / 100})`,
        change(x, up ? p : -p),
        up ? "kVp" : "mAs",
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
      const j = form([0, 1, 2], [0, 1, 2]),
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
  if (id === "direct")
    q.scene = {
      type: "bars",
      x: q.kind ? i : m,
      y: q.kind ? i * 1.5 : l,
      unit: q.kind ? "mR" : "mAs",
    };

  if (id === "hvl") q.prompt += " Assume a constant half-value layer.";
  for (const f of q.fields)
    if (
      f.p == null &&
      ["s", "ms", "mm", "cm", "mm Al equivalent", "keV", "%"].includes(f.unit)
    ) {
      f.p = Math.max(2, (fmt(f.exact).split(".")[1] || "").length);
      f.rounded = fmt(f.exact, f.p);
    }
  q.template = q.prompt.replace(/[0-9.]+/g, "#");
  return q;
}
