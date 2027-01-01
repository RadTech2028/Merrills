# RadReview positioning question-bank audit

**Audit base:** `0e5eb47623d47ce7e3bad9e06e92d43943714a29` (main)  
**Status:** Complete inventory and structural/editorial screening; targeted manual source checks and proposed revisions; **not a completed independent item-by-item textbook verification.** This is a review-only artifact, not an import package.

## Executive summary

The pinned repository contains 2,064 original positioning questions, 1,886 bank-derived recall cards, 130 guide-derived criteria cards and 508 deterministic projection quiz templates. The inventory accounts for every one of those records or template instances, including the 178 question slots that intentionally or currently do not generate cards. There are 224 proposal records: 192 complete proposed question replacements, 13 review-only merge candidates and 19 card-only proposals.

**Evidence limit:** 77 targeted claims have directly inspected atlas locations. 1,206 extracted test-bank keys agree with original repository answers; agreement is corroboration, not an independent proof of anatomical or technical accuracy. 953 questions are prioritized for further source inspection (including some proposed edits). The other items without direct atlas checks still require independent source and distractor review before blanket acceptance. The classifications below are provisional for unresolved evidence. Do not consider unflagged items certified.

| Action | Bank questions | Bank-derived cards |
|---|---:|---:|
| KEEP | 997 | 876 |
| REWORD | 73 | 168 |
| REVISE_CHOICES | 103 | 0 |
| CORRECT | 6 | 3 |
| REPLACE | 10 | 0 |
| MERGE | 13 | 13 |
| FLASHCARD_ONLY | 0 | 0 |
| REMOVE | 0 | 28 |
| NEEDS_SOURCE_VERIFICATION | 862 | 798 |

All 130 guide cards and all 130 underlying quiz dataset entries are separately classified as needing source/implementation review. No guide, app code, quiz generator, course scope or production question bank was edited.

## Coverage, by repository chapter

The columns refer to original bank items and actual runtime recall output. Direct checks mean a particular supporting claim was inspected, not all choices. Pending counts are triage priorities, not the complete absence of independent evidence.

| Course/chapter | Questions | Recall cards | Direct claim checks | Priority source follow-up |
|---|---:|---:|---:|---:|
| RAD 105 / Ch 1 | 84 | 71 | 1 | 49 |
| RAD 105 / Ch 2 | 182 | 164 | 7 | 84 |
| RAD 105 / Ch 3 | 218 | 206 | 12 | 134 |
| RAD 105 / Ch 4 | 91 | 80 | 1 | 60 |
| RAD 105 / Ch 5 | 248 | 234 | 10 | 152 |
| RAD 105 / Ch 6 | 165 | 161 | 6 | 87 |
| RAD 105 / Ch 7 | 259 | 246 | 19 | 128 |
| RAD 105 / Ch 8 | 114 | 106 | 10 | 64 |
| RAD 106 / Ch 9 | 138 | 126 | 1 | 10 |
| RAD 106 / Ch 10 | 60 | 57 | 3 | 8 |
| RAD 106 / Ch 11 | 134 | 124 | 2 | 28 |
| RAD 106 / Ch 12 | 16 | 12 | 0 | 7 |
| RAD 106 / Ch 13 | 14 | 10 | 1 | 6 |
| RAD 106 / Ch 14 | 16 | 14 | 0 | 6 |
| RAD 106 / Ch 15 | 120 | 107 | 3 | 33 |
| RAD 106 / Ch 16 | 94 | 77 | 0 | 48 |
| RAD 106 / Ch 17 | 23 | 19 | 0 | 9 |
| RAD 106 / Ch 20 | 20 | 17 | 1 | 14 |
| RAD 106 / Ch 21 | 18 | 15 | 0 | 7 |
| RAD 106 / Ch 22 | 30 | 24 | 0 | 8 |
| RAD 106 / Ch 23 | 20 | 16 | 0 | 11 |

## Repository architecture and integration implications

- `data/banks.json` registers RAD 101, 103, 105, 106 and 107. RAD 105 and RAD 106 are the positioning banks. I included **all** their rows, even general anatomy, introductory concepts, contrast, mobile, OR, pediatric and geriatric questions. No standalone RAD 217 bank or additional positioning cross-list was found in the registered bank inventory. PRE practice variants, Intro and Patient Care are separate courses, with no RAD105/106 cross-list in this snapshot. `data/anatomy.json` is reference imagery/captions, not a bank.
- `data/courses/rad-105.json` and `rad-106.json` use array records with stable `id`, `type`, question, four choices, answer text and varying source/metadata fields. Some RAD105 records additionally carry `answerIndex`; it must agree exactly with the answer text. An absence of optional fields is preserved; original source, priority, classification, tags and revision are not normalized away.
- `QUESTION-FORMAT.md` requires stable IDs, explicit units, comparable choices, four choices for MC, and a manual revision decision for changed learning objectives or keys. `catalog.js` gives revision-qualified runtime IDs where revision > 1; `review.js` uses existing runtime identity in review and rating channels. A harmless reword or choice reordering must not unnecessarily reset mastery or scheduling; a corrected key, different skill or merger needs manual progress/scheduling review.
- `study-text.js` sanitizes certain student-facing source references. Its transformations are not a substitute for standalone prompts. Original source details remain internal. The audit previews proposed card wording using the existing recall function, rather than inventing a parallel flashcard schema.
- In `app.js` the card catalog is generated from questions and evaluation criteria. `data/flashcards.json` is empty and `data/card-overrides.json` has no entries. Actual generated bank-card counts: RAD105 1,268, RAD106 618; guide cards 130. Each coverage row distinguishes a real runtime card from a non-generated question slot. Existing pending-review statuses are preserved.
- `data/guides/projections.json`, `evaluation-criteria.json`, `quiz.json`, `criteria.js` and `drill.js` govern guide content and generated practice. Projection quizzes are templates attached to a view ID, not independent stable bank questions. Do not fabricate IDs for them.
- The proposed replacements remain full original-format records with the same ID and original revision. `proposed: null` is a recommendation to review a potential merger, not permission to delete. A card-only entry has identical original/proposed bank records and a separate recall recommendation. No revision increments or replacement IDs were generated.

## Source method

1. Inspected question schemas, source metadata, scope filtering, recall output, and projection quiz templates before editing.
2. Extracted the supplied 15th-edition atlas and Merrill's TB from the project PDFs. All page locators in this audit are **one-based PDF pages in the supplied files**, not automatically printed page numbers. Atlas chapter mappings and source evidence are associated with stable original IDs. The supplied *Radiographic Image Analysis* by Kathy McQuillen is an additional reference, not a substitute for Merrill's; this pass did not independently verify every item against it.
3. Mapped test-bank item keys where the source metadata identifies a question; compared normalized stem, choices and key, and retained the parsing confidence. Exact matching can still reflect a wrong imported key. See the source status counts below.
4. Used a chapter-constrained text retrieval pass to identify candidate atlas pages for every item. Similarity results are **locators only**, explicitly not citations. Inspected selected passages directly for specific claims.
5. Screened all records for invalid key/index, duplicate choices, answer cues, ambiguous numerical ranges, implied units, textbook labels, missing visuals, informal/choice-dependent wording and existing source-pending flags. Authored targeted changes chapter by chapter; flagged unresolved items instead of claiming they had been manually corrected.
6. Ran the actual question-to-recall transformation and checked standalone wording. Choice-context questions, negative/exclusion stems, incomplete enumerations and long multi-concept backs need either a rewritten card, a separate curated override or suppression. Card suppression is a recommendation only.

| Test-bank evidence | Count |
|---|---:|
| no test bank item in metadata | 716 |
| exact key match | 1,206 |
| not resolved by extractor | 83 |
| similar key text | 28 |
| different key text | 20 |
| page locator conflict | 11 |

## Technical and editorial findings

Examples below are targeted checks with user-provided atlas locations, not a guarantee that all remaining questions sharing a projection are accurate.

| Topic | Finding / editorial decision | Atlas PDF page(s) |
|---|---|---|
| Jugular notch | Use the anatomical term *jugular notch*, approximate T2–T3, distinguish from sternal angle T4–T5. All distractors should be thoracic. | 94 (Fig. 2.8) |
| Pulmonary apex | Ask about the anatomical relationship to the clavicles or the part excluded by incorrect IR position, not a lay definition. | 139–140 |
| Gaynor–Hart | Test the carpal canal method with method-name distractors without parenthetical projection giveaways. | 313–314 |
| Coyle | Supine trauma adaptation: palmar surface faces medially, rather than importing a 30° oblique hand position as a universal rule. Distinguish seated and supine. | 343–345 |
| AP proximal femur / AP hip | Distinguish the 10–15° internal rotation described for AP proximal femur from the 15–20° AP hip instructions; do not rotate a suspected fracture for a routine setup. | 577, 623 |
| AP knee | Specify the full 3–5° cephalad/caudad adjustment when ASIS-to-table measurement exceeds 24 cm or is less than 19 cm; intermediate perpendicular CR. | 542 |
| AP axial toes | Include direction: 15° posteriorly in the angled-CR method; distinguish the perpendicular-CR wedge adaptation. | 462–464 |
| Foot oblique | Test clinically meaningful coverage, toes through heel, rather than an arbitrary list of projections using a field extension. | 484–485 |
| AP hip | Landmark method uses 2½ inches distal to midpoint of ASIS–pubic symphysis line, perpendicular to it, for femoral neck; not femoral head or a universal patient-specific measurement. | 606–607, 623 |
| Lateral lumbar | Existing caudad answer agrees with atlas; extracted TB key conflicts (cephalad). Keep caudad in context of inadequate lumbar support and pelvic width. | 729, 731 |
| Temporal bone | Carotid canal transmits internal carotid artery; extracted TB key conflict references foramen lacerum. | 843 |

The audit avoids gratuitous chapter/edition references and overlong correct choices. In proposed choice sets use related anatomy, adjacent landmarks, comparable projections and alternate beam directions when possible. Explicitly distinguish patient position (e.g., lateral decubitus), part position and projection (e.g., AP versus lateral beam path); avoid treating a named method as synonymous with every variant. Numerical questions require units, direction when applicable, non-overlapping ranges, and a specified method or clinical context. Routine image quality boilerplate should not overwhelm specific anatomy/rotation/exposure criteria. The 13 merge candidates are unresolved semantic/scope decisions; retain all IDs until the integrator has reviewed them.

## Projection quizzes / evaluation criteria — generator-level issues only

The dataset has 130 quiz entries. `makeQuestions` builds three criterion templates per view, plus a CR template when present and error templates for listed errors. The 508 templates are inventoried in coverage (not assigned bank IDs). The following are separate recommendations; no application code or datasets were edited.

| Finding | Impact / recommended review |
|---|---|
| Generic stems depend on surrounding projection header | A detached or mixed quiz item may be ambiguous. Include the exact projection and relevant patient/part condition in each rendered question and standalone recall prompt. |
| Positive/negative pairs yield binary opposites | 121 of 130 entries contain two pairs, five contain three, four contain four. The select-all template exposes all positive statements against at most two negatives; negative single-select takes a bad counterpart and the expected-finding item tends to use the first correct pair. Avoid fixed counts, predictable opposites and answer-length cues; verify plausible but incorrect related alternatives. |
| CR array uses first string as key | CR *target anatomy* is not always the skin entrance point. In Coyle entries `elbow/coyle-90` and `elbow/coyle-80`, radial head/coronoid process describe what is demonstrated; atlas p. 344 centers to the midelbow joint with the appropriate 45° direction. Generate specific entrance, direction, angle and anatomy-as-separate questions. |
| `foot/ap` and `foot/ap-axial` | Templates share equivalent criterion text even though CR geometry can differ. Check atlas pp. 481–485; avoid assuming shared anatomy proves identical positioning. |
| `knee/lateral` | Verify flexion setup versus radiographic criterion, and the direction of each rotation/error sign against pp. 547–548 before any correction. |
| `chest/lateral` | Check hilum/perihilar visualization, posterior rib superimposition, and the exact significance of any tracheal criterion; verify the intended criterion against the actual projection description rather than copying PA landmarks. |
| Criteria cards combine source, routine and specific criteria | `criteriaAnswer` puts the source footer in the displayed back and may include routine checks. Keep source metadata accessible but apart from student recall. Use course-specific criteria for grading; routine collimation/marker and trabecular or soft tissue boilerplate should not dominate standalone practice. |
| Source status is not uniform | 129 guide records are source-checked drafts, one is method-description-only. Do not treat method-description text as complete evaluation criteria. Inspect image examples and each full source before replacing any guide items. |

## Curriculum classification — preserve, report only

RAD105: 1,303 class, 32 supplemental, 26 ARRT-only. RAD106: 703 without explicit studyScope; existing runtime fallback is class. Do not silently recategorize. Existing `docs/study-scope.md` documents a December 13, 2026 curriculum reference and imported RAD105 flags, but is not independent confirmation of current registry scope.

- Chest obliques remain supplemental; AP axial apices and dorsal/ventral decubitus were identified as covered in existing docs.
- Lawrence inferosuperior axial shoulder is additional while Lawrence transthoracic lateral remains classroom material.
- PA and PA axial clavicle classroom originals `pos1-06-19017beceaec`, `pos1-06-d680c8ce5d73` conflict with a summary listing AP and AP axial only. Retain both classroom tags pending confirmation; separately authored registry entries retain their existing flags.
- AP oblique scapula and the excluded Rafert–Long scaphoid/Clements–Nakayama wrist additions remain supplemental. Long and Rafert first CMC is a separate method.
- RAD106 trauma hip `RAD106-ch12-012` and `RAD106-ch12-014` and the whole RAD106 scope require the actual syllabus/projection list before classification changes. Do not infer exclusion solely from topic, ARRT relevance or another semester.

## Files and validation

- `revisions.json`: every proposed replacement has original and proposed complete records (or explicit null), original ID/path/index, rationale, source status and page locators, original/proposed recall cards where available, question type, concept change, progress/scheduling handling and revision recommendation. Proposed explanations are included where a particular technical rationale was authored. `automatic_integration_allowed: false` applies to every entry.
- `coverage.json`: exhaustive stable-ID inventory, original record hashes, exact base commit, chapter counts, original scope, triage, source evidence and runtime card/template coverage. `atlas_candidate_pdf_pages` are retrieval candidates, never verified evidence.
- `needs-verification.md`: evidence gaps, prioritized IDs, and follow-up requirements.

Validation passed: 2,064 unique bank IDs; every original question covered once; all original types and exact choice/answer references valid; preserved original source/ID/revision/scope for each proposed replacement; proposed answer references and answerIndex validated, exactly four distinct choices; all merge targets refer to original IDs; original runtime cards match actual generator; 130 guide joins and 508 template instances accounted for. Existing repository tests `node tests/cards.mjs`, `node tests/scope.mjs`, `node tests/criteria.mjs` passed on the pinned source snapshot. These tests validate structure and behavior, not medical content.

**Integration gate:** An integrator must check that the production base has not changed, independently review source evidence and distractors, approve each proposal, explicitly decide revision/progress and card supersession, handle mergers without losing access or scheduling, and run the full production test suite. Neither this audit nor its PR authorizes bulk import or an automatic merge. A substantive second pass through all items lacking independent atlas checks is necessary to fulfill the original complete source-verification goal.
