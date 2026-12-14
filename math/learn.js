import { diagram } from "./visual.js?v=16";
import {
  gridName,
  fmt,
  voltage,
  adjust,
  receive,
  intensity,
} from "./engine.js?v=16";
import { grid, conversions } from "./topics.js";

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
          ? plot(
              "Equal groups",
              "Each pack adds four markers.",
              ["One pack", n + " packs"],
              [4, n * 4],
            )
          : kind === 5
            ? {
                type: "flow",
                parts: [n, n * 10, n * 100, n * 1000],
                title: "Multiply by ten",
                caption: "Read from left to right.",
              }
            : plot(
                "Two steps",
                "Add first, then double.",
                ["Sum", "Double"],
                [n + 3, 2 * (n + 3)],
              );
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
        {
          type: "flow",
          title: "Same amount",
          caption: "Only the unit changes.",
          parts: [n + " " + a, fmt(n * f) + " " + b],
        },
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
      { type: "bars", x: 50, y: x * 5, unit: "mR" },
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
        ? { type: "kv", k, n }
        : {
            type: "flow",
            title: "No change",
            parts: [k + " kVp", k + " kVp"],
            caption: "Keep the same mAs.",
          },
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
    [range("Layers", 3, 1, 6)],
    (count) => [
      "Each half-value layer lets half of what reaches it through.",
      `Start with 160 mR. Divide by 2 once for each layer.`,
      Array.from({ length: count + 1 }, (_, i) => 160 / 2 ** i).join(" → ") +
        " mR",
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
    "Apply the percentage given in a class problem",
    [range("Increase (%)", 25, 25, 50, 5)],
    (p) => [
      "For this destructive pathology exercise, increase the original 20 mAs.",
      `Find ${p}% of 20 by multiplying by ${p / 100}. Add that amount to 20.`,
      `20 + ${p / 5} = ${fmt(20 + p / 5, 1)} mAs`,
      {
        type: "percent",
        p,
        label: "Increase",
        caption: "The shaded share is added to the original amount.",
      },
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
  rank: [
    "Compare two techniques on the same scale",
    [range("Second current (mA)", 300, 100, 500, 50)],
    (a) => [
      "When distance, grid and kVp match, compare mAs directly.",
      `Both exposures last 0.1 seconds. Multiply each current by 0.1. The higher mAs gives more exposure.`,
      a === 200
        ? "The exposures match"
        : a > 200
          ? "B gives more exposure"
          : "A gives more exposure",
      plot(
        "Tube loading",
        "For different setups, also account for distance, grid and kVp.",
        ["A (mAs)", "B (mAs)"],
        [20, a / 10],
      ),
    ],
  ],
};
for (const id of ["big", "combined", "mixed"]) {
  const predict = id === "combined",
    mixed = id === "mixed";
  lessons[id] = [
    predict
      ? "Predict exposure after several changes"
      : mixed
        ? "Adjust a technique for a new exposure target"
        : "Work through a distance, grid and kVp change",
    [
      range("New SID (in)", 72, 36, 80),
      gridSelect,
      range("15% steps", 1, -1, 1),
    ],
    (b, g, n) => {
      const y = predict
        ? receive(100, 10, 10, 40, b, 4, g + 1, n)
        : adjust(10, 40, b, 4, g + 1, n) * (mixed ? 2 : 1);
      return [
        predict
          ? "Keep 10 mAs and predict the new exposure."
          : mixed
            ? "Aim for twice the original exposure."
            : "Keep the exposure constant by adjusting one thing at a time.",
        `Start at 40 inches with an 8:1 grid and 60 kVp. Change to ${fmt(voltage(60, n), 0)} kVp. ` +
          (predict
            ? `Start with 100 mR. Multiply by 40 ÷ ${b} twice, then 4 ÷ ${g + 1}, then ${2 ** n}.`
            : `Multiply 10 mAs by ${b} ÷ 40 twice, then ${g + 1} ÷ 4. Divide by ${2 ** n} for kVp.${mixed ? " Double the result." : ""}`),
        predict ? fmt(y, 2) + " mR" : fmt(y, 1) + " mAs",
        { type: "grids", g: 4, h: g + 1 },
      ];
    },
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
      num.max = [2, 3].includes(+controls[0].value) ? 15 : 10;
      num.parentElement.firstChild.textContent =
        [
          "Tenths",
          "Groups of 10%",
          "Side length",
          "Side length",
          "Packs",
          "Starting number",
          "Starting number",
        ][controls[0].value] + " ";
    }
    const args = controls.map((el) => {
      if (el.type === "range") el.previousElementSibling.textContent = el.value;
      return +el.value;
    });
    const [title, body, result, scene] = build(...args);
    find("h2").textContent = title;
    find("p").textContent = body;
    find("output").textContent = result;
    find("#scene").innerHTML = diagram({ topic: id, scene }, true);
  }
  host.oninput = update;
  update();
}
