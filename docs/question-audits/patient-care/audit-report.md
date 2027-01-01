# Patient Care question and flashcard audit

**Audit snapshot:** `0e5eb47623d47ce7e3bad9e06e92d43943714a29` (main, RadTech2028/Merrills).  
**Date:** 2027-01-01.  
**Status:** Proposed editorial changes only; not approved clinical policy or a production import.

## Scope and coverage

The bank registry, course definitions, all five registered course JSON files, PRE practice overrides, standalone flashcard file, card overrides, question-authoring instructions, catalog, study-text transformations, card generator and review behavior were inspected at the snapshot.

| Scope | Original questions | Original generated cards |
| --- | ---: | ---: |
| RAD 107 | 230 | 219 |
| RAD 103 explicitly related to RAD 107 (History taking) | 8 | 8 |
| RAD 108 | 0 | 0 |
| **Total** | **238** | **227** |

RAD 108 exists as a planned course in `data/classes.json`, but no registered bank exists. No independent cards are in `data/flashcards.json`; no card overrides existed. No patient-care IDs appeared in the 543 PRE practice override entries. Other courses were screened for Patient Care subject, primary course and related course codes. Content belonging solely to another course (e.g., positioning-specific contrast procedures) is not silently reclassified as Patient Care; interdisciplinary overlaps can be handled by their owning audit.

### Question decisions

| Classification | Count |
| --- | ---: |
| KEEP | 94 |
| REWORD | 58 |
| REVISE_CHOICES | 79 |
| CORRECT | 2 |
| MERGE | 4 |
| NEEDS_SOURCE_VERIFICATION | 1 |
| REPLACE | 0 |
| REMOVE | 0 |
| **Total** | **238** |

Four of the KEEP items have flashcard-only proposals. These are marked FLASHCARD_ONLY in revisions without changing the question itself. The two CORRECT items expand a clinically relevant answer or reconcile conflicting source detail; neither original key was wholly false. All MERGE classifications are recommendations, not deletions.

### Card decisions

| Classification (existing linked cards) | Count |
| --- | ---: |
| KEEP | 158 |
| REWORD | 63 |
| CORRECT | 1 |
| MERGE | 4 |
| NEEDS_SOURCE_VERIFICATION | 1 |
| **Total** | **227** |

Six formerly excluded prompts become eligible under the existing generator after question wording changes. There are 233 generated cards if all question replacements are adopted, before manual merge/hold decisions and overrides. These six newly eligible cards are represented explicitly in coverage; they do not have an assumed existing card schedule. The 11 original exclusions are also accounted for in coverage. A total of 83 card overrides are recommended, including preservation of effective original wording when a revised question would otherwise alter the existing card's front or back.

## Editorial approach

Every original question and answer set received an item-level editorial decision and rationale. Review focused on natural exam language, eliminating unnecessary attribution and circular clues, homogeneous distractor categories, single defensible answers, clinical scope, and independent recall. The original answer slot was retained in proposed arrays to avoid introducing answer-position changes (the practice UI shuffles). All items remain multiple-choice. Simple numerical and named-method questions were retained when appropriate.

Examples:

- **rad-107-ch17-018:** replaced the explicit “directly” giveaway with a realistic skin-contact scenario. Distinguishes direct contact from indirect contact, droplets and vectors.
- **rad-107-ch15-017:** asks for the artery used in manual upper-arm blood pressure measurement rather than supplying both its location and clinical use.
- **rad-107-ch20-028:** replaces normal sinus rhythm and other weak distractors with pulseless ventricular tachycardia, asystole and pulseless electrical activity.
- **rad-107-ch17-026:** broadens the occupational bloodborne-virus answer to HBV, HCV and HIV. The original HBV/HIV pair was valid; the new question more completely tests major occupational risks.
- **rad-107-ch20-030:** specifies the current infant obstruction sequence in keeping with AHA/AAP 2025 guidance; the original general answer was correct, but the textbook narrative adds conflicting numbers. See verification notes.

## Source use and limits

Primary course source: provided PDF *Introduction to Radiologic and Imaging Sciences and Patient Care*, 8th edition (2023). The provided test-bank PDF was inspected as supplementary context. Its REF page numbers do not reliably match the supplied textbook's printed pagination (e.g., Chapter 10 begins at printed p. 129 in the textbook, while the test bank references p. 110 for a Chapter 10 item). Do not copy those values into metadata as verified citations.

| Textbook chapter | Printed pages | Bank questions |
| --- | --- | ---: |
| 10 Human Diversity | 129–139 | 21 |
| 11 Patient Interactions | 141–155 | 21 |
| 12 History Taking | 156–160 | 29 (21 + 8 cross-listed) |
| 13 Biomechanics and Ergonomics | 161–182 | 22 |
| 14 Immobilization Techniques | 183–195 | 21 |
| 15 Vital Signs, Oxygen, Chest Tubes, and Lines | 196–218 | 35 |
| 17 Infection Control | 226–241 | 29 |
| 18 Aseptic Techniques | 242–260 | 29 |
| 20 Medical Emergencies | 274–287 | 31 |

Chapter/section locators are recorded for every item, with narrower references where specifically inspected. **A locator is not a reconstructed exact page citation or proof that every detail was verified line by line.** The audit includes editorial review of all items, direct source checks of selected ambiguities and numerical details, chapter-context review and targeted current authoritative clinical guidance. The JSON differentiates these verification levels. No claims of exact test-bank question numbers or page-level verification are made where they were not established.

The provided course textbook and test bank do not establish actual facility policies or every instructor-specific lab expectation. The course materials currently accessible did not include independent lecture decks, the RAD 108 syllabus/lecture slides, clinical-site policies, equipment manuals or current instructor skills checklists. The repository's course map and the user's documented conventions informed scope, but are not a substitute for those resources. No new RAD 108 questions were invented. Pharmacology and medication administration, advanced contrast and legal/ethical topics may be taught in RAD 108 (textbook Chapters 16, 19, 21–26), but cannot be audited as existing RAD 108 questions absent a bank.

Current clinical guidance used in selected checks is cited by URL in the JSON and verification document. Do not treat textbook procedures as universal clinical protocols. Clinical trainees must work within the institution's scope, training and current emergency procedures.

## Technical integration

- `data/banks.json` controls which questions load. `catalog.js` enforces unique base IDs and positive integer revisions; revision 1 uses the original ID and subsequent revisions generate a runtime `~rev:N` key. The audit deliberately retains original revision fields and does not create IDs.
- `QUESTION-FORMAT.md` requires exact choice text for answers, rather than letters or numeric option references. Proposed records retain original subject/course/relatedCourses, unit/topic, source, sourceUnit, chapter, difficulty and other metadata except the explicit proposed question fields.
- `app.js` generates linked recall cards from original bank items using `recallCard` in `study-text.js`, excludes pending-source-verification records, and optionally applies `data/card-overrides.json` to eligible generated cards. The generator was executed over both the original and proposed question arrays; it is not sufficient to assume one card per question. An override does not create a card that is excluded by the generator. Do not add an independent custom card with the same reserved ID.
- Review history uses separate practice and card-rating channels in `review.js`, under the same runtime ID. A revision bump can affect both channels; no automatic reset, merge or migration is included.
- Choice-only edits and equivalent wording normally preserve progress and revision. Corrected or materially expanded answers should be reviewed for revision handling. Merge/verification recommendations should be held until an integration owner approves decisions. Avoid blindly replaying changes against a later base SHA; compare full original records first.
- The four files are advisory documents only. No production bank, website, Firebase, synchronization, authentication, masteries or student records were modified.

## Deliverables

- `revisions.json`: 148 proposals; includes exact original and full proposed question record, source and reasoning, question type, old/new actual generated cards, suggested override, progress/scheduling/revision handling and explicit hold/merge action.
- `coverage.json`: all 238 original question IDs, item-level decisions, original/generated/proposed flashcard mapping, inventory and validation results.
- `needs-verification.md`: conflicts, source gaps, course-policy boundaries and follow-up items.
- `audit-report.md`: this overview.

## Validation

Both JSON files parsed successfully. An independent validation pass checked 238 unique IDs and complete coverage, 227 existing card mappings, exact original records for proposals, all original and proposed answers matching exactly one of four unique choices, unchanged stable IDs/revision values, preserved metadata, extant merge-target IDs and eligibility for recommended card overrides. No new IDs or revision increments were introduced. No integration or mutating student-record tests were performed because this is an advisory PR.
