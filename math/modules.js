import { equations } from "./equations.js?v=18";
export const categories = {
  "Math fundamentals": ["units", "mas", "direct"],
  "Distance & exposure": ["inverse", "maintain", "kv", "combined"],
  "Grids & beam properties": ["grid", "ratio", "hvl", "photon"],
  "Image geometry & detail": ["geometry", "magnify", "blur", "resolution"],
  "Technique adjustments & comparisons": ["path", "big", "rank", "mixed"],
};
// Keep the established mixed-practice selection independent of display order.
export const core = ["units", "mas", "direct", "inverse", "maintain", "kv",
  "grid", "combined", "big", "rank", "mixed"];
const sections = {
  mas: 3,
  direct: 4,
  combined: 4,
  inverse: 5,
  maintain: 6,
  kv: 7,
  grid: 8,
  big: 9,
  rank: 8,
  hvl: 11,
  path: 12,
  ratio: 13,
  photon: 14,
  geometry: 15,
  magnify: 16,
  blur: 17,
  resolution: 18,
  mixed: 6,
};
const symbols = {
  3: "mA is tube current, s is seconds, ms is milliseconds and mAs is tube loading.",
  4: "I is intensity. Keep voltage, distance and attenuation fixed when changing only mAs.",
  5: "I is intensity and D is distance from the source. Assume a point source in free air.",
  6: "SID is source-to-image receptor distance.",
  7: "kVp is peak tube voltage. A standalone decrease uses 0.85. For a shared ladder, reverse the existing steps. The exposure change is approximate.",
  8: "GCF is the classroom grid conversion factor. Use 1 for no grid.",
  9: "For each upward voltage step halve mAs. For each step back down double it. Apply distance and grid changes next.",
  11: "x is filter thickness. n counts half-value layers of the same material.",
  12: "p is the stated percentage divided by 100. Textbook exercises only. Follow clinical protocols in practice.",
  13: "h is lead height, d is the gap and N counts strips over length L. Selectivity compares primary and scatter transmission. K compares contrast.",
  14: "Eγ is photon energy, Eb is binding energy and KE is kinetic energy. Count binding energy once. The final proportionality uses atomic number Z and energy E away from absorption edges. It cannot give absolute probability.",
  15: "SID spans source to receptor, SOD spans source to object and OID spans object to receptor.",
  16: "MF is magnification factor. IS and OS mean image and object size.",
  17: "FSS is effective focal spot size. OID and SOD must share a unit.",
  18: "N counts line pairs across length L. Pixel pitch p is in mm. Nyquist is a sampling limit.",
};
export function sheet(id) {
  const n = sections[id];
  if (!n) return "";
  const list =
    id === "big"
      ? [equations[6][1], equations[8][1], ...equations[9]]
      : id === "rank"
        ? [equations[6][1], equations[8][3]]
        : equations[n];
  return `<details class="math-sheet"><summary>Equations & symbols</summary><p>${symbols[n]} Subscripts 1 and 2 mean original and new.</p>${list.map((x) => `<div class="notation">${x}</div>`).join("")}</details>`;
}
export function formula(q) {
  if (q.relative) {
    const [, a, b] = q.table;
    return [
      a[2] !== b[2] || a[3] !== b[3] ? equations[4][1] : "",
      a[4] !== b[4] ? equations[5][1] : "",
      a[5] !== b[5]
        ? '<math display="block"><mfrac><msub><mi>I</mi><mn>2</mn></msub><msub><mi>I</mi><mn>1</mn></msub></mfrac><mo>=</mo><mfrac><msub><mi>GCF</mi><mn>1</mn></msub><msub><mi>GCF</mi><mn>2</mn></msub></mfrac></math>'
        : "",
    ]
      .filter(Boolean)
      .map((x) => "<div>Single-factor change</div>" + x)
      .join("");
  }
  if (q.topic === "reciprocity" && q.fields[0].options) return equations[3][5];
  if (q.performance) return equations[13][q.performance];
  const { topic: t, kind: j } = q;
  const index = {
    mas: j,
    reciprocity: j ? 6 : 7,
    direct: j ? 2 : 1,
    inverse: j % 2 ? 3 : 1,
    maintain: j % 2 ? 2 : 1,
    grid: 1,
    kv: q.scene?.n > 0 ? 0 : 1,
    path: q.fields[0].unit === "mAs" ? 1 : 0,
    ratio: q.fields[0].unit === "strips/cm" ? 1 : 0,
    geometry: 1,
    magnify: 1,
    blur: 0,
    resolution: 0,
    filter: 4,
    photon: { 0: 0, 2: 1, 4: 2, 5: 3 }[j],
    hvl: { 0: 1, 3: 2, 4: 3 }[j],
  };
  if (t === "big" || t === "rank") return equations[6][1] + equations[8][1];
  if (t === "kv" && [1, 2].includes(j))
    return equations[7][q.scene.n > 0 ? 2 : 3];
  if (t === "filter" && j === 3) return "";
  if (t === "hvl" && j == null) return equations[11][0] + equations[11][1];
  if (q.title === "Convert time")
    return equations[3][q.fields[0].unit === "s" ? 3 : 4];
  if (t === "grid" && q.advice) return equations[8][0];
  return equations[sections[t] ?? (t === "filter" ? 11 : 3)]?.[index[t]] || "";
}
export function arithmetic(text) {
  return text
    .replace(/10\^\((-?\d+)\)/g, "10<sup>$1</sup>")
    .replace(/2\^(\d+)/g, "2<sup>$1</sup>")
    .replace(
      /(\d+(?:\.\d+)?) (?:÷|\/) (\d+(?:\.\d+)?)/g,
      "<math><mfrac><mn>$1</mn><mn>$2</mn></mfrac></math>",
    );
}
