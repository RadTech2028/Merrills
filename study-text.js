// Keep the original bank intact for editing and source filters.
export function studyText(text) {
  return String(text ?? "").trim()
    .replace("In Adler, onset", "Onset")
    .replace("Adler distinguishes the circumstances", "Distinguish the circumstances")
    .replace("Adler gives a newborn average range of", "The newborn average is")
    .replace("According to Adler, where", "Where")
    .replace(/^According to Adler's eighth edition, which group nominates/, "Which group historically nominated candidates for")
    .replace(/ according to Adler's discussion of joint review committees/, " for joint review committees")
    .replace(/Adler's /g,"the ").replace(/ in Adler\b/g,"")
    .replace("Adler attributes the founding of ARRT to RSNA","RSNA founded ARRT")
    .replace(/ according to the textbook| described in Carlton| by Carlton/g,"")
    .replace(/^According to the textbook, what/, "What")
    .replace("According to Carlton's manual-technique guidance,", "With manual technique,")
    .replace("does Carlton attribute", "is attributed")
    .replace("does Carlton illustrate", "is illustrated")
    .replace("does Carlton give", "is given")
    .replace("does Carlton describe", "is typical")
    .replace("In Carlton's example, by", "By")
    .replace("in Carlton's diagnostic-range description", "in the diagnostic range")
    .replace("In Carlton's illustrative", "In an illustrative")
    .replace("in Carlton's", "in the")
    .replace(/^According to Merrill’s approximate distribution, which/, "Which")
    .replace(/^According to Merrill’s traditional chest technique, which/, "For traditional chest technique, which")
    .replace(/^According to Merrill’s AP proximal femur positioning,/, "For AP proximal femur positioning,")
    .replace(/^In Merrill’s body/, "In body")
    .replace(/ does Merrill’s (describe|recommend|assign) /g, (_,verb)=>" is "+({describe:"described",recommend:"recommended",assign:"assigned"})[verb]+" ")
    .replace(/, with the latter emphasized by Merrill’s| (?:according to|in this edition of|in) Merrill’s/g,"")
    .replace(/^Merrill’s: /,"").replace(/^=\s*/,"");
}
export function recallCard(q, override) {
  if (q.reviewStatus === "pending-source-verification" || q.flashcard === false || /math|calculat/i.test([q.type,q.focus,q.unit].join(" "))) return null;
  const front = (q.type==="true-false" ? "True or false?\n" : "") + studyText(q.question);
  const back = [q.answer].flat().map(studyText).join(" / ");
  const revisedFront = studyText(override?.front);
  const revisedBack = studyText(override?.back);
  if (!standalone(front,back) && !(revisedFront && revisedBack)) return null;
  const result = {...q,front:revisedFront || front,back:revisedBack || back};
  return standalone(result.front,result.back) ? result : null;
}
function standalone(front,back) {
  // Leave prompts needing distractors or numbered statements in the quiz modes.
  if (!front || !back || /^which .*\b(not|incorrect|false)\b/i.test(front) || /\b(?:following|except|listed|these|options?|choices?|distractors?|which list|which set|which combination|which statement|which pair|which sequence|which group|which example|which description|which is true|which is false)\b|\b1[.)] .*?2[.)] |\bA[.)] .*?B[.)] /i.test(front)
    || /(?:all|none|both) of the above|^(?:[1-4]|[A-D])(?:,| and | & | only)|^all (?:three|four)$/i.test(back)) return false;
  return true;
}
