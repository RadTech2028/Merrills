import assert from "node:assert/strict";
import fs from "node:fs";
import {recallCard, studyText} from "../study-text.js";
import {catalog} from "../catalog.js";
const data=path=>JSON.parse(fs.readFileSync(new URL("../data/"+path,import.meta.url)));
const questions=data("banks.json").flatMap(data);
const overrides=data("card-overrides.json");
const active=catalog(questions);
const cards=active.map(q=>recallCard(q,overrides[q.id])).filter(Boolean);
for(const [id,override] of Object.entries(overrides)) {
  const question=active.find(q=>q.id===id);
  assert(question,id);
  const card=recallCard(question,override);
  assert(card,id);
  for(const field of ["front","back"]) if(override[field]) assert.equal(card[field],studyText(override[field]),id);
}
const dependent={id:"dependent",question:"Which listed answer is correct?",answer:"1 and 2"};
const standalone={front:"Name the two principal bones of the forearm.",back:"Radius and ulna."};
assert.equal(recallCard(dependent),null);
assert.equal(recallCard(dependent,{back:standalone.back}),null);
assert.equal(recallCard(dependent,standalone).back,standalone.back);
assert.equal(recallCard({...dependent,flashcard:false},standalone),null);
assert.equal(recallCard({...dependent,unit:"Math and technique"},standalone),null);
assert.equal(recallCard({...dependent,reviewStatus:"pending-source-verification"},standalone),null);
assert.equal(recallCard(dependent,{...standalone,back:"All of the above"}),null);
assert(cards.length>0);
for(const q of questions) {
  for(const field of [q.question,q.explanation,...[q.answer].flat()]) {
    assert.doesNotMatch(studyText(field),/Merrill|Carlton|Adler|Anki|edition/i,q.id);
  }
}
for(const card of cards) {
  assert(card.front && card.back);
  assert.doesNotMatch(card.front,/\bA[.)] .*?B[.)] |\b1[.)] .*?2[.)] /s,card.id);
  assert.doesNotMatch(card.back,/^(all of the above|none of the above|[1-4] and [1-4])$/i,card.id);
}
console.log(questions.length,"questions,",cards.length,"recall cards");
const all=[...questions,...data("flashcards.json"),...data("guides/projections.json").parts.flatMap(p=>p.views.map(v=>({id:p.id+"/"+v.id})))];
catalog(all);
const old={id:"same",question:"old"};
assert.equal(catalog([{id:"new"},{...old,question:"edited"}])[1].id,"same");
assert.equal(catalog([{...old,revision:2}])[0].id,"same~rev:2");
assert.throws(()=>catalog([old,old]));
assert.throws(()=>catalog([{id:"same",revision:0}]));
