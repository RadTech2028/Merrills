# Study material filters

The ARRT switch adds registry-only material outside the classroom. Content taught in class stays visible without a badge, even when listed in the exam outline. A question about the organization ARRT can itself be a classroom question.

## Evidence and limits

The RAD105 v3 import provides classroom and registry metadata. The SUNY Orange curriculum reference dated December 13, 2026 (pages 5–6) identifies covered projections and explicit exclusions. The mapping is based on those sources and the user corrections supplied for this update. It is not an independent verification of the current ARRT outline.

- The 26 additional questions cover bone age, Lawrence inferosuperior axial shoulder, superoinferior axial shoulder, Neer outlet, PA clavicle, dorsoplantar calcaneus, long bone measurements, Clements–Nakayama hip and weight-bearing AP pelvis. Only tag a guide where it actually matches. For example, plantodorsal calcaneus is a different view.
- Lawrence inferosuperior axial is additional. Lawrence transthoracic lateral stays in class.
- Two original class Anki questions cover PA and PA axial clavicle (pos1-06-19017beceaec and pos1-06-d680c8ce5d73). The curriculum summary lists AP and AP axial only. Preserve classroom access pending confirmation. The two separately authored registry questions retain their imported scope.
- Chest obliques are outside class and marked unlisted in the bank. Keep them supplemental. AP axial apices and dorsal/ventral decubitus are in the course reference.
- AP oblique scapula and the eight atlas additions on Rafert–Long scaphoid and Clements–Nakayama wrist are explicitly excluded from class. Keep them supplemental. The Long and Rafert thumb method is separate.
- RAD 106 has no verified class mapping. Check the syllabus before changing scope, especially trauma hip questions RAD106-ch12-012 and RAD106-ch12-014. Do not infer exclusion from priority or from a different course. Other subjects without registry metadata retain their existing access.

## Maintenance

Use studyScope on the original item, keeping classWritten and arrt2027Listed consistent where available. Use class, arrt-only or supplemental. Do not change IDs or revisions for a scope correction. Guide cards inherit their view scope. Study selectors filter supplements independently. Settings controls supplemental guide and projection quiz access. Admin exports retain the complete source library. Switches are browser preferences and do not write study records.

Run node tests/scope.mjs and the full tests directory after bank updates.
