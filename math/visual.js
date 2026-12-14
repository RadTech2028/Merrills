import { gridName, fmt, voltage } from "./engine.js?v=16";
import { grid } from "./topics.js";

const mint = "var(--mint)",
  ink = "var(--text)";
const label = (x, y, s, color = ink, size = 18) =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="middle">${s}</text>`;
const rect = (x, y, w, h, color = mint) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="2"/>`;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
function strips(cx, r, height) {
  if (!r) return label(cx, 140, "No grid");
  const gap = height / r,
    pitch = gap + 6,
    count = Math.min(8, Math.floor(155 / pitch) + 1);
  return repeat(count, (i) =>
    rect(
      cx + (i - (count - 1) / 2) * pitch - 3,
      135 - height / 2,
      6,
      height,
      ink,
    ),
  );
}
export function diagram(q, done = false) {
  const s = q.scene;
  if (!s || (s.after && !done)) return "";
  let title,
    caption,
    body,
    key = "";
  switch (s.type) {
    case "plot": {
      title = s.title;
      caption = s.caption;
      body = s.values
        .map(
          (v, j) =>
            label(250, 66 + 120 * j, s.labels[j] + " · " + v, j ? mint : ink) +
            rect(
              50,
              90 + 120 * j,
              (400 * v) / Math.max(...s.values),
              28,
              j ? mint : ink,
            ),
        )
        .join("");
      break;
    }
    case "flow": {
      title = s.title;
      caption = s.caption;
      const w = 500 / s.parts.length;
      body = s.parts
        .map(
          (v, i) =>
            label(
              w * (i + 0.5),
              155,
              v,
              i === s.parts.length - 1 ? mint : ink,
              Math.min(24, (w - 24) / (0.64 * String(v).length)),
            ) + (i ? label(w * i, 155, "→", mint, 21) : ""),
        )
        .join("");
      break;
    }
    case "tiles": {
      title = "Square array";
      caption = `${s.n} rows of ${s.n} tiles. Count the tiles along one edge.`;
      const size = 218 / s.n;
      body =
        repeat(s.n, (j) =>
          repeat(s.n, (i) =>
            rect(
              141 + size * i,
              44 + size * j,
              size - 3,
              size - 3,
              j ? ink : mint,
            ),
          ),
        ) +
        label(250, 30, s.n, mint) +
        label(117, 155, s.n);
      break;
    }
    case "beam": {
      title = "Beam spread";
      caption =
        q.topic === "maintain"
          ? "Lines mark the two receptor positions."
          : "Distances are measured from the source.";
      key = `Original → <b>New</b>`;
      const { a, b, x, y, unit } = s,
        far = Math.max(a, b);
      const close = Math.abs(a - b) / far < 0.3;
      body = `<defs><linearGradient id="rays"><stop stop-color="${mint}" stop-opacity=".7"/><stop offset="1" stop-color="${mint}" stop-opacity=".12"/></linearGradient></defs>
 <path d="M48 150 L418 63 V237 Z" stroke="${mint}" fill="url(#rays)"/>
 <path d="M48 150H418" stroke="${ink}" stroke-dasharray="4 7"/>
 <circle cx="48" cy="150" r="16" stroke="${mint}" fill="none"/><circle cx="48" cy="150" r="9" fill="${mint}"/>${label(48, 193, "Source", ink, 15)}`;
      [a, b].forEach((z, i) => {
        const X = 48 + (370 * z) / far,
          h = (87 * z) / far,
          color = i ? mint : ink;
        // Stagger nearby labels without moving either measurement plane.
        const shift = close && (z < far || (a === b && !i)) ? 95 : 0;
        const val = i ? (done ? (y ?? q.fields[0].rounded) : "?") : x;
        body += rect(X - 2.5, 150 - h, 5, 2 * h, color);
        if (shift)
          body += `<path d="M${X} ${150 - h}l-60 -17 M${X} ${150 + h}l-60 17" stroke="${color}" fill="none"/>`;
        if (unit)
          body += label(
            X - shift,
            130 - h - (shift ? 9 : 0),
            val + " " + unit,
            color,
          );
        body += label(X - shift, 181 + h + (shift ? 10 : 0), z + " in", color);
      });
      break;
    }
    case "ratio": {
      title = "Grid cross section";
      key = "Side view";
      caption = "The gap is measured between the edges of two strips.";
      const gap = 176 / s.r,
        pitch = gap + 8;
      body = repeat(7, (i) => rect(249 + (i - 3) * pitch - 4, 62, 8, 176, ink));
      const left = 249 - 3 * pitch - 18;
      body +=
        `<path d="M${left} 62h-10v176h10 M253 54v-9h${gap}v9" fill="none" stroke="${mint}" stroke-width="2"/>` +
        label(left - 57, 155, s.H + " mm", mint) +
        label(253 + gap / 2, 30, s.w + " mm", mint) +
        label(249, 272, "Lead strips", ink, 16);
      break;
    }
    case "grids": {
      title = "Grid change";
      caption = "A higher grid ratio means taller strips for the same gap.";
      body =
        label(125, 35, "Original") +
        label(375, 35, "New", mint) +
        label(250, 140, "→", mint, 26);
      [s.g, s.h].forEach((g, j) => {
        const cx = 125 + 250 * j;
        body +=
          strips(cx, grid[g - 1], grid[g - 1] * 10.5) +
          label(cx, 262, gridName(g), j ? mint : ink);
      });
      break;
    }
    case "hvl": {
      title = "Half-value layers";
      caption = "Each layer cuts the remaining intensity in half.";
      const space = 396 / (s.count + 1);
      body = repeat(
        s.count + 1,
        (j) =>
          rect(
            52 + j * space,
            238 - 184 / 2 ** j,
            space * 0.67,
            184 / 2 ** j,
            j ? mint : ink,
          ) + label(52 + (j + 0.335) * space, 264, j ? j : "Start", ink, 16),
      );
      break;
    }
    case "layers": {
      title = "Filtration";
      caption = "The widths show each contribution in mm Al equivalent.";
      const a = (380 * s.x) / (s.x + s.y);
      body =
        rect(60, 97, a, 88, ink) +
        rect(60 + a, 97, 380 - a, 88) +
        label(60 + a / 2, 78, s.j === 3 ? "Current" : "Inherent", ink, 15) +
        label(60 + a / 2, 215, s.x) +
        label(250 + a / 2, 78, "Added", mint, 16) +
        label(250 + a / 2, 215, s.y, mint);
      break;
    }
    case "repeat": {
      title = "Cumulative dose";
      caption = "Each block represents one exposure.";
      body =
        repeat(s.count, (j) =>
          rect(
            50 + (j * 400) / s.count,
            100,
            400 / s.count - 5,
            85,
            j % 2 ? ink : mint,
          ),
        ) + label(250, 225, s.w + " mSv each");
      break;
    }
    case "percent": {
      title = "Percentage";
      caption = s.caption;
      body =
        rect(50, 116, 400, 62, "var(--line)") +
        rect(50, 116, s.p * 4, 62) +
        label(250, 86, s.label + " · " + s.p + "%", mint, 23) +
        label(55, 211, "0%") +
        label(450, 211, "100%") +
        (s.tenths
          ? repeat(9, (i) => rect(89 + 40 * i, 116, 2, 62, "var(--deep)"))
          : "");
      break;
    }
    case "bars": {
      title = q.topic === "direct" ? "Direct relationship" : "Energy levels";
      caption =
        q.topic === "direct"
          ? "Exposure and mAs change in the same proportion."
          : "Compare the two energy values.";
      body = [s.x, s.y]
        .map(
          (v, j) =>
            label(
              250,
              65 + 123 * j,
              (s.labels?.[j] ?? (j ? "New" : "Original")) +
                " · " +
                fmt(v) +
                " " +
                s.unit,
              j ? mint : ink,
            ) +
            rect(
              48,
              85 + 123 * j,
              (400 * v) / Math.max(s.x, s.y),
              30,
              j ? mint : ink,
            ),
        )
        .join("");
      break;
    }
    case "kv": {
      title = "Voltage changes";
      caption = "Apply each change to the previous value before rounding.";
      const steps = Math.abs(s.n);
      body = repeat(steps + 1, (j) => {
        const x = 70 + (j * 360) / steps,
          y = 150 + (steps / 2 - j) * 70 * Math.sign(s.n);
        return (
          rect(x - 49, y, 98, 5, j ? mint : ink) +
          label(
            x,
            y - 14,
            (j ? (done ? fmt(voltage(s.k, j * Math.sign(s.n))) : "?") : s.k) +
              " kVp",
            j ? mint : ink,
            16,
          ) +
          (j < steps
            ? label(
                x + 180 / steps,
                y - 32 * Math.sign(s.n),
                s.n > 0 ? "+15%" : "−15%",
                mint,
              )
            : "")
        );
      });
      break;
    }
    default:
      return "";
  }
  return `<div class="scene-heading"><strong>${title}</strong><span>${key}</span></div><svg role="img" aria-label="${title}. ${caption}" viewBox="0 0 500 300">${body}</svg><div class="scene-note">${caption}</div>`;
}

function basicHint(prompt) {
  const [x, y, z] = prompt.match(/\d+/g).map(Number);
  if (prompt.includes("√")) {
    const lower = Math.max(1, Math.floor((Math.sqrt(x) - 1) / 5) * 5);
    return `Which whole number times itself makes ${x}? Try ${lower} × ${lower} = ${lower ** 2}. ${x > lower ** 2 ? "Try a larger number next." : "Check the product."}`;
  }
  if (prompt.startsWith("Square"))
    return `Write ${x} twice with a multiplication sign between the numbers. Doubling would give a different operation.`;
  if (prompt.startsWith("Solve"))
    return `How many times does ${y} fit into ${z}? Multiply ${x} by that same amount.`;
  if (prompt.startsWith("Evaluate"))
    return `Add ${x} and ${y} first. Multiply that sum by itself before dividing by 2.`;
  if (prompt.startsWith("Convert"))
    return `Split ${x} into ${y} equal shares. The bottom number tells you what to divide by.`;
  if (prompt.includes("10³"))
    return "Move the decimal point three places to the right. Fill empty places with zeros.";
  if (prompt.startsWith("Find"))
    return `Write ${x}% as ${x / 100}, then multiply by ${y}.`;
  return `First find ${y}% of ${x}. Then ${prompt.startsWith("Increase") ? "add that amount to" : "subtract that amount from"} ${x}.`;
}
export function guidance(q) {
  const f = q.fields[0],
    j = q.kind;
  const rules = {
    basic: q.prompt.startsWith("Evaluate")
      ? "Add inside the parentheses, square the sum, then divide by two."
      : q.prompt.startsWith("Solve")
        ? "Multiply the opposite corners, then divide by the known denominator."
        : q.prompt.startsWith("Convert")
          ? "Decimal = top number ÷ bottom number"
          : q.prompt.includes("√")
            ? "Find the positive number that multiplies by itself to give the value under the root."
            : q.prompt.includes("%")
              ? q.prompt.startsWith("Find")
                ? "Part = total × percentage ÷ 100"
                : "Change = starting value × percentage ÷ 100. Add or subtract the change."
              : q.prompt.includes("10³")
                ? "Multiply by 1,000."
                : "To square a number, multiply it by itself.",
    mas: [
      "mAs = current × seconds",
      "Current = mAs ÷ seconds",
      "Seconds = mAs ÷ current",
    ][j],
    reciprocity:
      "Find the original mAs first. Divide by the new " +
      (j ? "time in seconds." : "current."),
    direct: j
      ? "New mAs = old mAs × (new exposure ÷ old exposure)"
      : "New exposure = old exposure × (new mAs ÷ old mAs)",
    ratio:
      j === 1
        ? "Height = grid ratio × gap"
        : j === 2
          ? "Gap = strip height ÷ grid ratio"
          : "Grid ratio = strip height ÷ gap width",
    grid: "New mAs = old mAs × new grid factor ÷ old grid factor",
    kv: [
      "For each increase multiply kVp by 1.15. For each decrease multiply by 0.85.",
      "Halve mAs for each increase. Double it for each decrease.",
      "Each step up multiplies kVp by 1.15 and halves mAs. Each step down multiplies kVp by 0.85 and doubles mAs.",
      "Each step up doubles exposure. Each step down halves exposure.",
      "Multiply kVp by 1.15 going up or 0.85 going down. Count the steps to the target.",
    ][j],
    hvl: [
      "Remaining = original ÷ 2 for each layer",
      "Original = remaining × 2 for each layer",
      "Halve the intensity until you reach the target. Count the halvings.",
      "Start at 100% and halve once per layer.",
      "Removed = 100% minus the percentage left after halving once per layer.",
      "Keep halving until the result is strictly below the limit.",
      "Thickness = layer count × thickness of one layer",
    ][j],
    filter: [
      "Total = inherent + added",
      "Added = total − inherent",
      "Inherent = total − added",
      "Additional = required − current",
    ][j],
    photon: [
      "Maximum keV equals the kVp number.",
      "Photon energy = starting energy − energy left",
      "Photon energy = inner binding energy − outer binding energy",
      "X-ray energy = input energy × percentage ÷ 100",
    ][j],
    path:
      f.unit === "mAs"
        ? "New mAs = starting mAs × (1 + percentage ÷ 100)"
        : "New kVp = starting kVp × (1 − percentage ÷ 100)",
    protect: [
      "mSv = µSv ÷ 1,000",
      "Total = dose per exposure × count",
      "Transmitted = starting exposure × (1 − blocked percentage ÷ 100)",
      "Remaining = limit − (dose × count)",
      "New exposure = old exposure × (old distance ÷ new distance)²",
    ][j],
    heat: [
      "Heat units = kVp × mA × seconds × generator factor × count",
      "Joules = heat units × 0.78",
      "Heat units = joules ÷ 0.78",
    ][j],
    rank: "Multiply current by seconds. Adjust for kVp, then divide by SID twice and by the grid factor.",
    combined:
      "Scale the starting exposure by new mAs ÷ old mAs, then by (old SID ÷ new SID)² and old grid factor ÷ new factor. Double per kVp step up, halve per step down.",
  };
  rules.big = rules.mixed =
    "Start with mAs. Multiply by (new SID ÷ old SID)², then by new grid factor ÷ old factor. Halve for each kVp step up or double for each step down. Apply the target exposure multiplier.";
  const hints = {
    ratio: j === 3 ? "Convert the height to millimeters first." : q.hint,
    kv:
      j === 4
        ? "Start at the given voltage and apply one 15% change at a time."
        : q.hint,
    basic: q.topic === "basic" ? basicHint(q.prompt) : "",
    units:
      q.topic === "units"
        ? q.steps[0].includes("÷")
          ? "You are converting to a larger unit. The number should get smaller."
          : "You are converting to a smaller unit. The number should get larger."
        : "",
    filter: [
      "Both parts contribute to the total.",
      "Take the built-in filtration away from the total.",
      "Take the added filtration away from the total.",
      "How much is missing from the current total?",
    ][j],
    reciprocity:
      "Find the starting mAs first. Keep that same amount for the second exposure.",
    heat:
      j === 0
        ? "Calculate mAs from current and seconds before using the generator factor."
        : j === 1
          ? "Each heat unit gives less than one joule here."
          : "How many groups of 0.78 J fit into the energy given?",
    direct:
      "Find the factor of change in the two known values. Apply that same factor to the starting amount.",
    grid: "Look up both grid factors in the table below. A higher factor calls for more mAs.",
    path:
      f.unit === "mAs"
        ? "Find the extra mAs first, then add it to the original."
        : "Find the reduction first, then subtract it from the original kVp.",
    big: "Change one thing at a time. Start with the distance change, then look up both grid factors.",
    mixed:
      "Work out what keeps exposure steady first. Then apply the requested increase or decrease.",
    combined:
      "Check which factors increase exposure and which reduce it. A larger grid factor lets less through.",
    photon: [
      "Use the maximum possible energy for a single photon.",
      "Find how much energy the electron lost.",
      "Subtract the smaller binding energy from the larger one.",
      "Turn the percentage into a decimal first.",
    ][j],
    protect: [
      "A millisievert contains 1,000 microsieverts.",
      "Each exposure contributes the same amount.",
      "Find the percentage that gets through.",
      "Calculate the dose already received first.",
      "Greater distance lowers exposure.",
    ][j],
    mas: q.prompt.includes(" ms")
      ? "Convert milliseconds to seconds first."
      : "Current multiplied by seconds gives mAs. Which value is missing?",
    hvl:
      j === 6
        ? "All layers have the same thickness."
        : j === 1
          ? "Work backward by doubling once per layer."
          : q.hint,
  };
  if (["big", "mixed", "combined"].includes(q.topic)) {
    const [head, old, next] = q.table;
    const predict = q.topic === "combined",
      lines = [];
    if (old[4] === "?")
      lines.push(
        head[3].includes("ms")
          ? "Divide milliseconds by 1,000. Multiply seconds by mA to get mAs."
          : "Multiply mA by seconds to get mAs.",
      );
    if (predict)
      lines.push("Multiply the starting exposure by new mAs ÷ old mAs.");
    if (old[5] !== next[5])
      lines.push(
        predict
          ? "Multiply by old SID ÷ new SID twice."
          : "Multiply by new SID ÷ old SID twice.",
      );
    if (old[6] !== next[6])
      lines.push(
        predict
          ? "Multiply by old grid factor ÷ new grid factor."
          : "Multiply by new grid factor ÷ old grid factor.",
      );
    if (+old[1] !== +next[1])
      lines.push(
        (+next[1] > +old[1] === predict ? "Double" : "Halve") +
          " the result for each 15% step.",
      );
    if (q.topic === "mixed")
      lines.push(
        q.prompt.includes("double")
          ? "Double the result for the new target."
          : "Halve the result for the new target.",
      );
    if (q.fields.length > 1)
      lines.push(
        next[2] === "?"
          ? "Divide unrounded mAs by time in seconds to find current."
          : "Divide unrounded mAs by current to find seconds.",
      );
    rules[q.topic] = lines.join("\n");
    hints[q.topic] =
      old[4] === "?"
        ? "Find the original mAs first. Check the time unit in the table."
        : "Compare the two rows. Ignore any factor that stayed the same.";
  }
  return {
    formula: rules[q.topic] || q.formula,
    hint: hints[q.topic] || q.hint,
  };
}
