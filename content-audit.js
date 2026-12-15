export function contentAudit({guides,library,choices,deck,classes}) {
  const audit = {};
  const flag = (label,id) => (audit[label] ??= []).push(id);
  for (const view of guides) {
    for (const field of ["purpose","patientPositions","evaluation"])
      if (!view[field]?.length) flag("Missing " + field,view.id);
    if (!view.media[0].length)
      flag(view.shared?.kind === "patient" ? "Shared positioning reference (not exact)" : "Missing positioning photo",view.id);
    if (!view.media[1].length)
      flag(view.shared?.kind === "xray" ? "Shared radiograph (not exact)" : "Missing radiograph",view.id);
  }
  const cardIds = new Set(deck.map(card=>card.id));
  const choiceIds = new Set(choices.map(question=>question.id));
  for (const kind of ["Questions","Flashcards"]) {
    const seen = new Map();
    for (const row of library[kind]) {
      const text = String(row.front ?? row.question ?? "").trim().toLowerCase().replace(/\s+/g," ");
      if (text && seen.has(text)) flag("Repeated " + kind,[seen.get(text),row.id]);
      if (text) seen.set(text,row.id);
      if (!row.unit?.trim()) flag("Missing unit",row.id);
      if (!row.course?.trim()) flag("Missing course",row.id);
      const answers = [row.back ?? row.answer].flat();
      const hasAnswer = answers.length && answers.every(answer=>String(answer ?? "").trim());
      if (!hasAnswer) flag("Empty answer",row.id);
      if (kind === "Questions") {
        const activeId = row.revision > 1 ? row.id + "~rev:" + row.revision : row.id;
        if (row.reviewStatus === "pending-source-verification") flag("Withheld pending source verification",row.id);
        else if (!cardIds.has(activeId)) flag(choiceIds.has(activeId) ? "Quiz only" : "No published study mode",row.id);
      }
      if (kind === "Flashcards" && hasAnswer && row.back.trim().length < 12)
        flag("Short answers (review only)",row.id);
      if (/\ba[.)] .+?b[.)] /s.test(text)) flag("Possible choice list",row.id);
    }
  }
  const published = [...choices,...deck];
  for (const course of classes)
    for (const [code,units] of Object.entries(course[3]))
      for (const unit of units.split(","))
        if (!published.some(item=>[item.course,...(item.relatedCourses || [])].includes("RAD " + code) && item.unit === unit))
          flag("Units without questions or cards","RAD " + code + " · " + unit);
  return audit;
}
