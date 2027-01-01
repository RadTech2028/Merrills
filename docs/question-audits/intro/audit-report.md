# Introduction to Radiography question-bank audit

**Audit date:** 2027-01-01  
**Repository:** RadTech2028/Merrills  
**Audited commit:** 0e5eb47623d47ce7e3bad9e06e92d43943714a29 (main at audit start)  
**Status:** editorial recommendations only; not production integration.

## Scope and outcome

All 180 RAD 103 questions were examined individually, including source classification, tested concept, stem, choices, key, explanation and generated-card behavior. Additional directly applicable material was included:

| Bank / scope | Questions | Existing generated flashcards |
|---|---:|---:|
| RAD 103 (all units) | 180 | 171 |
| RAD 105 Fundamentals — entire Professional standards and ethics topic | 17 | 14 |
| RAD 107 History taking — entire unit; selected Human diversity ethics/rights/professional-conduct questions | 30 | 29 |
| **Total** | **227** | **214** |

All five active bank paths in data/banks.json were inventoried; no non-RAD-103 row is explicitly cross-listed with RAD 103. The additional topics are genuine overlaps, not changes to course classification. RAD 101 technical exposure, RAD 105/RAD 106 positioning procedures and evaluation criteria, and other RAD 107 patient-care units are outside the Intro editorial scope (separate subject audits). All 17 RAD 105 questions in the overlapping topic were reviewed, including a few technical items, to avoid silently skipping records. Other patient-care content was not recategorized as Intro. No additional RAD 103 bank files or standalone Intro cards were found. The catalog lists other courses, but corresponding bank files for RAD 104, 108, 111 or 222 are not published in this snapshot.

## Item-level dispositions

| Disposition | Questions |
|---|---:|
| KEEP | 56 |
| REWORD | 70 |
| REVISE_CHOICES | 78 |
| CORRECT | 3 |
| REPLACE | 0 |
| MERGE | 0 |
| FLASHCARD_ONLY | 15 |
| REMOVE | 0 |
| NEEDS_SOURCE_VERIFICATION | 5 |

The 15 FLASHCARD_ONLY classifications leave question wording and key unchanged. Of the 214 existing cards, 66 are unchanged, 147 have standalone wording proposals, and 1 is held for verification. Thirteen reviewed questions originally generated no card; eleven have optional proposed recall wording or newly eligible generator output (including one historical item on hold). These are not new published cards, and no IDs are assigned to them.

## Files and integration contract

- **revisions.json:** every in-scope item, including KEEP; complete original and proposed records with unchanged stable ID and source metadata, original path and zero-based array index, classification, reason, source-check locations/status, progress and revision recommendations, actual/currently generated and proposed recall wording.
- **coverage.json:** bank inventory, exhaustive in-scope question IDs, exhaustive original generated card IDs, original no-card IDs, counts and validation statements.
- **needs-verification.md:** specific held questions, conflicting policy/source dates, source gaps, and next actions.
- **audit-report.md:** this report.

Apply only approved replacements after exact equality checks against the recorded commit/file/ID. If main changed, verify original record equality and resolve conflicts with other subject audits before applying. All draft records retain original revision fields and no replacement IDs exist. No change to production questions, website code, data loading, sync, authentication, Firebase, scheduling, calculations, student records, or mastery data is included.

### Architecture reviewed

- QUESTION-FORMAT.md specifies stable IDs, exact answer text, question types, scope hierarchy, difficulty and source fields. A materially changed answer/concept warrants revision handling; unrelated replacement requires a distinct ID. This audit never increments a revision.
- data/banks.json declares five active question banks. data/courses/rad-103.json uses Intro, RAD 103, unit/topic, source/sourceUnit, optional chapter metadata, type, difficulty, scope and relatedCourses. RAD 105 imported positioning records additionally retain sourceDetail, sourceId, answerIndex, reviewStatus and study-scope fields. All are preserved; answerIndex is recomputed against proposed choices wherever it exists.
- catalog.js preserves the stable key at revision 1 and uses id~rev:N at higher revisions. All reviewed items are currently revision 1 (implicit or explicit). Do not assign a revision solely because wording or distractor order changed. Changed correct-choice text with identical semantic answer normally preserves progress; disputed rules and corrections require manual review.
- app.js creates questions from catalogued banks (PRE-specific practice overrides only), filters pending-source-verification and nonselectable rows, and generates cards from original bank rows via recallCard in study-text.js. It loads data/flashcards.json (empty) and data/card-overrides.json (empty); there are no standalone Intro records. studyText strips some author attributions at display time, but raw text should be improved rather than relying exclusively on the sanitizer.
- recallCard excludes choices-dependent phrasing, numbered answers, calculations and explicit flashcard exclusions. Existing cards were reconstructed using the actual function, not an assumed one-card-per-question count. Proposals include exact output of that function and independently desired front/back text. Preserve effective existing cards even when question choices change. If proposed wording cannot currently be generated, an override alone will not create a card; the integration owner must determine whether to enable or leave excluded. Never fabricate a new card schedule.
- quiz.js selects rows with at least two choices and exact answer matches. The eight RAD 103 fill-ins are nonselectable and useful as recall cards; retain that purpose rather than force an incompatible answer type. learning.js shuffles choices subject to fixed-order/numeric safeguards. sets.js stores current options and selection; a stale unfinished set may request a fresh session when choices change. These behaviors were examined, not modified.
- manager.js exposes bank/card inspection and revision warnings. Use approved overrides for eligible cards if generated wording does not match the desired standalone card. Preserve question progress and card scheduling independently; review scheduling manually if recall target broadens or a policy changes.

## Most important educational changes

- **Reduced attribution clutter:** removed the repeated August 2026 handbook preamble while keeping the Handbook classification. Local policy cards explicitly identify SUNY Orange outside the unit. Current standards, historical facts and local policies are not interchangeable.
- **Professional organizations:** distinguish ARRT certification/registration, state licensure, ASRT practice standards, JRCERT programmatic accreditation, Joint Commission healthcare accreditation, and AHRA's relationship to the CRA credential. Outdated JRCERT nominations held rather than silently converted to present-day governance.
- **Clinical documentation:** corrected the Repeat Sheet scope (only procedures otherwise performed under indirect supervision), clarified the signature requirement and uniform consequences; clarified the program's PACS prohibition and all-white footwear requirement.
- **Competitive distractors:** professional-role items compare appropriate healthcare roles; documentation items compare actual roles/forms; learning-domain prompts contrast cognitive, psychomotor and affective domains; policies use plausible administrative choices.
- **Meaningful exact recall:** preserved dates and actual thresholds, comp minimum/maximum distinctions, clinical duty schedules, the 22.5-hour semester allowance, the 7.5-hour absence deduction, independent 2.0 component minimum, scale values, 30 mrem counseling trigger and ISO rules. Numerical local requirements retain the August 2026 source date and should be rechecked for later cohorts.
- **History taking:** preserved the eighth-edition textbook's term onset for circumstances at symptom onset, distinct from chronology (duration, frequency and course), severity, quality, localization, aggravating/alleviating factors and associated manifestations. RAD 107 and RAD 103 overlapping questions remain separately identified.
- **No arbitrary removal:** no unrelated replacements, deletions or merges recommended. A concept may be useful in separate class banks; do not collapse it across courses automatically because study sessions/progress may be course-specific.

### Example: Repeat Sheet

Original: the source-prefixed question asked which document records direct supervision of a repeat image for an exam on which a student is already competent.

Proposed: **Which clinical form documents direct supervision when an unsatisfactory image is retaken during an examination otherwise performed under indirect supervision?**

Choices: Repeat Sheet, Attendance Sheet, Professional Competency Evaluation, Program Requirement Sheet. Answer: Repeat Sheet. The corrected condition matters: not all examinations after competency are performed under indirect supervision, and the supplied form limits its entries to examinations performed under indirect supervision. This is a scope clarification, not an unrelated concept; existing progress should be reconsidered before integration.

## Source review

- Patient Care.pdf — actual title Introduction to Radiologic and Imaging Sciences and Patient Care, Adler, Carlton & Stewart, eighth edition, copyright 2023. Reviewed relevant Ch. 1–6, 10 and 12; other clinical fundamentals/ethical context used for overlap. Page references are printed numbers, not PDF offsets. Source name retained; sourceVerification clarifies edition.
- Program Handbook August 2026.pdf — relevant sections and exact schedule, grade, form, competency, supervision and penalty tables. May 2025 handbook was available as predecessor; August 2026 is the Fall 2026 authority.
- Study Cycle.pdf, Time Matrix.pdf, Study habits.pdf (Focused Study Sessions), and Study Smarter Not Harder.pdf — study-session times are handout recommendations, not binding policy.
- Library forms: RAD_111_Semester_Requirements_Pink.pdf (July 2025), pp. 1–4; Repeat_Sheet_Golden.pdf (May 2019), pp. 1–2; Program_Requirements_Yellow.pdf, pp. 1–3 examined for applicable roles and requirements (copy labelled August 2027; not substituted for Fall 2026 counts).
- PatientCare TB.pdf is available but no new items were derived from it; assigned text is the primary authority for clinical history terminology.

### Current external authorities consulted

Official sources were used selectively for current organization functions, governance, legal/credential distinctions and national supervision, not as replacements for the actual handbook. The links are recorded with individual proposals where applicable.

- [JRCERT, Bylaws, Art. 4](https://www.jrcert.org/about-jrcert/jrcert-bylaws/)
- [JRCERT, programmatic accreditation](https://www.jrcert.org/about-jrcert/)
- [JRCERT, 2021 Radiography Standards, objective 5.4](https://www.jrcert.org/wp-content/uploads/2025/03/2021-Radiography-Standards.pdf#page=42)
- [ARRT, history](https://www.arrt.org/pages/about/about-us/history)
- [ARRT, state licensing](https://www.arrt.org/pages/resources/state-licensing)
- [ARRT, ethics requirements](https://www.arrt.org/pages/resources/ethics-information)
- [ARRT, didactic and clinical competency requirements](https://www.arrt.org/pages/earn-arrt-credentials/initial-requirements/primary-requirements/education-requirements-primary/didactic-and-clinical-competency-requirements)
- [ARRT, updated radiography documents effective March 1, 2027](https://www.arrt.org/news/article/2026/05/01/updated-radiography-documents-2026)
- [ASRT, Practice Standards](https://www.asrt.org/main/standards-and-regulations/professional-practice/practice-standards)
- [AHRA, 2026 CRA updates](https://www.ahra.org/publications/press-releases/2026-cra-updates)
- [RSNA, annual meeting history and plans](https://www.rsna.org/annual-meeting/future-and-past-meetings)
- [FDA, MQSA FAQs](https://www.fda.gov/radiation-emitting-products/mammography-information-patients/frequently-asked-questions-about-mammography-quality-standards-act-mqsa)
- [CMS, About CMS](https://www.cms.gov/about-cms)
- [OSHA, About OSHA](https://www.osha.gov/aboutosha)
- [Joint Commission, accreditation](https://www.jointcommission.org/en-us/accreditation/what-is-accreditation)
- [AHRQ, TeamSTEPPS](https://www.ahrq.gov/topics/teamstepps.html)

No claim is made that every original source page of overlapping Positioning items has been verified: Merrill’s 15th edition, original Positioning test-bank items and Anki note originals are not in the supplied Intro project, and are flagged. RAD 103/RAD 111 syllabus, faculty lecture slides and item-specific instructor corrections were not present in the supplied project source set. Where the textbook or handbook directly supports the target, missing slides do not justify fabricated citations. No new questions were generated to fill potential syllabus gaps; this is an audit of existing rows.

## Validation and disposition

- Both JSON deliverables parsed successfully.
- Complete original records compared by array index and stable ID to the pinned bank content.
- Every proposed answer membership, unique choices, answerIndex where present, type and unchanged source/ID/revision checked.
- Every original generated flashcard compared with actual pinned recallCard output.
- Existing repository node tests/content.mjs and node tests/cards.mjs passed against untouched production files; proposed items independently validated against answer semantics.
- Source gaps, policy conflicts, and potentially changed mastery/recall semantics recorded.
- Only the four audit deliverables belong on this branch; no production integration or merge.

## Suggested integration sequence

1. Resolve held records and confirm applicable policy source dates with faculty.
2. Check original record equality in current main, particularly cross-course overlap with the other audits.
3. Approve question records and card fronts/backs separately. Use exact stable ID and original path; do not apply blindly by array index.
4. Preserve existing revisions unless keyed meaning materially changes; manually determine question progress and independent card scheduling for corrections/disputed items. Re-run validation after applying.
