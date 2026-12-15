# Rad Review

A static radiography study dashboard for SUNY Orange students. Serve the repository root with `python3 -m http.server 3000 --bind 127.0.0.1`. GitHub Pages can publish the root of main directly. No build step is required.

## Publishing content

Use [the question prompt](QUESTION-FORMAT.md) with your course materials. Store each JSON array under data, then add its path relative to data to [banks.json](data/banks.json), e.g. `["pre/rad-101/the-grid/grid-cutoff.json"]`. Use unique stable IDs, exact course codes like RAD 101 and unit names matching [classes.json](data/classes.json). Add units to the comma-separated list for the course. Only listed files are loaded. Keep the bank empty until reviewed questions are available.

Projection summaries live in data/guides/projections.json. In data/media.json each part/view key maps to a positioning image and a radiograph from images, in that order. An empty first filename allows a radiograph alone. Each slot accepts a filename or an array for a gallery. Preserve stable part/view IDs and retain unmatched catalog keys for future views. If a view must change IDs, set its mediaKey to the original part/view key. New projections automatically load matching catalog entries. Files listed under images.patient and images.xray on a view are also included, without duplicates. Use exact filenames relative to images/. Verify the projection and rotation before linking.

## Accounts

Use the RadTech project, enable Google and email/password authentication, authorize radtech2028.github.io, and publish [firestore.rules](firestore.rules) to the default Firestore database. GitHub Pages deploys the web files only. The rules limit records to their owner and reserve report review and announcements for the verified administrator. Confirm account persistence and cross-device saves with a test account. See privacy.html for storage details.

The static browser SDK in assets/firebase.js is Firebase 11.10.0 bundled with esbuild 0.28.2 as minified ESM. To rebuild it in a temporary directory, install those packages there, re-export the Firebase app, auth and firestore functions referenced by account.js, and bundle the entry with esbuild --bundle --minify --format=esm --legal-comments=eof. No project install is needed at runtime.

Flashcards use evaluation criteria directly. Projection quizzes are empty. The retained formats in drill.js use manually authored lines with text and blanks (index, answer, alternative). No questions are inferred from guide text. Optional patientPositions arrays in projections.json use Standing, Seated, Kneeling, Prone, Supine, Upright or Recumbent.

When adding or revising projections, check the workspace Projection-image-index.csv and the three Merrills_Projection_Images_Part archives for exact body part, direction and method matches. The index records the original archive path and imported filename. Check the figure visually, since figure numbers can repeat. Append confirmed files to data/media.json without replacing prior files. Label multi-method panels in figureNotes in app.js. Keep unconfirmed candidates out of the public guide. The source archives and working index are outside the public site.

### Course cards and review intervals

Use Anki's Notes in Plain Text export with exactly two tab-separated fields, front and back, without HTML, tags or metadata columns. Run `python3 tools/import_anki.py path/to/export.txt 101 "Prime factors" "Midterm"` with the course number, exact unit and deck name. Review data/flashcards.json before publishing. Re-importing the same prompt in the same deck updates the answer and preserves review history. Convert cloze, media and packaged .apkg decks separately.

Practice questions produce linked cards unless marked flashcard false or classified as math/calculation. Imported notes are reviewed in Flashcards. New items and items whose due date has passed appear in the due queue. Practice and flashcards track separate review dates for the same question ID. Again schedules ten minutes, Hard, Good and Easy are fixed at one, three and seven days. Study all bypasses the due filter. Exams never change review dates.

### Supplemental figures

Study Guides → Anatomy & osteology uses data/anatomy.json. Regional links use the section names in that catalog. Keep beam-direction and method comparisons separate from exact projection images. Use data/references.json for clearly labeled shared references, and data/media.json for verified images only. Retain the existing filenames and catalog entries when adding views. The workspace Supplement-review.csv maps each original archive and index row to its destination. Reserve ZIPs are private workspace files with the original independent indexes and a list of retained files.

### Course imports and clinical records

The five normalized course files in data/courses use the original question IDs. RAD 105 class questions are the default. ARRT-only and supplemental sets are opt-in. Do not publish the 155 RAD 105 source-check-pending records until reviewed. Keep PRE audit exclusions and combined inspection exports outside the public bank. RAD 106 follows the uploaded chapter assignments. RAD 103 clinical communication items cross-list in 107 with one shared history.

Clinical forms are unmodified PDFs. The tracker uses the printed yellow targets and lists every row, including the discrepancy between the 35/36 summary and 36/38 labeled rows. Keep competency IDs stable for saved records. The 6 care items count separately. RAD 111 passes link to program rows. No signatures are collected.

### Progress and question updates

Keep permanent IDs across all question banks, even when moving a question to a new class or editing its wording. Never recycle a retired ID. Add new items with fresh IDs. For a substantive correction, set `"revision": 2` on the question and increment it again for later corrections. This gives both modes a new scheduling and completion key. Historical answers remain part of lifetime accuracy. Removed items stop contributing to current course completion. Reinstating the same ID and revision restores its previous progress. Run `node tests/cards.mjs` before publishing a catalog update.

The browser merges the existing localStorage history with account-specific IndexedDB records. On the first signed-in connection, the app reads legacy records once, merges individual timestamped changes into JSON pages under the same private Firestore records path, then writes the migration marker. Old documents remain as backups. Reload older open tabs after deployment so they use the new format. An old client writing only to legacy paths after migration must be refreshed on that device to import its latest local edits.

The listener watches only the new pages. A new connection reads the marker and the matching pages, plus the home announcement if opened. Transaction reads, retries, and listener updates also count. Active sessions batch changes for up to a minute. Route changes, hiding the page and session completion request earlier saves. Offline changes retry from the same browser. Independent records merge, and the latest device timestamp wins on the same record, including edits to the profile. Keep device clocks synchronized.

Run `node tests/sync.mjs` and `node tests/activity.mjs` for simulated migration and timer checks. The bundled SDK also exports query, where, documentId and runTransaction. The existing owner-only Firestore rules apply.

### Study tools

The verified owner can use Administration to export course data, copy a review prompt and compare a revised JSON array against the same selection locally. The comparison never publishes edits. Approved flashcard-only wording belongs in `data/card-overrides.json`, keyed by the active ID (including the revision suffix for later revisions), with `front` and/or `back`. A question that needs answer choices requires both a standalone front and back to become a recall card; math, explicitly disabled cards and questions withheld pending source verification remain excluded. The Health audit distinguishes shared images from exact projection images, counts cross-listed content in its courses, and treats short answers and quiz-only items as review indicators rather than automatic errors. No AI credentials are needed. Assets include fflate 0.8.2 for local ZIP generation.

Junior profiles transition on September 1 of the year before graduation. Without a graduation year the fallback is the September after the saved junior profile date. The transition archives junior rotations and makes earlier clinical entries read-only in the interface. It does not change database permissions. Clinical IV and V are senior rotations. Grade summaries average entered overall grades only, without weighting.

Gray indicates unseen material, red indicates an incorrect response or Again, yellow means Hard, orange marks due items, and green means Good or Easy. Run `node tests/study.mjs` for status, rollover and comparison checks.

### Review and practice

Guide, card and practice rating intervals are fixed at 10 minutes, 1 day, 3 days and 7 days. Legacy review dates are normalized at read time from the original timestamp. Guide ratings stay hidden until due. Written items stay in the source banks and eligible flashcards, while practice and exams use only items with selectable answers. Positioning III includes all positioning levels. Flags use the verified owner's private progress records. Run `node tests/reviews.mjs` to check the interval limits and choice filter.

### Dashboard and practice checks

Run all tests with Node 24 from the repository root.

```sh
for suite in tests/*.mjs; do node "$suite" || exit 1; done
```

The semester map lives in learning.js. Graduation year is preferred over program stage, with fall starting in September, spring in January and summer in June. Semester overrides use account-specific local browser keys.

See [PRE I practice coverage](docs/pre-i-flashcards.md) before editing RAD 101 and [guide sources](docs/guide-sources.md) for the chapter 3 and 4 image mappings. Global search, card generation and progress summaries use all banks. Recheck all three before deferring a bank download.
