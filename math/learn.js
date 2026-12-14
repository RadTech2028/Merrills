import { arithmetic } from "./modules.js?v=18";
import { classroom, standardize } from "./techniques.js?v=18";
import { diagram } from "./visual.js?v=18";
import {
  gridName,
  fmt,
  voltage,
  adjust,
  receive,
  intensity,
} from "./engine.js?v=18";
import { grid, conversions } from "./topics.js?v=18";

// Each lesson uses a concrete example. Changing a control updates the
// diagram, the worked arithmetic and the result together.
const range = (label, value, min, max, step = 1) => ({
  label,
  value,
  min,
  max,
  step,
});
const select = (label, items, value = 0) => ({ label, value, items });
const ma = range("Current (mA)", 200, 50, 500, 50);
const time = range("Time (ms)", 100, 10, 500, 10);
const pair = [
  range("Original distance (in)", 40, 20, 100),
  range("New distance (in)", 72, 20, 100),
];
const load = range("Starting mAs", 10, 1, 50);
const gridSelect = select(
  "New grid",
  grid.map((_, i) => gridName(i + 1)),
  4,
);
const steps = range("15% steps", 1, -2, 2);
const choices = [
  "Fractions",
  "Percentages",
  "Squares",
  "Square roots",
  "Proportions",
  "Powers of ten",
  "Order of operations",
];
const plot = (title, caption, labels, values) => ({
  type: "plot",
  title,
  caption,
  labels,
  values,
});
const beam = (a, b, x, y, unit) => ({ type: "beam", a, b, x, y, unit });
const rounded = (n) => +n.toPrecision(5);
const basic = (kind, n) => {
  const square = n * n;
  const examples = [
    [
      "A fraction tells you how many equal parts you have.",
      `Divide ${n} by 10 to write tenths as a decimal.`,
      `${n} ÷ 10 = ${n / 10}`,
    ],
    [
      "Percent means out of 100.",
      `${10 * n}% is ${n} tenths. Multiply 50 by ${n / 10}.`,
      `${10 * n}% of 50 is ${5 * n}`,
    ],
    [
      "A square has the same number of tiles across and down.",
      `Count ${n} tiles per row and ${n} rows.`,
      `${n} × ${n} = ${square}`,
    ],
    [
      "A square root tells you the length of one side of a square.",
      `Arrange ${square} tiles in equal rows and columns. Count one edge. Check with ${n} × ${n}.`,
      `√${square} = ${n}`,
    ],
    [
      "Keep the same amount in each group.",
      `One pack holds 4 markers. With ${n} packs you have ${n} groups of 4.`,
      `${n} × 4 = ${4 * n} markers`,
    ],
    [
      "Each power of ten moves the decimal point one place.",
      `Start at ${n}. Multiply by 10 three times. You get ${n * 10}, then ${n * 100}, then ${n * 1000}.`,
      `${n} × 10³ = ${n * 1000}`,
    ],
    [
      "Do the part in parentheses first.",
      `Add ${n} and 3 to make ${n + 3}. Then double that sum.`,
      `(${n} + 3) × 2 = ${(n + 3) * 2}`,
    ],
  ];
  const scene =
    kind < 2
      ? {
          type: "percent",
          label: "Shaded part",
          p: 10 * n,
          caption: "The whole bar is split into ten equal parts.",
          tenths: true,
        }
      : kind < 4
        ? { type: "tiles", n }
        : kind === 4
          ? { type: "packs", n }
          : null;
  if (kind === 5) return scientific(n);
  return [...examples[kind], scene];
};
export const lessons = {
  basic: [
    "Fractions, percentages and square roots",
    [select("Skill", choices), range("Number", 4, 1, 10)],
    basic,
  ],
  units: [
    "Move between units without changing the amount",
    [
      select(
        "Conversion",
        conversions.map(([a, b]) => a + " → " + b),
      ),
      range("Amount", 2, 1, 10),
    ],
    (j, n) => {
      const [a, b, f] = conversions[j];
      return [
        "One measurement can have two names.",
        `One ${a} equals ${f} ${b}. Multiply by ${f} to go from ${a} to ${b}. Divide to go back.`,
        `${n} ${a} = ${fmt(n * f)} ${b}`,
        null,
      ];
    },
  ],
  mas: [
    "Find mAs from current and time",
    [ma, time],
    (a, t) => [
      "Current tells you how fast electrons flow. Time tells you how long they flow.",
      `Divide ${t} ms by 1,000 to get ${t / 1000} seconds. Multiply by ${a} mA.`,
      `${a} × ${t / 1000} = ${fmt((a * t) / 1000, 1)} mAs`,
      {
        type: "flow",
        title: "Exposure time",
        parts: [t + " ms", t / 1000 + " s", (a * t) / 1000 + " mAs"],
        caption: "Convert time first, then multiply by current.",
      },
    ],
  ],
  reciprocity: [
    "Change time and current together",
    [ma],
    (a) => [
      "Keep the same mAs with a different exposure time.",
      `Start with 200 mA for 0.1 seconds. That gives 20 mAs. Divide 20 by the new current, ${a} mA.`,
      `20 ÷ ${a} ≈ ${rounded(20 / a)} s`,
      plot(
        "Time in seconds",
        "More current means less time.",
        ["Original", "New"],
        [0.1, rounded(20 / a)],
      ),
    ],
  ],
  direct: [
    "See how mAs affects exposure",
    [load],
    (x) => [
      "Double the mAs and you double exposure if everything else stays the same.",
      `Here, 10 mAs gives 50 mR. Each mAs adds 5 mR.`,
      `${x} × 5 = ${x * 5} mR`,
      { type: "rays", x: 10, y: x },
    ],
  ],
  inverse: [
    "Predict intensity when distance changes",
    [...pair, range("Starting intensity (mR)", 180, 10, 400, 10)],
    (a, b, x) => {
      const y = fmt(intensity(x, a, b), 2);
      return [
        "Move farther away and the same beam spreads over more area.",
        `Start with ${x} mR. Multiply by ${a} ÷ ${b} twice. Keep the technique unchanged.`,
        `${x} × (${a} ÷ ${b})² = ${y} mR`,
        beam(a, b, x, y, "mR"),
      ];
    },
  ],
  maintain: [
    "Keep the same exposure at a new distance",
    [...pair, load],
    (a, b, x) => {
      const y = fmt(adjust(x, a, b, 1, 1, 0), 1);
      return [
        "A longer distance spreads the beam out. Increase mAs to compensate.",
        `Divide the new distance (${b}) by the original (${a}). Multiply ${x} mAs by that ratio twice.`,
        `${x} × (${b} ÷ ${a})² = ${y} mAs`,
        beam(a, b, x, y, "mAs"),
      ];
    },
  ],
  kv: [
    "Balance kVp and mAs",
    [range("Starting kVp", 80, 70, 90), steps, load],
    (k, n, m) => [
      "One 15% increase in kVp roughly doubles exposure.",
      `To keep exposure steady, halve mAs for every step up. Double mAs for every step down. Here you start with ${m} mAs.`,
      `${fmt(voltage(k, n), 0)} kVp and ${fmt(m / 2 ** n, 1)} mAs`,
      n
        ? { type: "kv", k, n, m }
        : {
            type: "flow",
            title: "No change",
            parts: [k + " kVp", k + " kVp"],
            caption: "Keep the same mAs.",
          },
    ],
  ],
  performance: [
    "Grid performance",
    [
      range("Primary transmitted (%)", 60, 40, 80, 5),
      range("Scatter transmitted (%)", 15, 5, 30, 5),
    ],
    (x, y) => [
      "Grid selectivity",
      "Divide transmitted primary percentage by transmitted scatter percentage.",
      `${x} ÷ ${y} ≈ ${fmt(x / y, 2)}`,
    ],
  ],
  ratio: [
    "Compare strip height with gap width",
    [
      range("Height (mm)", 2.4, 1.8, 3.2, 0.1),
      range("Gap (mm)", 0.3, 0.2, 0.4, 0.05),
    ],
    (H, w) => [
      "The ratio tells you how many gaps would fit up one strip.",
      `Use millimeters for both lengths. Divide the height by the clear space between strips.`,
      `${H} ÷ ${w} ≈ ${rounded(H / w)}:1`,
      { type: "ratio", H, w, r: H / w },
    ],
  ],
  grid: [
    "Adjust mAs when switching grids",
    [gridSelect],
    (j) => [
      "A grid absorbs some of the beam. Its conversion factor tells you how much to compensate.",
      `Start at 20 mAs with an 8:1 grid. Its factor is 4. Divide by 4, then multiply by the new factor, ${j + 1}.`,
      `20 ÷ 4 × ${j + 1} = ${fmt(5 * (j + 1), 1)} mAs`,
      { type: "grids", g: 4, h: j + 1 },
    ],
  ],
  hvl: [
    "Halve the remaining intensity one layer at a time",
    [
      range("Layers", 3, 1, 6),
      range("Initial intensity (mGy)", 12, 1, 40),
      range("One HVL (mm Al)", 3, 1, 6),
    ],
    (count, initial = 12, mm = 3) => [
      "Each half-value layer lets half of what reaches it through.",
      `One HVL is ${mm} mm Al. ${count * mm} mm Al gives ${count} layers. Start at ${initial} mGy and halve once per layer. Changing the initial intensity alone leaves the HVL unchanged.`,
      Array.from({ length: count + 1 }, (_, i) =>
        i === count ? fmt(initial / 2 ** i, 2) : initial / 2 ** i,
      ).join(" → ") + " mGy",
      { type: "hvl", count },
    ],
  ],
  filter: [
    "Add the tube’s filtration and the extra filter",
    [
      range("Inherent (mm Al)", 0.8, 0.5, 2, 0.1),
      range("Added (mm Al)", 1.7, 0.8, 2.5, 0.1),
    ],
    (x, y) => [
      "The tube already filters some of the beam.",
      "Count that built-in filtration and the filter you add. Use the same aluminum equivalent for both.",
      `${x} + ${y} = ${fmt(x + y)} mm Al equivalent`,
      { type: "layers", x, y },
    ],
  ],
  photon: [
    "Find the energy lost by an electron",
    [range("Energy left (keV)", 30, 5, 90, 5)],
    (y) => [
      "When an electron slows down in a single interaction, the lost energy can become a photon.",
      "Start at 95 keV. Subtract the energy the electron keeps.",
      `95 − ${y} = ${95 - y} keV`,
      { type: "bars", x: 95, y, labels: ["Initial", "Remaining"], unit: "keV" },
    ],
  ],
  path: [
    "Destructive condition",
    [range("Reduction (%)", 25, 25, 50, 5)],
    (p) => [
      "Start with 40 mAs.",
      `Subtract ${p}% of 40 from the starting value.`,
      `40 − ${(40 * p) / 100} = ${fmt(40 * (1 - p / 100), 1)} mAs`,
    ],
  ],
  geometry: [
    "Locate the object",
    [range("OID (cm)", 20, 0, 50)],
    (x) => [
      "Source → object → receptor",
      "SID is 100 cm.",
      `100 − ${x} = ${100 - x} cm SOD`,
      { type: "axis", x },
    ],
  ],
  magnify: [
    "Change object distance",
    [range("OID (cm)", 20, 0, 50)],
    (x) => [
      "An 8 cm object at 100 cm SID",
      `SOD = ${100 - x} cm. Multiply 8 by 100 ÷ ${100 - x}.`,
      fmt(800 / (100 - x), 2) + " cm",
      { type: "axis", x },
    ],
  ],
  blur: [
    "Change object distance",
    [range("OID (cm)", 20, 0, 50)],
    (x) => [
      "1.2 mm focal spot at 100 cm SID",
      `SOD = ${100 - x} cm.`,
      fmt((1.2 * x) / (100 - x), 2) + " mm",
      { type: "axis", x },
    ],
  ],
  resolution: [
    "Count line pairs",
    [range("Pairs", 20, 5, 50)],
    (x) => [
      "Measure over 5 mm.",
      "Divide the count by five.",
      `${x} ÷ 5 = ${x / 5} lp/mm`,
    ],
  ],
  protect: [
    "Add repeated doses",
    [range("Exposures", 6, 1, 10)],
    (count) => [
      "Equal doses add up over time.",
      "Each exposure contributes 0.15 mSv. Multiply that by the number of exposures.",
      `${count} × 0.15 = ${fmt(count * 0.15, 2)} mSv`,
      { type: "repeat", count, w: 0.15 },
    ],
  ],
  heat: [
    "Estimate heat from repeated exposures",
    [range("Exposures", 3, 1, 6)],
    (n) => [
      "Heat units estimate how much heat builds up in the tube.",
      "Use 80 kVp and 20 mAs with a generator factor of 1. Multiply 80 by 20 for each exposure.",
      `1,600 × ${n} = ${1600 * n} HU`,
      plot(
        "Heat units",
        "Each exposure adds 1,600 HU.",
        ["Single", "Total"],
        [1600, 1600 * n],
      ),
    ],
  ],

  science: ["Powers of ten", [range("Exponent", -3, -9, 9)], scientific],
  current: [
    "Find current",
    [load, time],
    (m, t) => [
      "How much current?",
      "Divide milliseconds by 1,000. Then divide mAs by seconds.",
      `${m} ÷ ${t / 1000} ≈ ${rounded((m * 1000) / t)} mA`,
    ],
  ],
  time: [
    "Seconds & milliseconds",
    [load, ma],
    (m, a) => [
      "Find exposure time.",
      "Divide mAs by current. Multiply seconds by 1,000 for milliseconds.",
      `${m} ÷ ${a} ≈ ${rounded(m / a)} s or ${rounded((m * 1000) / a)} ms`,
    ],
  ],
  equal: [
    "Equivalent techniques",
    [ma],
    (a) => [
      "Which two settings match?",
      "Compare each mA × time product. Doubling current and halving time keeps mAs unchanged.",
      `${a} × 0.1 s = ${2 * a} × 0.05 s = ${fmt(a * 0.1, 1)} mAs`,
    ],
  ],
  frequency: [
    "Grid frequency",
    [range("Strips", 120, 40, 240, 10), range("Length (cm)", 3, 1, 5)],
    (x, y) => [
      "Count strips per centimeter.",
      "Divide strip count by the length measured.",
      `${x} ÷ ${y} = ${x / y} strips/cm`,
    ],
  ],
  rank: [
    "Change the reference",
    [
      select("Reference kVp", [60, 69], 1),
      range("Reference SID (in)", 72, 36, 80),
      select(
        "Reference grid",
        grid.map((_, i) => gridName(i + 1)),
      ),
    ],
    (j, d, g) => {
      const calc = standardize(classroom, [60, 69], [60, 69][j], d, g + 1);
      return [
        "One reference for every technique.",
        "Change the reference below. Equivalent mAs change for every row, but the order stays the same.",
        calc
          .sort((a, b) => a.result - b.result)
          .map((r) => r.id)
          .join(" → "),
      ];
    },
  ],
  combined: [
    "Measured and relative exposure",
    [range("New distance (in)", 40, 36, 100)],
    (b) => [
      "What reaches the receptor?",
      `Start with 400 mR at 72 inches. Multiply by (72 ÷ ${b})².`,
      fmt(intensity(400, 72, b), 2) +
        " mR · " +
        fmt(intensity(100, 72, b), 2) +
        "% of original",
      beam(72, b, 400, fmt(intensity(400, 72, b), 2), "mR"),
    ],
  ],
  big: [
    "Voltage, distance and grid",
    [range("New SID (in)", 72, 36, 80), gridSelect],
    (d, g) => [
      "Maintain receptor exposure.",
      `Start at 10 mAs, 40 inches and 8:1. Going from 60 to 69 kVp halves mAs to 5. Multiply by (${d} ÷ 40)², then by ${g + 1} ÷ 4.`,
      fmt(adjust(10, 40, d, 4, g + 1, 1), 1) + " mAs",
      beam(40, d, 10, fmt(adjust(10, 40, d, 4, g + 1, 1), 1), "mAs"),
    ],
  ],
  timing: [
    "Voltage and time",
    [range("New current (mA)", 400, 100, 600, 50)],
    (a) => [
      "Find the new time.",
      "300 mA × 0.6 seconds gives 180 mAs. Going from 80 to 92 kVp halves this to 90 mAs.",
      `90 ÷ ${a} ≈ ${rounded(90 / a)} s or ${rounded(90000 / a)} ms`,
    ],
  ],
  mixed: [
    "Choose the right distance ratio",
    [range("New distance (in)", 72, 36, 80)],
    (b) => [
      "Two questions, opposite ratios.",
      "Start at 36 inches and 10 mAs. Compare the intensity change with the adjustment to keep intensity steady.",
      `${fmt(intensity(100, 36, b), 2)}% intensity at fixed mAs. Use ${fmt(10 * (b / 36) ** 2, 1)} mAs to maintain exposure.`,
    ],
  ],
};
function scientific(e) {
  return [
    "Move the decimal one place per step.",
    e === 0
      ? "Ten to the zero power equals one."
      : `Move ${Math.abs(e)} places ${e > 0 ? "right" : "left"}. One gray equals 100 cGy or 1,000 mGy.`,
    `1 × 10^(${e}) = ${(10 ** e).toFixed(Math.max(0, -e))}`,
  ];
}
export function teach(host, id) {
  const [, inputs, build] = lessons[id];
  host.innerHTML = `<div class="lesson-layout"><div id="scene"></div><div><h2></h2><p></p><output></output><div class="adjust">${inputs.map(({ label, value, min, max, step, items }) => `<label>${label} ${items ? `<select>${items.map((item, j) => `<option value="${j}" ${j === value ? "selected" : ""}>${item}</option>`).join("")}</select>` : `<b></b><input type="range" value="${value}" min="${min}" max="${max}" step="${step}">`}</label>`).join("")}</div></div></div>`;
  const find = (s) => host.querySelector(s);
  function update() {
    const controls = [...host.querySelectorAll("select,input")];
    if (id === "basic") {
      const num = controls[1];
      num.min = +controls[0].value === 5 ? -9 : 1;
      num.max =
        +controls[0].value === 5
          ? 9
          : [2, 3].includes(+controls[0].value)
            ? 15
            : 10;
      num.parentElement.firstChild.textContent =
        [
          "Tenths",
          "Groups of 10%",
          "Side length",
          "Side length",
          "Packs",
          "Exponent",
          "Starting number",
        ][controls[0].value] + " ";
    }
    const args = controls.map((el) => {
      if (el.type === "range") el.previousElementSibling.textContent = el.value;
      return +el.value;
    });
    const [title, body, result, scene] = build(...args);
    find("h2").textContent = title;
    find("p").innerHTML = arithmetic(body);
    find("output").innerHTML = arithmetic(result);
    if (id === "rank") {
      const [j, d, g] = args;
      const rows = standardize(classroom, [60, 69], [60, 69][j], d, g + 1);
      const breakdown = `<div class="numbers" id="breakdown"><table><tr><th>ID</th><th>mAs</th><th>After kVp</th><th>After SID</th><th>Equivalent mAs</th></tr>${rows.map((r) => `<tr><td>${r.id}</td><td>${r.initial}</td><td>${r.volts.at(-1)}</td><td>${fmt(r.distance, 2)}</td><td>${fmt(r.result, 2)}</td></tr>`).join("")}</table><small>Displayed to hundredths. The ranking uses unrounded values.</small></div>`;
      find("#breakdown")?.remove();
      host.insertAdjacentHTML("beforeend", breakdown);
    }
    find("#scene").hidden = !scene;
    find("#scene").innerHTML = diagram({ topic: id, scene }, true);
  }
  host.oninput = update;
  update();
}
