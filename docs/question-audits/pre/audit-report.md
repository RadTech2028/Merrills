# RadReview: Principles of Radiographic Exposure editorial audit

**Audited repository:** RadTech2028/Merrills
**Base branch:** main
**Base commit:** `0e5eb47623d47ce7e3bad9e06e92d43943714a29`
**Status:** Editorial proposals only. No production question, card, revision, identifier, website code, Math Lab, or student state has been modified. Source-dependent proposals have explicit holds. This is not a ready-to-import replacement bank.

## 1. Inventory and coverage

All 578 RAD 101 base records, 543 corresponding selectable practice alternatives and 558 actual generated recall cards were reviewed. The primary bank includes original recall-style notes and supplemental items, not 578 independent multiple-choice questions. The alternative entries are overlays on the same original IDs, not extra questions.

| Active bank at pinned SHA | Original questions | PRE audit scope |
|---|---:|---:|
| RAD 101 PRE I | 578 | 578 |
| RAD 103 Introduction to Radiography | 180 | 15 |
| RAD 105 Positioning I | 1,361 | 59 |
| RAD 106 Positioning II | 703 | 26 |
| RAD 107 Patient Care I | 230 | 3 |
| **Total** | **3,052** | **681** |

The 103 cross-course items have direct exposure, radiation-protection, geometry, motion-unsharpness or technique relationships. Native-course source authority is preserved; coordinate overlap with the other course audit before integration. Purely projection-specific positioning numbers, structures, procedural steps and patient care tasks remain with their owner audits. The exact exclusions are in `coverage.json`, rather than a claim that all positioning content belongs to PRE.

There is no active RAD 102 PRE II bank in the audited manifest, nor an active RAD 104 Radiation Protection bank; course labels alone are not banks. The supplied Spring 2026 RAD 102 syllabus is a useful prior-year planning source. The future Spring 2027 syllabus or bank is not assumed to exist at this SHA. No new questions were invented to fill that gap.

| RAD 101 unit | Original records |
|---|---:|
| Basic radiation protection | 115 |
| X-ray tube | 103 |
| Photon interactions | 75 |
| Patient as beam emitter | 69 |
| X-ray production | 66 |
| Prime factors | 62 |
| Beam restriction | 41 |
| The grid | 27 |
| Filtration | 16 |
| Math and technique | 4 |

There are 645 selectable items and 650 actual generated recall cards among all 681 in-scope originals. Standalone `data/flashcards.json` and `data/card-overrides.json` are empty at the pinned commit. Projection guide quizzes, criteria and guide-derived cards are separate positioning resources; the Math Lab is a separate calculation engine.

## 2. Architecture and integration constraints

- `data/banks.json` is the bank manifest. Native questions are in `data/courses/rad-*.json`; source fields, original Anki note IDs where present, units, topics, scope and stable IDs are retained.
- `data/pre-practice.json` contains ID-keyed alternatives with `question`, `type`, `choices`, and `answer`. The app overlays these on the RAD 101 recall-backed records for selectable practice. Editing the quiz alternative must not accidentally rewrite an independent recall card.
- `study-text.js` generates recall from the base records and excludes unsuitable prompts (e.g., dependent-on-choices, negative, and some calculation prompts). Coverage counts were obtained using the actual recall generator, not assumed from the number of source records.
- `QUESTION-FORMAT.md`, the PRE I flashcard and study-scope documentation, `catalog.js`, `app.js`, `review.js`, and `learning.js` were inspected. The catalog's revision identity is the original ID at revision 1, and the ID plus a revision suffix for later revisions. Existing review history and mastery depend on that identity. The audit does not set revisions or invent replacement IDs.
- Each change record includes the exact original base record and effective question/answer/choices, the original alternate if present, the complete proposed effective question including explanation, the proposed overlay in its supported field shape, proposed base record and actual/proposed flashcard, source status, concept flag, question-progress and flashcard-scheduling recommendations, and revision handling.
- A proposed effective explanation is not an extra key to insert into the PRE overlay. It is supplied to the integration developer; the base explanation should remain suitable for recall, while the selectable experience may need a separately designed explanation mechanism. No app changes are proposed here.

## 3. Editorial dispositions

Each original record has one top-level disposition. A source hold takes precedence over an otherwise proposed editorial action; the separate editorial classification retains the underlying action. A record may have a KEEP question and a revised flashcard, so the number of proposal entries differs from the count of non-KEEP question dispositions.

| Classification | All in-scope | RAD 101 |
|---|---:|---:|
| KEEP | 81 | 56 |
| REWORD | 386 | 355 |
| REVISE_CHOICES | 2 | 2 |
| CORRECT | 4 | 2 |
| REPLACE | 4 | 4 |
| MERGE | 106 | 97 |
| FLASHCARD_ONLY | 36 | 36 |
| REMOVE | 11 | 11 |
| NEEDS_SOURCE_VERIFICATION | 51 | 15 |
| **Total** | **681** | **578** |

There are 613 machine-readable proposal entries, including source holds and card-only edits. Unchanged records are still accounted for by the exact original ID, path and record hash in `coverage.json`. MERGE denotes retirement of a redundant assessment after manual review, **not deletion of stable IDs or automatic migration of historical student data**. It identifies a specific surviving item. Where two otherwise similar questions test distinct recall skills, the card remains independent.

### Flashcard findings

| Disposition of existing cards | All in-scope | RAD 101 |
|---|---:|---:|
| KEEP | 388 | 328 |
| REWORD | 143 | 143 |
| CORRECT | 2 | 1 |
| MERGE | 71 | 71 |
| REMOVE | 4 | 4 |
| NEEDS_SOURCE_VERIFICATION | 42 | 11 |
| **Total** | **650** | **558** |

Cards are evaluated independently from selectable practice. Keep an existing card and its schedule when the recall task is already useful. Proposed recall-only items and currently excluded cards are not automatically enabled; review their eligibility using the actual card generator. Numerical worked exercises should not be repackaged into cards that merely ask for a memorized result.

## 4. Subject-matter findings

**Example — OID and geometric detail.** Original `rad-101-pre1-anki-0515`: “What patient-related geometric factor strongly affects subject detail?” The underlying concept is the distance between the anatomical structure of interest and the receptor. Carlton, Adler & Balac, 6e, p. 216, Subject Detail, explicitly explains the relationship of anatomy-to-receptor distance to spatial resolution.

Proposed selectable question:

> Which distance should be minimized when positioning the anatomy of interest to improve spatial resolution?
>
> - Source-to-skin distance (SSD)
> - Object-to-image receptor distance (OID)
> - Source-to-image receptor distance (SID)
> - Source-to-object distance (SOD)

**Answer:** OID. Rationale: decreasing OID reduces geometric unsharpness and magnification when other geometry remains unchanged. The original educational objective is unchanged; existing question progress should be preserved unless the developer determines difficulty materially changed.

Other findings:

- Distinguish geometric unsharpness from patient motion, scatter-related loss of subject contrast, and digital display processing. Keep the geometry conditions explicit when discussing SID, OID, focal spot size, and magnification.
- Distinguish photon quantity and receptor exposure from photon energy and penetrability. Avoid equating mAs with displayed digital image brightness or kVp with a universal change in displayed contrast; use the relevant distinction between subject contrast and processed image contrast (Carlton pp. 160, 162, 167, 237, 317–318).
- The 15% rule is an approximation for maintaining receptor exposure, not a general photon-count multiplier. Treatments of patient dose must specify what is held constant. Higher kVp combined with an appropriate lower mAs can reduce patient dose; raising kVp alone is a different condition.
- Compton scatter becoming a greater **fraction of interactions** at higher energies does not imply that absolute per-photon Compton probability necessarily increases. Carlton pp. 170–179 and Bushong pp. 157, 163–164 support the distinction. Preserve exact meaningful binding energies, pair-production/annihilation energies, photodisintegration thresholds with appropriate qualifications, and tube specifications.
- Grids reject scatter but also affect primary transmission, exposure requirement and alignment. Use precise wording for off-level, off-center, off-focus and inverted focused-grid errors (Carlton pp. 233–235), and a clearly defined grid ratio.
- Historical numbers are retained when assigned. The Fall 2026 syllabus explicitly includes the 2008 U.S. dose estimate as displayed in Bushong 12e p. 536 Fig. 39.5. A year is necessary when asking for a historical population estimate; the author, figure number and page do not need to appear in student stems.
- Textbook numerical conventions are not automatically contemporary regulatory requirements. Where the source is a historical NCRP Report 116 recommendation (Carlton p. 141 Table 10-1), the question identifies that context rather than presenting every figure as a current universal limit. Likewise distinguish public infrequent exposure from continuous exposure, and pregnancy total limit from monthly recommendation.
- The textbook’s pathology directions are explicit: for extensive additive conditions Carlton p. 219 describes increasing kVp 5–15%; for extensive destructive conditions p. 221 describes decreasing mAs 25–50%. Prior classroom recollection indicates the opposite direction. The textbook-grounded proposals are **held pending the actual instructor handout or clarification**, not silently made into an asserted class rule. Degree of pathology and established technique protocols matter.
- Retain historical and numerical material when meaningful; do not replace a good recall item with a forced choice based only on memorizing incidental table or figure labels.

## 5. Mathematics and classroom conventions

Existing calculation exercises are not deleted; the following 11 are separately recommended as Math Lab candidates, with their original prompts and exact keys in `revisions.json`. Two estimate a photon energy range, one calculates characteristic photon energy, one tests a QC percentage, three concern grid/technique conversions, and four concern prime-factor calculations. Some are already represented by equivalent Math Lab skills. No Math Lab change is required or authorized.

| Original ID | Skill |
|---|---|
| `rad-101-pre1-anki-0268` | Estimate mean energy from 100 kVp |
| `rad-101-pre1-anki-0269` | Estimate mean energy from 70 kVp |
| `rad-101-pre1-anki-0317` | Binding-energy subtraction |
| `rad-101-pre1-anki-0571` | Calculate 2% of SID |
| `rad-101-pre1-add-0033` | Grid conversion, 8:1 to 12:1 |
| `rad-101-pre1-add-0034` | Grid conversion, no grid to 6:1 |
| `rad-101-pre1-add-0014` | Compute grid ratio |
| `rad-101-pre1-add-0038` | 15% rule technique compensation |
| `rad-101-pre1-add-0035` | mA × time |
| `rad-101-pre1-add-0036` | Exposure maintenance, direct square law |
| `rad-101-pre1-add-0037` | Intensity, inverse square law |

Preserve the student's documented classroom method: no grid = 1; 5:1 = 2; 6:1 = 3; 8:1 = 4; 12:1 = 5; 16:1 = 6. These are classroom factors, not a universal manufacturer table. Normalize kVp using sequential 15% rule steps rather than a continuous kVp multiplier; preserve the distinct inverse-square intensity and exposure-maintenance mAs relationships. Round at the end: kVp to whole units, mAs to tenths and intensity to hundredths. Valuable formula definitions and conceptual relationships remain recall/selectable items when appropriate.

## 6. Source verification and limitations

Materials available and inspected:

- `Principles CarltonAdler.pdf` — Carlton, Adler & Balac, *Principles of Radiographic Imaging*, 6th edition (primary for PRE I). Printed pages are referenced, not PDF index.
- `RT Bushong.pdf` — Bushong, *Radiologic Science for Technologists*, 12th edition (particularly basic radiation protection, historical population exposure, and interaction concepts).
- `PRE TB.pdf` — supplementary practice material. Not treated as an independent authority overriding the textbooks.
- `Fall 26 PRE Syllabus.docx` — RAD 101 Fall 2026 objectives.
- `RAD 102 PRE 2 Syllabus Spring 2026.docx` — previous-year PRE II objectives; not definitive for Spring 2027.

For clarity, the editorial review is comprehensive within the enumerated scope; the independent source verification has these distinct levels:

| Verification level | Original records |
|---|---:|
| Core concept directly compared to a supplied textbook passage | 445 |
| Direct passage checked, but classroom/policy context unresolved | 9 |
| Chapter-mapped editorial review; individual source check still needed | 124 |
| Cross-course general principle review; native-course source not independently checked | 103 |
| **Total** | **681** |

The source location and finding are recorded per item. Candidate page numbers for chapter-mapped records are search leads from the supplied PDF text; they are **not** asserted as verified citations. Direct checks establish the learning concept or numeric relationship, not a guarantee that every distractor or regulatory interpretation is exhaustively validated. A total of 51 records have specific source-dependent integration holds (15 RAD 101, 36 cross-course); other chapter-mapped/cross-course records still need an independent source check if the integration developer intends to make factual changes. Do not apply a revised key solely on candidate page matches.

See `needs-verification.md` for the exact item IDs, issue, source location and missing material. Priority materials are the instructor's dose limit and pathology adjustment sheets, current local monitoring and shielding policy, current Spring 2027 PRE II syllabus when available, and the native course sources for shared questions. The textbooks preserve course history, but they should not be treated as current legal advice.

## 7. Progress, scheduling and revision handling

- Same learning objective and equivalent key: normally preserve question progress and stable ID; integration developer decides whether a substantive assessment change warrants a new revision.
- Corrected key, replacement objective or materially changed assessment: reconsider mastery history or manually review. Never let an incorrect prior attempt silently become evidence of mastery.
- Duplicate consolidation, retirement, eligibility changes and source holds: manual review; keep existing IDs and schedules until a deliberate migration decision.
- Good independent recall cards: preserve wording and scheduling even if the multiple-choice alternative is rewritten. If the recall task or answer changes materially, manually reassess scheduling.
- Do not automatically merge with the other course audits. Resolve any overlapping recommendations against the original source and pinned SHA.

## 8. Validation performed

- Parsed and rebuilt both JSON files; preserved the original record, original overlay and original generated-card identity using SHA-256 hashes.
- Independently validated the complete all-bank inventory partition, all 578 RAD 101 IDs, all 543 overlay keys, every in-scope generated card hash, uniqueness of both coverage and proposal IDs, and exact matching of original/proposed selectable answer references to options.
- Validated source metadata retention, unchanged revisions, existing merge target IDs (no merge-to-merge chains), and cross-course answer-index references.
- All 15 existing Node test files passed against the pinned production repository: activity, bookmarks, cards, content, criteria, learning, math-dashboard, math-spec, math, projections, reviews, scope, sets, study, sync. These test the untouched application, not automatic application of the audit proposals.
- Integration developer must run content, card-generation and regression tests again after implementing approved changes; the proposal package itself does not modify the runtime data.

## 9. Deliverable contract

- `revisions.json` — complete proposal records with original and proposed content, actions, metadata, holds and integration recommendations.
- `audit-report.md` — this report.
- `needs-verification.md` — specifically unresolved source questions and missing materials.
- `coverage.json` — inventory, all in-scope original questions, overlay and flashcard coverage, and explicit out-of-scope native IDs.

These are audit artifacts only. Keep them in a separate branch and pull request for human review, not merged into main.
