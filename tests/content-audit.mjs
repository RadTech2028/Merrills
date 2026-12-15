import assert from "node:assert/strict";
import fs from "node:fs";
import {contentAudit} from "../content-audit.js";
import {catalog} from "../catalog.js";
import {recallCard} from "../study-text.js";
import {selectable} from "../quiz.js";
const read=path=>JSON.parse(fs.readFileSync(new URL("../data/"+path,import.meta.url)));
const questions=read("banks.json").flatMap(read);
const originals=catalog(questions);
const overrides=read("card-overrides.json");
const variants=read("pre-practice.json");
const choices=originals.filter(q=>q.reviewStatus!=="pending-source-verification").map(q=>({...q,...variants[q.id]})).filter(selectable);
const deck=originals.map(q=>recallCard(q,overrides[q.id])).filter(Boolean);
const guides=[
  {id:"shared-xray",purpose:["a"],patientPositions:["a"],evaluation:["a"],media:[["photo"],[]],shared:{kind:"xray"}},
  {id:"shared-position",purpose:["a"],patientPositions:["a"],evaluation:["a"],media:[[],["xray"]],shared:{kind:"patient"}},
  {id:"missing",purpose:["a"],patientPositions:["a"],evaluation:["a"],media:[[],[]]},
];
const audit=contentAudit({guides,library:{Questions:questions,Flashcards:deck},choices,deck,classes:read("classes.json")});
assert.deepEqual(audit["Missing radiograph"],["missing"]);
assert.deepEqual(audit["Missing positioning photo"],["missing"]);
assert.deepEqual(audit["Shared radiograph (not exact)"],["shared-xray"]);
assert.deepEqual(audit["Shared positioning reference (not exact)"],["shared-position"]);
for(const unit of ["RAD 106 · Facial bones","RAD 106 · Mandible","RAD 106 · Sinuses","RAD 107 · Clinical communication"])
  assert(!audit["Units without questions or cards"].includes(unit),unit);
assert(!audit["Quiz only"].includes("pos1-08-79e01852b9d3"));
assert(!audit["Quiz only"].includes("pos1-05-938f4a1cf35c"));
assert(audit["Withheld pending source verification"].includes("pos1-07-9d97d5e26be6"));
assert(!audit["Quiz only"].includes("pos1-07-9d97d5e26be6"));
assert(!audit["Repeated Questions"]?.some(pair=>pair.includes("pos1-08-79e01852b9d3")));
assert(!audit["Empty answer"]);
const fixtures=[{id:"empty",course:"RAD 106",unit:"Skull",question:"Empty?",answer:[]},{id:"short",course:"RAD 106",unit:"Skull",front:"Count?",back:"8"}];
const sample=contentAudit({guides:[],library:{Questions:[fixtures[0]],Flashcards:[fixtures[1]]},choices:[],deck:[],classes:[]});
assert.deepEqual(sample["Empty answer"],["empty"]);
assert.deepEqual(sample["Short answers (review only)"],["short"]);
assert.deepEqual(sample["No published study mode"],["empty"]);
console.log("Content audit classification, cross-listed units and source holds passed");
