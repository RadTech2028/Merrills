import { core } from "./modules.js?v=26";
// Title, lessons, rule, example and common mistake.
export const course = {
  direct: [
    "Direct mAs & Intensity",
    ["direct"],
    "With everything else fixed, multiply starting intensity by new mAs divided by old mAs.",
    "20 to 30 mAs gives 1.5 times the intensity. 80 × 1.5 = 120.00 mR.",
    "Keep kVp, grid and SID constant.",
  ],
  path: [
    "Pathology Adjustments",
    ["path"],
    "In these textbook examples, additive conditions increase attenuation. Increase kVp by the stated 5–15%. For destructive conditions reduce mAs by the stated 25–50%.",
    "80 × 1.10 = 88 kVp. Separately, 40 × 0.75 = 30.0 mAs.",
    "Use only the given percentage. These examples are for education.",
  ],
  photon: [
    "Photon Energy",
    ["photon"],
    "Subtract energy retained or spent on binding from the initial energy.",
    "An 80 keV photon overcomes 20 keV binding. The electron gains 60 keV.",
    "For a characteristic photon subtract the outer binding energy from the inner binding energy.",
  ],
  geometry: [
    "Radiographic Distances",
    ["geometry"],
    "The object divides the source-to-receptor distance into two parts.",
    "100 cm SID minus 20 cm OID leaves 80 cm SOD.",
    "Use one length unit throughout.",
  ],
  magnify: [
    "Magnification",
    ["magnify"],
    "Divide SID by SOD to find magnification. Multiply object size by this factor.",
    "100 ÷ 80 = 1.25. An 8 cm object appears 10 cm wide.",
    "Subtract 1 before converting the factor to percent increase.",
  ],
  blur: [
    "Geometric Unsharpness",
    ["blur"],
    "Multiply focal spot size by OID divided by SOD.",
    "1.2 × (20 ÷ 80) = 0.30 mm.",
    "Report blur in focal spot units.",
  ],
  resolution: [
    "Spatial Resolution",
    ["resolution"],
    "Count each line and adjacent space as one pair.",
    "20 pairs across 5 mm gives 4 lp/mm.",
    "Pixel spacing limits sampling. It does not guarantee system resolution.",
  ],

  units: [
    "Scientific Notation & Unit Conversions",
    ["science", "units", "basic"],
    "A power of ten tells you how far to move the decimal. A prefix tells you how large one unit is.",
    "1 mGy = 10⁻³ Gy. Move three places left to get 0.001 Gy. Multiply by 1,000 to go back.",
    "A smaller unit means a larger count. Keep absorbed dose (Gy) separate from equivalent dose (Sv).",
  ],
  mas: [
    "mAs & Reciprocity",
    ["mas", "current", "time", "reciprocity", "equal"],
    "mAs = mA × seconds. For current use mA = mAs ÷ seconds. For time use seconds = mAs ÷ mA.",
    "50 mA × 0.2 s = 10 mAs. At 200 mA, 10 ÷ 200 = 0.05 s. Multiply by 1,000 to get 50 ms.",
    "Divide milliseconds by 1,000 before multiplying.",
  ],
  inverse: [
    "Inverse Square Law",
    ["inverse"],
    "To predict intensity at a new distance, use new intensity = measured intensity × (old distance ÷ new distance)².",
    "400 mR at 72 inches. Move to 40 inches. 72 ÷ 40 = 1.8. Multiply 400 × 1.8 × 1.8 = 1296.00 mR.",
    "Moving closer increases intensity. Put the old distance on top.",
  ],
  maintain: [
    "Exposure Maintenance",
    ["maintain"],
    "To keep receptor exposure steady, use new mAs = old mAs × (new SID ÷ old SID)². SID means source-to-image distance.",
    "40 to 72 inches gives 72 ÷ 40 = 1.8. Multiply 10 × 1.8 × 1.8 = 32.4 mAs.",
    "More distance requires more mAs. Use matching distance units.",
  ],
  kv: [
    "The 15% Rule",
    ["kv"],
    "Each step up in peak tube voltage (kVp) roughly doubles exposure. Halve mAs to compensate. Reverse each step to go back.",
    "80 → 92 → 106 kVp. For constant exposure, 20 → 10 → 5 mAs. Reverse the ladder and 5 → 10 → 20 mAs.",
    "Use the same ladder in reverse. Round displayed kVp to whole numbers.",
  ],
  grid: [
    "Grid Conversion",
    ["grid"],
    "When switching grids, new mAs = old mAs × new grid conversion factor ÷ old factor.",
    "8:1 to 12:1 uses factors 4 and 5. Divide 20 by 4 to get 5. Multiply by 5 to get 25.0 mAs.",
    "Look up the conversion factor. The ratio itself describes strip geometry.",
  ],
  ratio: [
    "Grid Ratio, Frequency & Performance",
    ["ratio", "frequency", "performance"],
    "Ratio = lead strip height ÷ interspace width. Frequency = strip count ÷ length.",
    "2.4 mm ÷ 0.3 mm gives 8:1. Separately, 120 strips across 3 cm gives 40 strips/cm.",
    "Match length units before calculating a ratio. Frequency has units.",
  ],
  combined: [
    "Receptor Exposure",
    ["combined"],
    "Predict a change by multiplying the new-to-old mAs ratio by (old SID ÷ new SID)² and old grid factor ÷ new factor. Double exposure per kVp step up and halve per step down.",
    "Double SID alone. The distance ratio is ½. Square it to get ¼ or 25% remaining. Multiply mAs by four to restore exposure.",
    "Only convert a relative change to mR when you have a measured starting value.",
  ],
  hvl: [
    "HVL & Filtration",
    ["hvl", "filter"],
    "One half-value layer (HVL) halves intensity. Layer count = filter thickness ÷ one HVL. For a constant HVL, halve the starting value once per layer.",
    "9 mm Al ÷ 3 mm Al = 3 layers. 12 → 6 → 3 → 1.50 mGy. That leaves 12.5%.",
    "Constant HVL models a monoenergetic beam. In a diagnostic beam filtration preferentially removes low-energy photons. Intensity drops, average energy and penetrating ability rise, and successive HVLs can increase.",
  ],
  big: [
    "Combined Technique Adjustments",
    ["big", "timing"],
    "To maintain exposure, start with mA × seconds. Compensate for each kVp step, then multiply by (new SID ÷ old SID)² and new grid factor ÷ old factor.",
    "60 → 69 kVp halves 10 to 5 mAs. 5 × (72 ÷ 40)² = 16.2. From 8:1 to 12:1 multiply by 5 ÷ 4 → 20.25 → 20.3 mAs. For two steps, 80 → 92 → 106 kVp takes 20 → 10 → 5 mAs. 5 × (60 ÷ 40)² = 11.25. Multiply by 5 ÷ 4 → 14.0625 → 14.1 mAs.",
    "Keep full precision until the final answer. For time, divide unrounded mAs by the new current.",
  ],
  rank: [
    "Relative Receptor Exposure Ranking",
    ["rank"],
    "Compare techniques at one reference. Calculate mA × seconds, adjust mAs for each voltage step, then multiply by (reference SID ÷ row SID)² and reference grid factor ÷ row factor.",
    "At 69 kVp, 72 inches and no grid, A starts at 200 × 0.10 = 20 mAs. Halve to 10, multiply by 3.24 and divide by 4 → 8.10 equivalent mAs. Repeat for B, C and D below.",
    "Equivalent mAs are comparison values. They do not measure radiation. Rank before rounding.",
  ],
  mixed: [
    "Comprehensive Mixed Practice",
    ["mixed"],
    "Identify the unknown first. To predict intensity put old distance on top. To maintain exposure put new distance on top.",
    "Moving from 36 to 72 inches gives (36 ÷ 72)² = ¼ intensity. For constant exposure, multiply 10 mAs by (72 ÷ 36)² → 40.0 mAs.",
    "Check whether the question asks for a measured value, a relative change or a compensating technique.",
  ],
};
export const pools = {
  mas: ["mas", "reciprocity"],

  hvl: ["hvl", "filter"],
};
export const pool = (id) =>
  id === "mixed"
    ? core.filter((id) => id !== "mixed").flatMap(pool)
    : pools[id] || [id];
