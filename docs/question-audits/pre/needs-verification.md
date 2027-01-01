# PRE audit — needs source verification

Base commit: `0e5eb47623d47ce7e3bad9e06e92d43943714a29`. This is an editorial audit, not authorization to apply source-dependent items.

## Required material and source limitations

- Uploaded Fall 2026 RAD 101 syllabus, last-year Spring 2026 RAD 102 syllabus, Carlton/Adler/Balac 6e, Bushong 12e, and the PRE test bank are available. The test bank is supplementary; it is not automatically treated as authoritative over the textbooks. The 2026 PRE II syllabus is planning context, not confirmation of Spring 2027 coverage.
- The actual instructor dose-limit worksheet/chart and pathology technique sheet were not identifiable in the accessible project source files. Please supply the exact class handouts to settle discrepancies, especially public exposure and additive/destructive adjustments.
- Current SUNY Orange handbook and shielding/occupational monitoring guidance are not in the PRE project source set. The original repository citations are preserved. Clinical requirements are not independently asserted.
- Merrill’s Atlas 15e and the patient-care/intro primary textbooks are not part of the PRE source set; independent verification of projection-specific or handbook-specific statements belongs with the respective course audits. General physics can be compared to Carlton and Bushong.
- For records marked chapter-mapped, the original chapter/page ranges remain available, with candidate pages found from the supplied PDF text. These are search leads, not individually verified page claims. A separate item-level source pass is recommended before publishing a corrected key. Explicit uncertainties below are hard holds.

## Specific unresolved records

### `rad-101-pre1-anki-0044`
- File: `data/courses/rad-101.json`
- Issue: Collar location is program-specific when no apron is used; the supplied syllabus requires a dosimeter but does not establish placement.
- Required material: Current SUNY Orange dosimetry/clinical handbook or monitoring policy.
- Source location: Carlton, Adler & Balac, Principles of Radiographic Imaging, 6th ed., Ch. 10 — Radiation Protection Procedures for Patients and Personnel, pp. 139–150

### `rad-101-pre1-add-0048`
- File: `data/courses/rad-101.json`
- Issue: 150 mSv is the historical NCRP Report 116 lens limit; contemporary recommendations and jurisdictions may differ.
- Required material: Current dose-limit packet/policy if course expects a current rather than historical value.
- Source location: Carlton & Adler 6e, p. 141, Table 10-1

### `rad-101-pre1-add-0049`
- File: `data/courses/rad-101.json`
- Issue: Historical cumulative NCRP recommendation, not necessarily a current regulatory limit.
- Required material: Current instructor dose-limit packet if assessed as current policy.
- Source location: Carlton & Adler 6e, p. 141, Table 10-1

### `rad-101-pre1-add-0050`
- File: `data/courses/rad-101.json`
- Issue: Historical NCRP category; exact applicability and student age/conditions need course context.
- Required material: Current dose-limit packet or institutional educational-exposure policy.
- Source location: Carlton & Adler 6e, p. 141, Table 10-1

### `rad-101-pre1-add-0051`
- File: `data/courses/rad-101.json`
- Issue: NCRP Report 116 infrequent public exposure figure differs from routine public exposure. Do not treat it as routine regulatory public limit.
- Required material: Current instructor dose-limit packet if examined as a present-day limit.
- Source location: Carlton & Adler 6e, p. 141, Table 10-1

### `rad-101-pre1-anki-0043`
- File: `data/courses/rad-101.json`
- Issue: NRC adult monitoring threshold is stated in repository; current legal application not independently verified by textbook alone.
- Required material: Applicable state/federal monitoring requirement and course radiation-protection worksheet.
- Source location: Carlton, Adler & Balac, Principles of Radiographic Imaging, 6th ed., Ch. 10 — Radiation Protection Procedures for Patients and Personnel, pp. 139–150

### `rad-101-pre1-anki-0064`
- File: `data/courses/rad-101.json`
- Issue: Textbook monthly recommendation and regulatory total are distinct; exact local implementation should be confirmed.
- Required material: Bushong 12e Ch. 42, Box 42-4; current state/facility monitoring policy and applicable regulation.
- Source location: Carlton, Adler & Balac, Principles of Radiographic Imaging, 6th ed., Ch. 10 — Radiation Protection Procedures for Patients and Personnel, pp. 139–150; NRC 10 CFR 20.1208, https://www.govinfo.gov/content/pkg/CFR-2026-title10-vol1/xhtml/CFR-2026-title10-vol1-part20-subpartC.html

### `rad-101-pre1-anki-0026`
- File: `data/courses/rad-101.json`
- Issue: The Fall 2026 objectives include gonadal shielding and the user reports faculty teach routine patient shielding; distinguish course-specific practice from contemporary guidance.
- Required material: Current instructor shielding lecture/worksheet and program or clinical site policy; current professional position statement if assessed as contemporary practice.
- Source location: Carlton, Adler & Balac, Principles of Radiographic Imaging, 6th ed., Ch. 10 — Radiation Protection Procedures for Patients and Personnel, pp. 139–150; AAPM PS 8-A (2019; active through 2030), https://aapm.org/org/policies/details.asp?id=2552&type=

### `rad-101-pre1-anki-0569`
- File: `data/courses/rad-101.json`
- Issue: Numerical QC tolerance is textbook-based, not a universal statement for every jurisdiction or test protocol.
- Required material: Applicable current QC standard and facility protocol if framed as a requirement.
- Source location: Carlton, Adler & Balac, Principles of Radiographic Imaging, 6th ed., Ch. 15 — Beam Restriction, pp. 194–201

### `rad-101-pre1-anki-0520`
- File: `data/courses/rad-101.json`
- Issue: Textbook direction is increase kVp. Prior user-stated classroom rule was decrease kVp; do not reverse the verified textbook answer without the actual instructor worksheet.
- Required material: Fall 2026 pathology/radiation absorption worksheet or lecture notes confirming adjustment direction.
- Source location: Carlton & Adler 6e, p. 219

### `rad-101-pre1-anki-0523`
- File: `data/courses/rad-101.json`
- Issue: Textbook explicitly says decrease mAs. Prior user-stated classroom rule was increase mAs; obtain the instructor worksheet before changing the textbook-grounded key.
- Required material: Fall 2026 pathology/radiation absorption worksheet or lecture notes.
- Source location: Carlton & Adler 6e, p. 221

### `rad-101-pre1-anki-0220`
- File: `data/courses/rad-101.json`
- Issue: Textbook legacy exposure-unit specification; confirm exact operating/test conditions and current standard if used beyond classroom recall.
- Required material: Current applicable equipment standard or QC protocol; instructor’s equipment limits sheet.
- Source location: Carlton & Adler 6e, p. 90

### `rad-101-pre1-anki-0439`
- File: `data/courses/rad-101.json`
- Issue: Original fixed K/L/M enumeration is not universal; confirm the course’s exact simplification before replacing.
- Required material: Carlton Ch. 13 instructor objectives or photon-interaction notes specifying shell terminology.
- Source location: Carlton, Adler & Balac, Principles of Radiographic Imaging, 6th ed., Ch. 13 — X-Ray Interactions, pp. 169–180

### `rad-101-pre1-anki-0020`
- File: `data/courses/rad-101.json`
- Issue: Textbook conventional filtration value; regulatory equipment requirements may use measured HVL and specified kVp rather than a simple universal physical thickness.
- Required material: Current equipment standard if interpreted as regulatory compliance; Fall 2026 filtration notes/Table 11-3.
- Source location: Carlton & Adler 6e, pp. 154–155, Table 11-3; p. 153, Table 11-1

### `rad-101-pre1-anki-0351`
- File: `data/courses/rad-101.json`
- Issue: Original conflates output, intensity and exposure; the textbook uses overlapping terminology but physical quantities are not interchangeable without conditions.
- Required material: Carlton Ch. 12 quantity definition; instructor wording for exam distinction.
- Source location: Carlton & Adler 6e, pp. 159, 167, Table 12-1 and Summary

### `rad-103-radiation-protection-and-dosimetry-001`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§10.1–10.10, pp. 24–30

### `rad-103-radiation-protection-and-dosimetry-002`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§10.1–10.10, pp. 24–30

### `rad-103-radiation-protection-and-dosimetry-003`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§10.1–10.10, pp. 24–30

### `rad-103-radiation-protection-and-dosimetry-004`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§10.1–10.10, pp. 24–30

### `rad-103-radiation-protection-and-dosimetry-005`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§10.1–10.10, pp. 24–30

### `rad-103-radiation-protection-and-dosimetry-006`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§10.1–10.10, pp. 24–30

### `rad-103-radiation-protection-and-dosimetry-007`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§10.1–10.10, pp. 24–30

### `rad-103-radiation-protection-and-dosimetry-008`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§10.1–10.10, pp. 24–30

### `rad-103-competency-requirements-and-grading-019`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§13.11–13.22, pp. 34–37

### `rad-103-clinical-supervision-and-technique-005`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§13.3–13.14, pp. 32–35; §15.1, p. 38

### `rad-103-clinical-supervision-and-technique-006`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§13.3–13.14, pp. 32–35; §15.1, p. 38

### `rad-103-clinical-supervision-and-technique-009`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§13.3–13.14, pp. 32–35; §15.1, p. 38

### `rad-103-clinical-supervision-and-technique-010`
- File: `data/courses/rad-103.json`
- Issue: Program-specific policy cannot be independently verified from the PRE syllabi; preserve original record pending the current handbook, not a generic radiation protection rule.
- Required material: SUNY Orange Radiologic Technology Program Handbook (August 2026), exact radiation monitoring and clinical competency sections.
- Source location: SUNY Orange, Program Handbook August 2026.pdf, §§13.3–13.14, pp. 32–35; §15.1, p. 38

### `pos1-01-5e724d5ed2e2`
- File: `data/courses/rad-105.json`
- Issue: Standard SID varies with equipment/projection. Verify Merrill’s source for the specific routine tabletop convention.
- Required material: Merrill’s Atlas 15e, Ch. 1 and SUNY Orange positioning lab technique chart.
- Source location: Anki · Ch. 1

### `pos1-01-b1d8e520d73c`
- File: `data/courses/rad-105.json`
- Issue: Verify original Merrill’s reference and relevant instructor policy before integration; course may retain traditional shielding.
- Required material: Merrill’s Atlas 15e relevant page, instructor shielding lecture, AAPM statement.
- Source location: Merrill’s Atlas Test Bank, 15th ed. · Ch. 1 · Item 23

### `pos1-01-c2ba70812467`
- File: `data/courses/rad-105.json`
- Issue: Physics concept is supported, but course-specific shielding requirements need confirmation.
- Required material: Current program/instructor contact shielding policy.
- Source location: Anki · Ch. 1

### `pos1-04-1709babd5ba7`
- File: `data/courses/rad-105.json`
- Issue: Projection-specific dose statement requires original atlas and local protocol.
- Required material: Merrill’s Atlas 15e abdomen chapter and course technique protocol.
- Source location: Anki · Ch. 4

### `pos1-06-19017beceaec`
- File: `data/courses/rad-105.json`
- Issue: Verify clinical dose comparison separately against original atlas; preserve original metadata.
- Required material: Merrill’s Atlas 15e shoulder girdle chapter.
- Source location: Anki · Ch. 6

### `pos1-06-60e0f08136bf`
- File: `data/courses/rad-105.json`
- Issue: Exposure duration depends on protocol; Merrill’s original page not available.
- Required material: Merrill’s Atlas 15e transthoracic lateral breathing technique, positioning lab notes.
- Source location: Merrill’s Atlas Test Bank, 15th ed. · Ch. 6 · Item 42

### `pos1-06-fd1ad883bc77`
- File: `data/courses/rad-105.json`
- Issue: The claimed contrast and exposure benefits depend on the exact technique/respiratory instructions; no atlas in this project.
- Required material: Merrill’s Atlas 15e transthoracic lateral shoulder source and course protocol.
- Source location: Merrill’s Atlas Test Bank, 15th ed. · Ch. 6 · Item 2

### `RAD106-ch09-086`
- File: `data/courses/rad-106.json`
- Issue: Original backing arrangement is projection and equipment specific; verify it does not obscure anatomy or interfere with the wrong sensor.
- Required material: Merrill’s Atlas 15e Ch. 9 AEC lateral thoracic spine setup.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 225 · Q86

### `RAD106-ch09-095`
- File: `data/courses/rad-106.json`
- Issue: Verify atlas setup and actual AEC protocol before applying the equipment-specific practice.
- Required material: Merrill’s Atlas 15e Ch. 9 lateral lumbar spine and course AEC setup.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 227 · Q95

### `RAD106-ch09-120`
- File: `data/courses/rad-106.json`
- Issue: Original atlas multi-statement answer excluded sandbags without stating whether motion was relevant; verify positioning source separately.
- Required material: Merrill’s Atlas 15e Ch. 9 sacrum/coccyx image-quality recommendations.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 232 · Q120

### `RAD106-ch09-123`
- File: `data/courses/rad-106.json`
- Issue: Course may teach breast shielding under specific protocol; original atlas and instructor shielding guidance needed before finalizing.
- Required material: Merrill’s Atlas 15e Ch. 9 scoliosis; current program shielding protocol.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 232 · Q123

### `RAD106-ch09-152`
- File: `data/courses/rad-106.json`
- Issue: Merrill’s projection-specific filter indication needs verification.
- Required material: Merrill’s Atlas 15e Ch. 9 AP thoracic spine.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 240 · Q152

### `RAD106-ch15-046`
- File: `data/courses/rad-106.json`
- Issue: Exact timeline is atlas and technique specific; the supplied PRE textbooks confirm short times minimize motion but not this projection-specific maximum.
- Required material: Merrill’s Atlas 15e Ch. 15 exact technique.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 355 · Q46

### `RAD106-ch20-001`
- File: `data/courses/rad-106.json`
- Issue: Mobile equipment geometry, distance, angle or numerical cutoff is not universally applicable; original atlas and current local protocol are needed.
- Required material: Merrill’s Atlas 15e Ch. 20 mobile radiography; equipment grid label and/or clinical radiation safety policy as applicable.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 422 · Q1

### `RAD106-ch20-002`
- File: `data/courses/rad-106.json`
- Issue: Mobile equipment geometry, distance, angle or numerical cutoff is not universally applicable; original atlas and current local protocol are needed.
- Required material: Merrill’s Atlas 15e Ch. 20 mobile radiography; equipment grid label and/or clinical radiation safety policy as applicable.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 422 · Q2

### `RAD106-ch20-003`
- File: `data/courses/rad-106.json`
- Issue: Mobile equipment geometry, distance, angle or numerical cutoff is not universally applicable; original atlas and current local protocol are needed.
- Required material: Merrill’s Atlas 15e Ch. 20 mobile radiography; equipment grid label and/or clinical radiation safety policy as applicable.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 422 · Q3

### `RAD106-ch20-004`
- File: `data/courses/rad-106.json`
- Issue: Mobile equipment geometry, distance, angle or numerical cutoff is not universally applicable; original atlas and current local protocol are needed.
- Required material: Merrill’s Atlas 15e Ch. 20 mobile radiography; equipment grid label and/or clinical radiation safety policy as applicable.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 422 · Q4

### `RAD106-ch20-005`
- File: `data/courses/rad-106.json`
- Issue: Mobile equipment geometry, distance, angle or numerical cutoff is not universally applicable; original atlas and current local protocol are needed.
- Required material: Merrill’s Atlas 15e Ch. 20 mobile radiography; equipment grid label and/or clinical radiation safety policy as applicable.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 422 · Q5

### `RAD106-ch20-006`
- File: `data/courses/rad-106.json`
- Issue: Mobile equipment geometry, distance, angle or numerical cutoff is not universally applicable; original atlas and current local protocol are needed.
- Required material: Merrill’s Atlas 15e Ch. 20 mobile radiography; equipment grid label and/or clinical radiation safety policy as applicable.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 422 · Q6

### `RAD106-ch20-008`
- File: `data/courses/rad-106.json`
- Issue: Mobile equipment geometry, distance, angle or numerical cutoff is not universally applicable; original atlas and current local protocol are needed.
- Required material: Merrill’s Atlas 15e Ch. 20 mobile radiography; equipment grid label and/or clinical radiation safety policy as applicable.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 423 · Q8

### `RAD106-ch20-009`
- File: `data/courses/rad-106.json`
- Issue: Mobile equipment geometry, distance, angle or numerical cutoff is not universally applicable; original atlas and current local protocol are needed.
- Required material: Merrill’s Atlas 15e Ch. 20 mobile radiography; equipment grid label and/or clinical radiation safety policy as applicable.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 423 · Q9

### `RAD106-ch20-010`
- File: `data/courses/rad-106.json`
- Issue: Mobile equipment geometry, distance, angle or numerical cutoff is not universally applicable; original atlas and current local protocol are needed.
- Required material: Merrill’s Atlas 15e Ch. 20 mobile radiography; equipment grid label and/or clinical radiation safety policy as applicable.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 423 · Q10

### `RAD106-ch22-013`
- File: `data/courses/rad-106.json`
- Issue: Instructor reports teaching routine patient shielding; do not silently remove course policy content.
- Required material: Current program pediatric shielding protocol and Merrill’s Ch. 22.
- Source location: Merrill’s Atlas, 15th ed. test bank · PDF p. 435 · Q13
