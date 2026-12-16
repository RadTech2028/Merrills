# Evaluation criteria dataset — integration handoff

`data/guides/evaluation-criteria.json` is the evaluation companion to `projections.json`. It has one record for each of the 130 current projection IDs, using the exact `part.id/view.id` key. It contains original study paraphrases of the 15th-edition Atlas image-evaluation requirements, not a reproduction of the textbook.

## Status and limitations

- All 130 IDs are present. 129 entries are source-checked drafts; the ankle stress entry is derived from the method description rather than a standalone evaluation-criteria list. No entry is represented as instructor-approved.
- The data was compared against extracted textbook text, including continuation pages and shared criteria sections. Some source pages have PDF extraction artifacts; a final visual and instructor review is recommended.
- Essential uses shorter checks with a corresponding entry for each Complete check. Keep exceptions and rotation indicators in both.
- The joined records drive both guides, generated card backs and search. Essential is the student-facing version. Complete is retained for reference and indexing. Missing records are labeled unavailable and skipped for card generation. Keep the older projection fields for legacy clients only.
- Do not publish the original textbook PDF or claim these paraphrases are verbatim.

## Original integration requirements (mode selector superseded by Essential-only display)

1. Load the companion dataset in the same pipeline as projections.json. Join by exact full projection ID. Do not alter existing IDs or unrelated data.
2. Display a persistent Essential / Complete selector in the evaluation criteria section on both standalone guides and embedded projection guides. Default to Complete for learning. Persist a non-sensitive preference locally; do not introduce unnecessary Firebase writes.
3. Essential displays every meaningful projection-specific check concisely. Complete renders every condition, exception, numerical value and rotation indicator. Routine entries are referenced by keys in the root routine dictionary: keep them accessible in Essential and fully visible in Complete. Do not append bony detail indiscriminately to chest/abdomen.
4. Keep related subcriteria grouped visually, especially lateral knee rotation/CR corrections, lateral chest rotation and pelvis symmetry. Use the source-page field from the companion, not the older photo/positioning page references.
5. Update generated evaluation flashcards and search text in app.js to use expanded criteria. Preserve card IDs and review state. Do not generate exact-match written-answer quiz questions.
6. If a record is missing or only method-description-based, label that status accurately; never silently fall back to an incomplete list labeled Complete.
7. Add automated coverage tests: exact 130-key match, no duplicates or unknown routine keys, nonempty arrays and page references, and regression checks for lateral chest hila/trachea/foramina, lateral knee rotation and CR, lateral ankle posterior fibular alignment, and PA hand metacarpal spacing. Ensure mobile layout, navigation, search, flashcards and mode persistence work.
8. For future Positioning II/III additions, require a source-referenced criteria record as part of every guide addition. Review criteria against the source before marking verified.

## Review priorities

Chest lateral and PA; AP/upright abdomen; lateral knee; PA hand and wrist; lateral ankle; AP pelvis; variant-specific shared criteria. Verify all cases with shared pages before production, especially thumb CMC modifications, nonaxial vs axial foot/toes and clavicle PA variants. The source-checked-draft status is intentionally not a certification.


## Verification on this branch

Run `node tests/criteria.mjs` for exact ID matching and content checks. When adding a view, supply both modes, valid routine keys, source status and PDF page references. Update the expected count and check the grouping in criteria.js when changing line order. Source pages for evaluation may differ from those for positioning photos.

Checked PA/lateral chest and AP abdomen against the supplied chapters 3–4 extract. The extract also confirms bony detail for soft-tissue neck. The extremity and pelvic shared-page variants still need visual source review. Confirm the CMC modifications, axial versus nonaxial toes and foot, and PA clavicle variants before release. Keep the ankle stress method label.
