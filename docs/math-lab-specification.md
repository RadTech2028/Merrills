# Rad Review — PRE Math Lab specification

Purpose: implement a free, interactive radiographic exposure math learning and practice area for SUNY Orange radiography students. This document is a course-aligned implementation reference, not a clinical technique chart. Use the formulas and teaching method here in preference to generic radiography math conventions where the classroom method is explicitly specified. Keep PRE I and PRE II separate.

## 1. Implementation requirements

- Inspect the existing Rad Review repository and Math Lab before editing. Reuse existing navigation, theme tokens, UI components, persistence and question architecture where practical. Do not duplicate existing lessons or break unrelated functionality.
- Render equations with real mathematical typesetting (use the existing math renderer or KaTeX/MathJax if none exists). Render fractions vertically, use superscripts for powers, subscripts for original/new quantities, and visibly distinguish multiplication from division. Do not display raw LaTeX to students. Support light and dark themes and mobile layouts.
- Each topic should have a concise explanation, symbol definitions, clean formula(s), a worked example, and randomly generated practice. Show substitution, arithmetic, final answer, and units. Include a way to reveal solutions after attempting a problem.
- Separate calculation questions from conceptual questions. Photon interactions, filtration and grid construction/performance may be supplementary topics; do not force conceptual physics into numerical practice.
- Generate valid problems deterministically from a seed where useful. Compute answers from source parameters, not hardcoded text. Keep a question unchanged while it is being answered. Avoid accidental duplicate or ambiguous answer choices. For ranking questions ensure distinct exposures or explicitly permit ties.
- Educational use only: never present these approximations as a patient-specific clinical exposure recommendation.

## 2. Course conventions (required)

| Quantity | Convention |
|---|---|
| kVp | nearest whole number |
| mAs | nearest tenth |
| radiation intensity / numerical exposure | nearest hundredth |
| Intermediate values | preserve full precision; round final result only |
| kVp compensation | 15% rule, never a generalized kVp multiplier or squared-kVp model |
| kVp range in generated combined problems | maximum two 15% steps between lowest and highest values |
| Distances | same units within a calculation; specify inches or cm |
| Exposure time | seconds; convert ms first |

For auto-grading, compare numerical answers at the required displayed precision (or equivalent tolerance); accept trailing zeros and equivalent unit notation. Do not use string equality. If a problem asks for a range, specify how to enter it. Use the same rounding convention for worked solutions, grading and displayed answers. For variables with no confirmed class rounding rule (time, mA, geometric values), state a reasonable precision in the question and apply it consistently.

### Required grid conversion factors (GCF)

These are the student's class-specific values, NOT the variable textbook grid table. Do not substitute a different table.

| Grid | GCF |
|---|---:|
| No grid | 1 |
| 5:1 | 2 |
| 6:1 | 3 |
| 8:1 | 4 |
| 12:1 | 5 |
| 16:1 | 6 |

Implementation mapping (grid ratios are labels, not arithmetic fractions):

```ts
const GRID_CONVERSION_FACTORS = {
  'none': 1, '5:1': 2, '6:1': 3,
  '8:1': 4, '12:1': 5, '16:1': 6,
} as const;
```

Do not confuse physical grid ratio (e.g. 8:1) with its conversion factor (4), or use grid frequency as a conversion factor.

# PRE I — Core calculation lessons

## 3. mAs and reciprocity

**Use:** Calculate mAs, tube current, exposure time, or maintain mAs when changing mA/time.

$$mAs=mA\times s$$
$$mA=\frac{mAs}{s}$$
$$s=\frac{mAs}{mA}$$
$$s=\frac{ms}{1000}$$
$$ms=s\times1000$$

Reciprocity:

$$mA_1s_1=mA_2s_2$$
$$mA_2=\frac{mA_1s_1}{s_2}$$
$$s_2=\frac{mA_1s_1}{mA_2}$$

Symbols: mA = milliamperage; s = exposure time in seconds; ms = milliseconds; mAs = milliampere-seconds. Subscript 1 = original, 2 = new.

Example: 200 mA at 0.10 s = 20.0 mAs. At 400 mA, 20.0 mAs requires 0.05 s.

Generate missing mAs, missing mA, missing time, millisecond conversions and reciprocity questions. Use plausible selectable values and positive inputs.

## 4. Direct mAs–intensity relationship

**Use:** Find how intensity changes when mAs changes but kVp, distance, filtration, attenuation and other factors are held constant.

$$\frac{I_1}{I_2}=\frac{mAs_1}{mAs_2}$$
$$I_2=I_1\left(\frac{mAs_2}{mAs_1}\right)$$
$$mAs_2=mAs_1\left(\frac{I_2}{I_1}\right)$$

Example: 80.00 mR at 20 mAs; new mAs = 30. Result = 120.00 mR.

## 5. Inverse square law

**Use:** Find radiation intensity at a new distance with the technique unchanged (free-air/point-source approximation).

$$\frac{I_1}{I_2}=\frac{D_2^2}{D_1^2}$$
$$I_2=I_1\left(\frac{D_1}{D_2}\right)^2$$
$$I_1=I_2\left(\frac{D_2}{D_1}\right)^2$$
$$D_2=D_1\sqrt{\frac{I_1}{I_2}}$$

I = intensity (use the same unit throughout); D = source-to-measurement distance.

Example: 100.00 mR at 40 inches; new distance 60 inches.

$$I_2=100\left(\frac{40}{60}\right)^2=44.44\;\text{mR}$$

Visual: beam spreading with distance. At D, 2D, 3D, intensity is 100%, 25%, 11.11% respectively. Draw beam cross-sectional widths proportional to distance and areas proportional to distance squared.

## 6. mAs maintenance / exposure maintenance formula

**Use:** Change mAs to maintain the same receptor exposure when SID changes, holding other factors constant.

$$\frac{mAs_1}{mAs_2}=\frac{SID_1^2}{SID_2^2}$$
$$mAs_2=mAs_1\left(\frac{SID_2}{SID_1}\right)^2$$
$$SID_2=SID_1\sqrt{\frac{mAs_2}{mAs_1}}$$

SID = source-to-image receptor distance.

Example: 20 mAs at 40 inches; new SID 60 inches.

$$mAs_2=20\left(\frac{60}{40}\right)^2=45.0\;mAs$$

Teaching emphasis: the distance fraction is reversed relative to the inverse square law. Greater SID requires more mAs to maintain exposure, but decreases intensity if mAs stays unchanged.

## 7. The 15% rule (classroom approximation)

**Use:** Estimate the change in receptor exposure from a 15% kVp change, or compensate with mAs to maintain receptor exposure.

$$kVp_{\text{increase}}=kVp_1\times1.15$$
$$kVp_{\text{decrease}}=kVp_1\times0.85$$

At fixed mAs, one 15% kVp increase approximately doubles receptor exposure; one 15% decrease approximately halves it.

For exposure maintenance:

$$kVp\uparrow15\%\quad\Longrightarrow\quad mAs_2=\frac{mAs_1}{2}$$
$$kVp\downarrow15\%\quad\Longrightarrow\quad mAs_2=2mAs_1$$

Two upward steps: halve mAs twice. Two downward steps: double mAs twice.

Example: 80 kVp / 40 mAs -> 92 kVp / 20 mAs -> 106 kVp / 10 mAs (displayed kVp rounded; unrounded second step = 105.8).

### Important generation detail

- Standalone requests explicitly asking for a 15% decrease use multiplication by 0.85. This is not the exact mathematical inverse of multiplying by 1.15.
- For ranking and combined technique problems generate a shared kVp ladder with a lowest base and at most two successive upward steps, retaining internal step indices. Example: 80, 92, 106. To normalize a higher rung to a lower rung, double mAs once per rung crossed; to normalize a lower rung to a higher rung, halve mAs once per rung crossed. Do NOT recalculate the displayed rung using 0.85 in reverse, infer arbitrary kVp ratios, or require the student to reconcile the rounding discrepancy.
- Only apply the 15% exposure relationship to generated valid step changes. Do not apply an arbitrary continuous kVp exposure formula. Display each discrete doubling/halving as a solution step; do not teach a separate kVp multiplier formula.
- Never treat the 15% rule as exact measured detector exposure or as a direct brightness adjustment in digital radiography.

## 8. Grid conversion / maintenance

**Use:** Calculate mAs needed to maintain receptor exposure after changing the grid.

$$\frac{mAs_1}{mAs_2}=\frac{GCF_1}{GCF_2}$$
$$mAs_2=mAs_1\left(\frac{GCF_2}{GCF_1}\right)$$

Example: 24 mAs with a 6:1 grid -> 12:1 grid.

$$mAs_2=24\left(\frac{5}{3}\right)=40.0\;mAs$$

For no-grid normalization:

$$mAs_{\text{no grid equivalent}}=\frac{mAs}{GCF}$$

Do not use the literal grid ratio in the equation. Greater GCF requires greater mAs for maintenance; at unchanged technique it generally reduces receptor exposure. Increasing mAs to compensate increases patient exposure, other factors unchanged.

## 9. Combined technique adjustments

**Use:** Maintain receptor exposure when two or more of mA/time, kVp, SID and grid change.

Classroom solution order (other mathematically equivalent orders are valid):

1. Convert original mA and time to mAs if necessary.
2. Normalize kVp with discrete applications of the 15% rule; halve/double mAs per step.
3. Apply mAs maintenance for SID: multiply by (new SID / old SID)^2.
4. Apply grid conversion: multiply by new GCF / old GCF.
5. If requested, find new mA or exposure time. Round only the requested final result.

Example: original 80 kVp, 20 mAs, 40-inch SID, 6:1 grid. New 92 kVp, 60-inch SID, 12:1 grid. Find new mAs.

$$20\div2=10$$
$$10\left(\frac{60}{40}\right)^2=22.5$$
$$22.5\left(\frac{5}{3}\right)=37.5\;mAs$$

Answer = 37.5 mAs.

Example with two steps: original 80 kVp, 40 mAs, 40-inch SID, no grid -> 106 kVp, 50-inch SID, 8:1 grid.

$$40\div2\div2=10$$
$$10\left(\frac{50}{40}\right)^2=15.625$$
$$15.625\left(\frac{4}{1}\right)=62.5\;mAs$$

## 10. Relative receptor exposure ranking (formerly “big grid problems”)

Preferred title: **Relative Receptor Exposure Ranking** or **Technique Comparison**. These are multi-factor ranking problems, not simply grid conversion problems.

Provide four or five labeled techniques, A–D or A–E, each with kVp, mA, time (or mAs), SID and grid. Ask for least-to-greatest, greatest-to-least, highest, or lowest receptor exposure. Full ranking should be the primary practice format; single highest/lowest is also useful. Keep field size, patient/phantom, filtration, generator and detector constant unless the question explicitly switches to qualitative comparisons.

For each option:

1. Calculate mAs = mA × seconds.
2. Choose ONE common kVp from the generated ladder. Normalize each technique to that kVp by doubling/halving mAs per step as appropriate.
3. Choose ONE common SID (e.g. 40 or 50 inches); normalize using mAs maintenance.
4. Normalize to no grid by dividing by each technique's GCF.
5. Rank the unrounded normalized values. Display them as equivalent mAs at the common technique, not as measured mR or patient dose. Explain that the ranking uses classroom approximations.

Worked example (reference: 80 kVp, 40-inch SID, no grid):

| Option | kVp | mA | s | SID (in) | Grid | Starting mAs | After kVp normalization | After SID normalization | Final no-grid equivalent mAs |
|---|---:|---:|---:|---:|---|---:|---:|---:|---:|
| A | 80 | 200 | 0.10 | 40 | 6:1 | 20 | 20 | 20 | 6.666666… |
| B | 92 | 100 | 0.10 | 40 | none | 10 | 20 | 20 | 20 |
| C | 106 | 200 | 0.10 | 50 | 8:1 | 20 | 80 | 51.2 | 12.8 |
| D | 80 | 400 | 0.10 | 80 | 12:1 | 40 | 40 | 10 | 2 |

**Least to greatest: D < A < C < B.** Highest = B; lowest = D.

For a separate conceptual question group, vary field size and ask which technique has greatest penetration, more scatter under stated conditions, etc. Do not assign an invented numeric collimation multiplier or claim these conceptual rankings can always be determined with the numerical technique model. Avoid underdetermined combinations.

# PRE I — Supplementary mathematical relationships

Keep these available as reference/optional practice, separate from the main technique-math problem bank unless confirmed as routinely tested.

## 11. Half-value layer and filtration

For a constant HVL (idealized monoenergetic/constant attenuation model):

$$n=\frac{x}{HVL}$$
$$I_2=I_1\left(\frac12\right)^n$$
$$\%\text{ remaining}=100\left(\frac12\right)^n$$
$$\%\text{ attenuated}=100-\%\text{ remaining}$$

x = material thickness; HVL = half-value layer in the same material and thickness units.

Example: 160 mR through three HVLs = 20.00 mR. Remaining = 12.5%; attenuated = 87.5%.

Visual: successive remaining-intensity bars at 100%, 50%, 25%, 12.5%, 6.25%, 3.125%.

Caution: a polychromatic diagnostic beam hardens with filtration, so successive physical HVLs are not necessarily identical. State the constant-HVL assumption in numerical questions.

$$\text{Total filtration}=\text{Inherent filtration}+\text{Added filtration}$$

Use compatible aluminum-equivalent units (mm Al equivalent). Example: 1.0 mm Al equivalent + 1.5 mm Al equivalent = 2.5 mm Al equivalent.

## 12. Pathological technique adjustment (corrected from earlier chat)

Carlton, Adler & Balac, 6th ed., Chapter 17, printed pp. 219 and 221 explicitly state that additive conditions may require increasing kVp by 5–15%, while destructive conditions may require decreasing mAs by 25–50%. Earlier student notes/chat reversed these directions; do not encode that reversal as a correct answer. If classroom material appears to conflict, flag it for instructor verification.

Additive (increased attenuation):

$$kVp_2=kVp_1\times(1+p),\qquad 0.05\le p\le0.15$$

Destructive (decreased attenuation):

$$mAs_2=mAs_1\times(1-p),\qquad 0.25\le p\le0.50$$

Examples: 80 kVp increased by 10% = 88 kVp; 40 mAs reduced by 25% = 30.0 mAs.

These are textbook generalizations, not universal clinical adjustments. Actual technique depends on pathology extent, patient, technique charts, AEC, and clinical protocols. For generated calculations specify the percentage rather than asking the student to guess it from a condition name.

## 13. Grid construction and performance

Physical grid ratio:

$$GR=\frac{h}{d}$$

h = lead strip height; d = interspace width. Use the same units. Example: 2 mm / 0.25 mm = 8:1. Visual: parallel lead strips, with height arrow along a strip and interspace arrow between strips.

Grid frequency:

$$f_g=\frac{N}{L}$$

N = number of lead strips; L = length across the strips in cm or inches. Example: 80 strips across 2 cm = 40 lines/cm.

Grid conversion factor (Bucky factor):

$$GCF=\frac{mAs_{\text{with grid}}}{mAs_{\text{without grid}}}$$

Measured at matched receptor exposure and otherwise identical conditions.

Grid selectivity:

$$\Sigma=\frac{\%\text{ primary radiation transmitted}}{\%\text{ scatter radiation transmitted}}$$

Contrast improvement factor:

$$K=\frac{\text{Contrast with grid}}{\text{Contrast without grid}}$$

Examples: 60% primary / 15% scatter = selectivity 4; contrast 0.4 with grid / 0.2 without = K of 2.

## 14. Photon interactions and production

These are physics reference formulas; keep primarily in a separate physics section or optional Math Lab topic.

Maximum photon energy:

$$E_{\max}(\mathrm{keV})=\text{numerical kVp}$$

Characteristic photon energy (binding energy difference):

$$E_\gamma=E_{\text{inner shell}}-E_{\text{outer shell}}$$

Photoelectric electron kinetic energy:

$$KE=E_\gamma-E_b$$

Compton recoil electron kinetic energy (energy bookkeeping with binding energy included):

$$KE=E_\gamma-E_{\text{scatter}}-E_b$$

For the usual free-electron approximation, binding energy is neglected. Do not subtract it again if the problem already defines the energy transferred to the electron net of binding.

Photoelectric absorption approximate relationship (conceptual):

$$P_{PE}\propto\frac{Z^3}{E^3}$$

Z = atomic number; E = photon energy; approximation away from absorption edges. Do not calculate an absolute probability from this proportionality without additional information.

Examples: 90 kVp -> maximum photon energy 90 keV; inner binding 69.5 keV minus outer binding 12.1 keV -> characteristic photon 57.4 keV; incident 80 keV minus binding 20 keV -> photoelectron 60 keV.

# PRE II — Preview only (do not mark as already covered)

Based on Spring 2026 RAD 102 syllabus; the upcoming semester's precise coverage and rounding conventions are not confirmed. Support these as a separate preview/future module. Do not introduce these in PRE I quizzes by default.

## 15. Radiographic distances

$$SID=SOD+OID$$
$$SOD=SID-OID$$
$$OID=SID-SOD$$

SID = source-to-image receptor distance; SOD = source-to-object distance; OID = object-to-image receptor distance. Use consistent units, SID > OID >= 0. Diagram source -> object -> receptor on one axis; draw the SID as the full distance and SOD/OID as its two parts.

## 16. Magnification / size distortion

$$MF=\frac{SID}{SOD}=\frac{IS}{OS}$$
$$IS=OS\times MF$$
$$OS=\frac{IS}{MF}$$
$$\%M=(MF-1)\times100$$

MF = magnification factor; IS = image size; OS = object size. Percent magnification here means percentage increase relative to original object size, not total image size as a percentage of object size.

Example: SID = 100 cm, OID = 20 cm -> SOD = 80 cm -> MF = 1.25. For an 8 cm object, IS = 10 cm, magnification increase = 25%.

## 17. Penumbra / geometric unsharpness

$$U_g=\frac{FSS\times OID}{SOD}$$

FSS = effective focal spot size; Ug = geometric unsharpness at image receptor. OID/SOD must use the same units. Ug has the same units as FSS. Smaller focal spot and OID, or larger SOD (all else equal), reduce geometric blur.

Example: FSS = 1.2 mm, OID = 20 cm, SOD = 80 cm -> Ug = 0.30 mm.

## 18. Spatial resolution

$$lp/mm=\frac{N_{lp}}{L_{mm}}$$

One line pair = one line and one adjacent space. Example: 20 line pairs across 5 mm -> 4 lp/mm.

Digital sampling limit (Nyquist frequency, optional extension):

$$f_N=\frac{1}{2p}$$

p = pixel pitch in mm. Example: pixel pitch 0.2 mm -> 2.5 lp/mm. This is a theoretical sampling limit, not a guarantee of actual system resolution.

# Validation checklist and regression tests

Use the following cases to verify math, grading and solution rendering. Numeric examples are synthetic, not actual exam questions.

| Test | Inputs | Expected |
|---|---|---|
| mAs | 200 mA, 100 ms | 20.0 mAs |
| Reciprocity | 200 mA × 0.10 s; change to 400 mA | 0.05 s |
| Direct mAs | 80 mR; 20 -> 30 mAs | 120.00 mR |
| Inverse square | 100 mR; 40 -> 60 in | 44.44 mR |
| Inverse distance | 100 -> 25 mR; initial 40 in | 80 in |
| mAs maintenance | 20 mAs; 40 -> 60 in | 45.0 mAs |
| 15% increase | 80 kVp, 40 mAs | 92 kVp; 20.0 mAs for maintenance |
| 15% decrease | 100 kVp, 20 mAs | 85 kVp; 40.0 mAs for maintenance |
| Two upward steps | 80 kVp, 40 mAs | 106 kVp displayed; 10.0 mAs |
| Reverse ladder | 106 -> 80 kVp, 10 mAs | 40.0 mAs |
| Grid increase | 24 mAs; 6:1 -> 12:1 | 40.0 mAs |
| Grid decrease | 40 mAs; 8:1 -> no grid | 10.0 mAs |
| Combined technique | Section 9 first worked example | 37.5 mAs |
| Combined two steps | Section 9 second worked example | 62.5 mAs |
| Exposure ranking | Section 10 four options | D, A, C, B |
| HVL | 160 mR, 3 HVL | 20.00 mR |
| Additive condition | 80 kVp, +10% | 88 kVp |
| Destructive condition | 40 mAs, -25% | 30.0 mAs |
| Magnification | SID 100 cm, OID 20 cm, OS 8 cm | MF 1.25; IS 10 cm |
| Penumbra | FSS 1.2 mm, OID 20 cm, SOD 80 cm | 0.30 mm |

Additional invariants:

- Original and new identical techniques must return the original mAs or intensity.
- Doubling distance at constant technique quarters intensity; doubling SID for maintenance quadruples mAs.
- At fixed kVp and distance, converting 8:1 to no grid divides mAs by 4, and the reverse multiplies by 4.
- Normalizing all ranking options to a different common SID, common kVp rung, or common grid must not change the ordering (before rounding).
- Reject invalid grid labels, zero/negative distances, zero/negative mA/time, invalid kVp step indices and non-finite values. Avoid ties introduced by display rounding; if necessary regenerate or permit ties explicitly.
- Verify equations and inputs render on small screens without clipping or horizontal scrolling. Never use a decorative formula image where an accessible equation can be rendered.

# Scope and source notes

- Primary PRE I curriculum: RAD 101 syllabus, Fall 2026 schedule and objectives; Carlton, Adler & Balac, *Principles of Radiographic Imaging*, 6th ed., chapters 8, 11, 12, 13, 15, 17, 18. Chapter 18 printed pp. 232–233 supports grid conversion and performance. Chapter 17 printed pp. 219, 221 supports the corrected pathology directions.
- Class-specific GCF table, 15% rule-only normalization, and rounding conventions come from the student's stated class method. These override generic textbook grid factor tables for the educational question generator.
- PRE II preview: previous Spring 2026 RAD 102 syllabus, spatial resolution and distortion objectives; Carlton chapters 28 and 29. Not a claim about the final Spring 2027 syllabus.
- The formula sheet does not cover generator circuit equations, transformer/rectification calculations, or other unconfirmed physics modules. Radiation-protection dose limits are a conceptual/reference topic, not invented numerical problem types. The supplementary formulas and example values are provided as learning aids, not verified exam requirements.
- If new instructor material is supplied, update the course scope and validated conventions explicitly. Do not silently override or expand them.

# Codex delivery instructions

Use this specification as the Math Lab reference. Implement or revise the core PRE I lessons first; preserve current features unless they conflict with the stated math requirements. Keep supplementary and PRE II preview topics clearly separated. Run relevant existing tests plus regression cases above. Report changed files, tested cases, any assumptions and any remaining gaps. Do not merely paste this Markdown into the student-facing interface; build the lessons and calculations using the site's existing architecture.
