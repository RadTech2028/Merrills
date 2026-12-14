// Personal planning only. No patient identifiers or electronic signatures.
const tabs = { program:"Program", semester:"RAD 111", repeats:"Repeats", sites:"Sites & custom list" };
const reasons = { OE:"Overexposed", UE:"Underexposed", P:"Positioning", A:"Artifact", M:"Motion", E:"Equipment malfunction", O:"Other" };
const outcomes = { pass:"Passed", pending:"Pending grade", failed:"Failed", iso:"ISO" };
const files = {
  program:"Program_Requirements_Yellow", semester:"RAD_111_Semester_Requirements_Pink", repeats:"Repeat_Sheet_Golden"
};
export function documents() {
  const sheets=[
    [files.semester,"Pink sheet","RAD 111","#ffa8cd"],
    [files.program,"Yellow sheet","Program","#f5df75"],
    [files.repeats,"Golden sheet","Repeats","#ffab52"],
    ["Handbook","Handbook","Program","#80bcff"]
  ];
  return `<h2>Clinical documents</h2><div class="sheets">${sheets.map(([file,name,label,color])=>
    `<a target="_blank" rel="noopener" href="forms/${file}.pdf" style="--paper:${color}">
    <i aria-hidden="true"></i><b>${name}</b><small>${label} · PDF ↗</small></a>`).join("")}</div>`;
}
export function tracker(host, tab, items, entries, value, save, esc, custom) {
  if (!Object.hasOwn(tabs,tab)) tab="program";
  host.innerHTML = `<h1>Clinical</h1>${documents()}<div class="study-actions">${Object.entries(tabs).map(([id,name])=>
    `<a class="blue" ${id===tab?'aria-current="page"':""} href="#clinical/${id}">${name}</a>`).join("")}</div>
    <div id="clinical-body"></div>`;
  const body=host.querySelector("#clinical-body");
  if (tab==="sites") return custom(body);
  const rows = prefix => entries(prefix).map(key=>({...value(key),key})).sort((a,b)=>a.date.localeCompare(b.date));
  const passed = () => rows("evaluation:").filter(r=>r.outcome==="pass");
  const procedure = id => items.find(item=>item.id===id);
  const intro = `<p>Personal tracker only. Keep official forms up to date. Never enter patient details.</p>`;
  function program() {
    const fromSemester = new Set(passed().map(r=>r.procedure));
    const done = item=>fromSemester.has(item.id)||value("requirement:"+item.id);
    const groups = [...new Set(items.map(item=>item.group))];
    const progress = (label,goal,test) => {
      const count=items.filter(item=>done(item)&&test(item)).length;
      return `<div class="panel pad"><strong>${label}</strong><small>${count} / ${goal}</small><progress value="${Math.min(goal,count)}" max="${goal}"></progress></div>`;
    };
    const opened=new Set([...body.querySelectorAll("details[open]")].map(el=>el.dataset.group));
    body.innerHTML=intro+`<div class="clinical-counts">
      ${progress("Mandatory",35,i=>i.kind==="MC")}${progress("Elective",17,i=>i.kind==="EC")}
      ${progress("Fluoroscopy",2,i=>i.group==="Fluoroscopy")}${progress("Head",1,i=>i.group==="Head")}
      ${progress("Patient care",6,i=>i.kind==="Care")}</div>
      <details data-group="notes"><summary>How requirements are counted</summary><p>Only clinical instructors may complete the official yellow form. Its August 2027 summary specifies 35 mandatory and 17 of 36 electives, including two fluoroscopy and one head exam. The rows list 36 mandatory and 38 elective procedures. Confirm the applicable version and any remaining requirements with your instructor.</p></details>
      <div class="requirements">${groups.map(group=>{
        const groupItems=items.filter(i=>i.group===group);
        return `<details class="panel" data-group="${esc(group)}" ${opened.has(group)?"open":""}><summary>${esc(group)} <small>${groupItems.filter(done).length} / ${groupItems.length}</small></summary>${groupItems.map(i=>{
          const linked=fromSemester.has(i.id);
          return `<label class="item"><input type="checkbox" value="${i.id}" ${done(i)?"checked":""} ${linked?"disabled":""}><span>${esc(i.name)}${linked?" · Recorded in RAD 111":""}</span><small>${i.kind}</small></label>`;
        }).join("")}</details>`;
      }).join("")}</div>`;
    body.onchange=e=>{
      if (e.target.type!=="checkbox") return;
      const id=e.target.value;
      save("requirement:"+id,e.target.checked);
      program();
      body.querySelector('input[value="'+id+'"]').focus({preventScroll:true});
    };
  }
  if(tab==="program") return program();
  const repeat=tab==="repeats";
  const prefix=repeat?"repeat:":"evaluation:";
  const options = obj=>Object.entries(obj).map(([id,name])=>`<option value="${id}">${esc(name)}</option>`).join("");
  function draw(edit) {
    const all=rows(prefix);
    const passes=passed();
    const count=new Set(passes.map(r=>r.procedure)).size;
    const hci=passes.filter(r=>r.instructor==="Hospital").length;
    const iso=all.filter(r=>r.outcome==="iso").length;
    body.innerHTML=intro+(repeat ?
      `<p>Log indirect-supervision repeats on your golden sheet. A qualified radiographer must be present for every repeat and sign the paper sheet. Carry it at clinical and submit it at semester end.</p><h3>${all.length} repeats recorded</h3>` :
      `<div class="clinical-counts"><div class="panel pad">Passed<strong>${count} / 3 minimum</strong></div><div class="panel pad">Future credit<strong>${Math.max(0,count-3)} / 3</strong></div><div class="panel pad">Hospital passes<strong>${hci} / 1</strong></div><div class="panel pad">ISOs<strong>${iso} / 1 minimum</strong></div></div>
      <p>Record three to six distinct passes. Up to three additional passes count toward future semesters. Performance, image and overall grades must each be at least 2.0. Record all ISOs and failures separately.</p>
      ${count>6||hci>1?'<p role="alert">Recorded passes exceed a RAD 111 limit. Check with your instructor.</p>':""}`) +
      `<form class="panel pad log-form"><div class="filters">
      <label>Date<input type="date" name="date" required></label>
      ${repeat ? `<label>Body part<input name="body" maxlength="45" required></label><label>Room number<input name="room" maxlength="12" required></label>
      <label>Reason<select name="reason">${options(reasons)}</select></label>
      <label><input type="checkbox" name="signed"> Paper signature obtained</label>` :
      `<label>Procedure<select name="procedure" required><option value="">Choose procedure</option>${items.filter(i=>i.kind!=="Care").map(i=>`<option value="${i.id}">${esc(i.group)} · ${esc(i.name)}</option>`).join("")}</select></label>
      <label>Evaluation<select name="outcome">${options(outcomes)}</select></label>
      <label>Instructor type<select name="instructor"><option>College</option><option>Hospital</option></select></label>
      <label>Instructor initials (optional)<input name="initials" maxlength="6"></label>
      <label>Grade (optional)<input name="grade" type="number" min="0" step="0.01"></label>
      <label><input type="checkbox" name="remediated"> Remediation completed if applicable</label>`}
      </div><button class="primary">${edit?"Save changes":"Add entry"}</button>${edit?'<button type="button" id="cancel-log">Cancel</button>':""}<p role="alert"></p></form>
      <div class="block">${all.map((r,i)=>`<article class="panel pad"><strong>${esc(r.date)} · ${esc(repeat?r.body:procedure(r.procedure)?.name)}</strong>
      <p>${esc(repeat ? "Room "+r.room+" · "+r.reason+" — "+reasons[r.reason]+" · "+(r.signed?"Signed on paper":"Signature needed") :
        [procedure(r.procedure)?.group,outcomes[r.outcome],r.instructor,r.initials,r.grade && "Grade "+r.grade,r.outcome==="failed" && (r.remediated?"Remediated":"Remediation pending")].filter(Boolean).join(" · "))}</p>
      <div class="study-actions"><button data-edit="${i}">Edit</button><button data-remove="${i}">Remove</button></div></article>`).join("")}</div>`;
    const form=body.querySelector("form");
    if(edit) {
      form.dataset.changed="true";
      for(const el of form.elements) if(el.name) {
        if(el.type==="checkbox")el.checked=!!edit[el.name];
        else el.value=edit[el.name]||"";
      }
      form.querySelector("#cancel-log").onclick=()=>draw();
      form.scrollIntoView({block:"center"});
    }
    form.onsubmit=e=>{
      e.preventDefault();
      const row=Object.fromEntries(new FormData(form));
      const error=form.querySelector("[role=alert]");
      if (!repeat && row.outcome==="pass") {
        if(row.grade && Number(row.grade)<2) return error.textContent="Check the passing grade.";
        if(passes.some(r=>r.key!==edit?.key && r.procedure===row.procedure))return error.textContent="This procedure already has a pass.";
      }
      save(edit?.key || prefix+crypto.randomUUID(),row);
      draw();
    };
    body.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>draw(all[b.dataset.edit]));
    body.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{
      if(confirm("Remove this personal log entry?")){save(all[b.dataset.remove].key,null);draw();}
    });
  }
  draw();
}
