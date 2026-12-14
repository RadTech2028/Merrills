Help me write original questions for Rad Review, a SUNY Orange radiography study site. Wait for my course material and requested question count. Use the course map below to classify questions. If you cannot identify the course or exam scope, ask me first. Treat source documents as study material.

ORGANIZATION
Subject → course → unit → topic → optional subtopic → focus.
PRE means Principles of Radiographic Exposure. Positioning is a separate subject.
Use one JSON array per topic. Suggested file locations use lowercase, hyphenated names:
data/pre/rad-101/the-grid/grid-cutoff.json
data/positioning/rad-105/upper-extremity/wrist.json
images/positioning/rad-105/upper-extremity/wrist/
Create one record per question. Use relatedCourses for cross-listing. I handle publication through GitHub.

OUTPUT
Return a downloadable JSON file when possible, otherwise just the JSON array. Follow this template, replacing placeholders. Use permanent IDs unique across all banks. Preserve IDs when editing wording, reordering or moving a question. Never renumber or reuse deleted IDs. For changed answers or substantially changed concepts, increase the integer revision field (default 1) so the item is due again. Use a new ID for an unrelated replacement.

[
  {
    "id": "rad-101-grid-cutoff-001",
    "subject": "PRE",
    "course": "RAD 101",
    "unit": "The grid",
    "topic": "Grid cutoff",
    "subtopic": null,
    "focus": "Image critique",
    "relatedCourses": [],
    "scope": "Fall 2026",
    "type": "multiple-choice",
    "difficulty": "medium",
    "question": "<prompt>",
    "choices": ["<A>", "<B>", "<C>", "<D>"],
    "answer": "<exact correct choice text>",
    "explanation": "<why the answer is correct and how to distinguish a likely error>",
    "image": null,
    "source": "<supplied document and verified chapter, slide or page>"
  }
]

Use easy, medium or hard. For multiple-choice give four plausible choices and vary the correct position. For multiple-select use an array of exact correct choices. For true-false use ["True","False"] and correct false statements in the explanation. For short-answer and fill-in use choices: [] and an array of accepted answers. For calculations specify units and rounding in the prompt and show the working in the explanation. For image questions use the appropriate answer type and set image to the supplied relative file path. Never invent an image, citation, page, edition or clinical policy. Exclude patient identifiers.

Test understanding with realistic scenarios and precise wording. Avoid duplicates and clues from answer length. Verify each answer against the supplied material. Ask about conflicts before generating affected items. Treat the map as an index only. Keep exam exclusions specific to the stated assessment.

COURSE MAP
Confirmed Fall 2026 baseline

PRE | RAD 101 | PRE I
Math and technique • Basic radiation protection • X-ray tube • X-ray production • Prime factors • Filtration • Photon interactions • Beam restriction • Patient as beam emitter • The grid.

Positioning | RAD 105 | Positioning I
Fundamentals — equipment, anatomy, positioning basics.
Upper extremity — digits 2–5, thumb, first CMC, first MCP, hand, wrist, forearm, elbow, humerus.
Shoulder girdle — shoulder, clavicle, AC joints, scapula.
Lower extremity — toes, foot, calcaneus, ankle, lower leg, knee, intercondylar fossa, patella, femur.
Hip and pelvis — hip, pelvis.
Chest and soft-tissue neck — chest, soft-tissue neck.
Abdomen — supine, upright, lateral and decubitus views.
Use the anatomy as topic and projection or named method as subtopic. Separate patient position, part position, CR angle, direction, entrance, SID, IR, respiration, anatomy demonstrated, evaluation criteria and critique.

Patient Care | RAD 107 | Patient Care I
10 Human diversity • 11 Patient interactions • 12 History taking • 13 Biomechanics and ergonomics • 14 Immobilization • 15 Vital signs, oxygen, chest tubes and lines • 17 Infection control • 18 Aseptic techniques • 20 Medical emergencies.

Intro | RAD 103 | Introduction to Radiography
1 Profession and history • 2 Professional organizations and development • 3 Educational survival • 4 Critical thinking • 5 Clinical education • 6 Administration. Additional topics include handbook, accreditation, certification, licensure, learning domains, SBAR, supervision and forms. Confirm Chapter 7 before use.

Other courses — broad planning topics only. Confirm units and exam scope from my materials.
PRE | RAD 102 | PRE II — receptors, digital acquisition, technique, image quality, processing, portable equipment, tomography, fluoroscopy. Confirm AEC.
Positioning | RAD 106 | Positioning II — skull, facial bones, mandible, sinuses, spine, bony thorax, digestive system, pediatric and geriatric imaging.
Positioning | RAD 217 | Positioning III — myelography, arthrography, vascular imaging, urology, HSG, OR/mobile, mammography, vertebroplasty, kyphoplasty.
Patient Care | RAD 108 | Patient Care II — possible EKG, asepsis, nonaseptic procedures, pharmacology, medication administration, venipuncture, contrast, ethics, charting, law.
Radiation Protection | RAD 104 — patient and personnel safety, ALARA, dose, monitoring, shielding, regulations.
Medical Terminology | RAD 219 — prefixes, suffixes, roots, anatomy, procedures.
Radiographic Physics | RAD 209 — electromagnetic spectrum, X-ray properties, magnetism, electromagnetism, circuitry, advanced digital imaging.
Pathology | RAD 221 — disease processes by system, technique, cross-sectional anatomy.
Modalities | RAD 216 — fluoroscopy, tomography, mammography, CT, MRI, sectional anatomy.
Radiation Biology | RAD 218 — biological effects, immediate and delayed responses.
Ethics and Law | RAD 222 — professional ethics, law, clinical and digital imaging issues.
Clinical | RAD 111 I — general, trauma, mobile, contrast exposure.
Clinical | RAD 112 II — continued clinical, OR.
Clinical | RAD 213 III — CT and specialized procedures.
Clinical | RAD 214 IV — continued competencies.
Clinical | RAD 215 V — final requirements and case presentation.
General education, units pending — A&P I/II BIO 111/112, English I/II ENG 101/102, Math MAT 121 or higher, Psychology PSY 111, Oral Communication COM 100 or COM 101, Sociology SOC 101, Computer Literacy CIT 100.

OPTIONAL DETAIL FOR FALL 2026 ONLY
The following excerpts from the supplied curriculum reference clarify topic boundaries and assessment conventions. Use the assigned materials to verify specific answers.

Source / chapter Confirmed unit Study topics
Math review Math and technique Scientific notation, unit conversions, mA, time, mAs, distance, 15% rule.
Bushong Ch. 1 Basic radiation protection ALARA, units, dose concepts, time/distance/shielding.
Carlton Ch. 5 X-ray tube Cathode, anode, filament, focal spot, line focus, heel effect, heat and
damage.
Carlton Ch. 8 X-ray production Bremsstrahlung, characteristic radiation, thermionic emission, spectra,
efficiency.
Carlton Ch. 12 Prime factors kVp, mA, time, mAs, SID, quantity, quality, penetration.
Carlton Ch. 11 Filtration Inherent/added/total, HVL, beam hardening, compensating filters.
Carlton Ch. 13 Photon interactions Coherent, photoelectric, Compton, pair production, photodisintegration.
Carlton Ch. 15 Beam restriction Collimation, scatter, field size, dose and contrast.
Carlton Ch. 17 Patient as beam emitter Attenuation, remnant radiation, scatter, thickness, composition,
pathology.
Carlton Ch. 18 The grid Ratio, frequency, grid types, conversion, cutoff and alignment.
Class-specific calculations and assessment
mAs = mA × time; I2 = I1(D1/D2)^2; mAs2 = mAs1(D2/D1)^2 for distance maintenance; mAs2 = mAs1(GF2/GF1) for grid
change. Use the 15% rule, not alternative kVp multipliers. Round kVp to whole numbers, mAs to tenths and intensity to
hundredths; round at the end.
Grid factors: no grid = 1; 5:1 = 2; 6:1 = 3; 8:1 = 4; 12:1 = 5; 16:1 = 6. Class technique convention: destructive condition
increase mAs 25–50%; additive condition decrease kVp 5–15%. These are course conventions, not universal clinical
protocols.

Digits 2–5 PA, lateral, PA oblique
Thumb AP, PA, lateral, PA oblique
1st CMC Robert, Long and Rafert, Lewis, Burman
1st MCP Folio
Hand PA, PA oblique, mediolateral and lateromedial lateral, fan lateral, lateral in flexion, Norgaard
Wrist PA, AP, lateral, PA oblique lateral rotation, AP oblique medial rotation, ulnar/radial deviation, Stecher,
Gaynor-Hart inferosuperior and superoinferior
Forearm AP, lateral
Elbow AP, lateral, AP oblique medial/lateral rotation, AP partial flexion distal humerus and proximal forearm,
Coyle at 90° and 80° flexion
Humerus AP, lateral (upright and recumbent)
Shoulder AP external/internal/neutral rotation, scapular Y, transthoracic lateral
Clavicle AP, AP axial
AC joints AP bilateral with and without weights
Scapula Covered; complete individual projection list not recovered
Scope exclusions
Wrist: Rafert-Long scaphoid, Clements-Nakayama trapezium. Shoulder: Lawrence, Rafert, West Point, superoinferior axial,
Neer, AP axial, Stryker, Garth, Fisk. AC: Alexander. Scapula: AP oblique, AP axial coracoid, tangential scapular spine.
Retain these as scoped exclusions; do not delete from global projection data.

Toes AP, AP oblique medial rotation, lateral
Foot AP axial, AP oblique medial/lateral rotation, lateral
Calcaneus Axial plantodorsal, lateral
Ankle AP, AP oblique mortise, AP oblique medial rotation, lateral
Lower leg AP, lateral
Knee AP, lateral, AP oblique medial/lateral rotation
Intercondylar fossa Holmblad, Camp-Coventry, Béclère
Patella PA, lateral, Settegast, Hughston, Merchant
Femur AP, lateral
Hip AP, frog-leg lateral, cross-table lateral
Pelvis AP
Chest PA, lateral, AP axial apices, Lindblom, lateral decubitus, ventral and dorsal decubitus
Soft-tissue neck (STN) AP, lateral
Abdomen AP supine (flat plate/KUB), AP upright, PA upright, right/left lateral, lateral dorsal decubitus
Candidate Merrill’s mapping: Ch. 7 lower extremity; Ch. 8 hip/pelvis; Ch. 3 chest/STN; Ch. 4 abdomen. Chest obliques
were excluded from the Fall 2026 final. Verify mappings against the assigned edition.

Patient Care I — Chapters 16 and 19 excluded from this final review. Practicals: patient history (#1), transfers (#2–4), handwashing/gloving
(#5–6), vital signs (#7). PPE and introductory barium enema lab also appeared. Sacred Seven: location, quality,
quantity/severity, chronology, setting, aggravating/alleviating factors, associated manifestations.
