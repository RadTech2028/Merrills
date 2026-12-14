// Personal planning only. No patient identifiers or electronic signatures.
const tabs = {
  program: "Program",
  semester: "Evaluations",
  repeats: "Repeats",
};
const reasons = {
  OE: "Overexposed",
  UE: "Underexposed",
  P: "Positioning",
  A: "Artifact",
  M: "Motion",
  E: "Equipment malfunction",
  O: "Other",
};
const outcomes = {
  pass: "Passed",
  pending: "Pending grade",
  failed: "Failed",
  iso: "ISO",
};
const files = {
  program: "Program_Requirements_Yellow",
  semester: "RAD_111_Semester_Requirements_Pink",
  repeats: "Repeat_Sheet_Golden",
};
export function documents() {
  const sheets = [
    [files.semester, "Pink sheet", "RAD 111", "#ffa8cd"],
    [files.program, "Yellow sheet", "Program", "#f5df75"],
    [files.repeats, "Golden sheet", "Repeats", "#ffab52"],
    ["Handbook", "Handbook", "Program", "#80bcff"],
  ];
  return `<h2>Clinical documents</h2><div class="sheets">${sheets
    .map(
      ([file, name, label, color]) =>
        `<a target="_blank" rel="noopener" href="forms/${file}.pdf" style="--paper:${color}">
    <i aria-hidden="true"></i><b>${name}</b><small>${label} · PDF ↗</small></a>`,
    )
    .join("")}</div>`;
}
export function tracker(
  host,
  tab,
  items,
  entries,
  value,
  save,
  esc,
  locations,
  locked,
  profile,
  sites,
) {
  if (!Object.hasOwn(tabs, tab)) tab = "program";
  host.innerHTML = `<h1>Clinical</h1>
    <div class="clinical-top">
      <section class="panel pad"><div class="row"><h2>My sites</h2>${profile.rotations?.length?'<a class="blue" href="#edit">Edit sites</a>':""}</div>
      ${locations(profile,esc)}</section>
      <section class="panel pad">${documents()}</section>
    </div>
    <div class="clinical-tabs" role="navigation" aria-label="Clinical tracker">${Object.entries(
    tabs,
  )
    .map(
      ([id, name]) =>
        `<a class="blue" ${id === tab ? 'aria-current="page"' : ""} href="#clinical/${id}">${name}</a>`,
    )
    .join("")}</div>
    <div id="clinical-body"></div>`;
  const body = host.querySelector("#clinical-body");
  const rows = (prefix) =>
    entries(prefix)
      .map((key) => ({ ...value(key), key }))
      .sort((a, b) => a.date.localeCompare(b.date));
  const passed = () => rows("evaluation:").filter((r) => r.outcome === "pass");
  const procedure = (id) => items.find((item) => item.id === id);
  const terms = [
    "Clinical I",
    "Clinical II",
    "Clinical III",
    "Clinical IV",
    "Clinical V",
  ];
  const term = (r) => r.term || "Clinical I";
  let filter = "";
  function grades() {
    const list = rows("evaluation:").filter(
      (r) => !filter || term(r) === filter,
    );
    const scores = list
      .filter(
        (r) => r.grade !== "" && r.grade != null && Number.isFinite(+r.grade),
      )
      .map((r) => +r.grade);
    const stats = [
      [
        "Competency average",
        scores.length
          ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)
          : "—",
      ],
      ["Highest", scores.length ? Math.max(...scores) : "—"],
      ["Lowest", scores.length ? Math.min(...scores) : "—"],
      ["Failed", list.filter((x) => x.outcome === "failed").length],
      [
        "Repeats",
        rows("repeat:").filter((x) => !filter || term(x) === filter).length,
      ],
    ];
    return `<label>Grade summary<select id="term"><option value="">Entire program</option>${terms.map((t) => `<option ${filter === t ? "selected" : ""}>${t}</option>`).join("")}</select></label>
    <div class="clinical-counts">${stats.map(([k, v]) => `<div class="panel pad"><small>${k}</small><strong>${v}</strong></div>`).join("")}</div><small>Mean of recorded overall grades, including repeat attempts. Official course weighting may differ.</small>`;
  }
  function program() {
    const fromSemester = new Set(passed().map((r) => r.procedure));
    const done = (item) =>
      fromSemester.has(item.id) || value("requirement:" + item.id);
    const groups = [...new Set(items.map((item) => item.group))];
    const progress = (label, goal, test) => {
      const count = items.filter((item) => done(item) && test(item)).length;
      return `<div class="panel pad"><strong>${label}</strong><small>${count} / ${goal}</small><progress value="${Math.min(goal, count)}" max="${goal}"></progress></div>`;
    };
    const opened = new Set(
      [...body.querySelectorAll("details[open]")].map((el) => el.dataset.group),
    );
    body.innerHTML =
      grades() +
      `<div class="clinical-counts">
      ${progress("Mandatory", 35, (i) => i.kind === "MC")}${progress("Elective", 17, (i) => i.kind === "EC")}
      ${progress("Fluoroscopy", 2, (i) => i.group === "Fluoroscopy")}${progress("Head", 1, (i) => i.group === "Head")}
      ${progress("Patient care", 6, (i) => i.kind === "Care")}</div>
      <details data-group="notes"><summary>How requirements are counted</summary><p>Only clinical instructors may complete the official yellow form. Its August 2027 summary specifies 35 mandatory and 17 of 36 electives, including two fluoroscopy and one head exam. The rows list 36 mandatory and 38 elective procedures. Confirm the applicable version and any remaining requirements with your instructor.</p></details>
      <div class="requirements">${groups
        .map((group) => {
          const groupItems = items.filter((i) => i.group === group);
          return `<details class="panel" data-group="${esc(group)}" ${opened.has(group) ? "open" : ""}><summary>${esc(group)} <small>${groupItems.filter(done).length} / ${groupItems.length}</small></summary>${groupItems
            .map((i) => {
              const linked =
                fromSemester.has(i.id) || locked("requirement:" + i.id);
              return `<div class="procedure"><label class="item"><input type="checkbox" value="${i.id}" ${done(i) ? "checked" : ""} ${linked ? "disabled" : ""}><span>${esc(i.name)}${linked ? " · Recorded" : ""}</span><small>${i.kind}</small></label>${i.kind === "Care" ? "" : `<a class="blue" href="#clinical/semester/${i.id}">+ Grade</a>`}</div>`;
            })
            .join("")}</details>`;
        })
        .join("")}</div>`;
    body.onchange = (e) => {
      if (e.target.id === "term") {
        filter = e.target.value;
        program();
        return;
      }
      if (e.target.type !== "checkbox") return;
      const id = e.target.value;
      save("requirement:" + id, e.target.checked);
      program();
      body
        .querySelector('input[value="' + id + '"]')
        .focus({ preventScroll: true });
    };
  }
  if (tab === "program") return program();
  const repeat = tab === "repeats";
  const prefix = repeat ? "repeat:" : "evaluation:";
  const options = (obj) =>
    Object.entries(obj)
      .map(([id, name]) => `<option value="${id}">${esc(name)}</option>`)
      .join("");
  function draw(edit) {
    const all = rows(prefix);
    const passes = passed().filter((r) => term(r) === "Clinical I");
    const count = new Set(passes.map((r) => r.procedure)).size;
    const hci = passes.filter((r) => r.instructor === "Hospital").length;
    const iso = all.filter(
      (r) => term(r) === "Clinical I" && r.outcome === "iso",
    ).length;
    body.innerHTML =
      grades() +
      (repeat
        ? `<p>Log indirect-supervision repeats on your golden sheet. A qualified radiographer must be present for every repeat and sign the paper sheet. Carry it at clinical and submit it at semester end.</p><h3>${all.length} repeats recorded</h3>`
        : `<div class="clinical-counts"><div class="panel pad">Passed<strong>${count} / 3 minimum</strong></div><div class="panel pad">Future credit<strong>${Math.max(0, count - 3)} / 3</strong></div><div class="panel pad">Hospital passes<strong>${hci} / 1</strong></div><div class="panel pad">ISOs<strong>${iso} / 1 minimum</strong></div></div>
      <p>RAD 111 only · Record three to six distinct passes. Up to three additional passes count toward future semesters. Performance, image and overall grades must each be at least 2.0. Record all ISOs and failures separately.</p>
      ${count > 6 || hci > 1 ? '<p role="alert">Recorded passes exceed a RAD 111 limit. Check with your instructor.</p>' : ""}`) +
      `<form class="panel pad log-form"><div class="filters">
      <label>Semester<select name="term">${terms
        .slice(profile.lockedBefore ? 3 : 0)
        .map((t) => `<option>${t}</option>`)
        .join("")}</select></label>
      <label>Site<select name="site"><option value="">Unspecified</option>${Object.entries(
        sites,
      )
        .map(([id, s]) => `<option value="${esc(id)}">${esc(s.name)}</option>`)
        .join("")}</select></label>
      <label>Date<input type="date" name="date" required></label>
      ${
        repeat
          ? `<label>Body part<input name="body" maxlength="45" required></label><label>Room number<input name="room" maxlength="12" required></label>
      <label>Reason<select name="reason">${options(reasons)}</select></label>
      <label><input type="checkbox" name="signed"> Paper signature obtained</label>`
          : `<label>Procedure<select name="procedure" required><option value="">Choose procedure</option>${items
              .filter((i) => i.kind !== "Care")
              .map(
                (i) =>
                  `<option value="${i.id}">${esc(i.group)} · ${esc(i.name)}</option>`,
              )
              .join("")}</select></label>
      <label>Evaluation<select name="outcome">${options(outcomes)}</select></label>
      <label>Instructor type<select name="instructor"><option>College</option><option>Hospital</option></select></label>
      <label>Instructor initials (optional)<input name="initials" maxlength="6"></label>
      <label>Performance (optional)<input name="performance" type="number" step="0.01" min="0"></label>
      <label>Image (optional)<input name="image" type="number" step="0.01" min="0"></label>
      <label>Personal notes (optional)<input name="notes" maxlength="250"></label>
      <label>Overall grade (optional)<input name="grade" type="number" min="0" step="0.01"></label>
      <label><input type="checkbox" name="remediated"> Remediation completed if applicable</label>`
      }
      </div><button class="primary">${edit ? "Save changes" : "Add entry"}</button>${edit ? '<button type="button" id="cancel-log">Cancel</button>' : ""}<p role="alert"></p></form>
      <div class="block">${all
        .map(
          (
            r,
            i,
          ) => `<article class="panel pad"><small>${esc(term(r))} · ${esc(sites[r.site]?.name || "")}</small><strong>${esc(r.date)} · ${esc(repeat ? r.body : procedure(r.procedure)?.name)}</strong>
      <p>${esc(
        repeat
          ? "Room " +
              r.room +
              " · " +
              r.reason +
              " — " +
              reasons[r.reason] +
              " · " +
              (r.signed ? "Signed on paper" : "Signature needed")
          : [
              procedure(r.procedure)?.group,
              outcomes[r.outcome],
              r.instructor,
              r.initials,
              r.performance && "Performance " + r.performance,
              r.image && "Image " + r.image,
              r.notes,
              r.grade && "Grade " + r.grade,
              r.outcome === "failed" &&
                (r.remediated ? "Remediated" : "Remediation pending"),
            ]
              .filter(Boolean)
              .join(" · "),
      )}</p>
      ${locked(r.key) ? "Archived · read only" : `<div class="study-actions"><button data-edit="${i}">Edit</button><button data-remove="${i}">Remove</button></div>`}</article>`,
        )
        .join("")}</div>`;
    const form = body.querySelector("form");
    body.querySelector("#term").onchange = (e) => {
      filter = e.target.value;
      body.querySelector(".clinical-counts").innerHTML = new DOMParser()
        .parseFromString(grades(), "text/html")
        .querySelector(".clinical-counts").innerHTML;
    };
    if (!repeat && !edit && procedure(location.hash.split("/")[2]))
      form.elements.procedure.value = location.hash.split("/")[2];
    if (edit) {
      form.dataset.changed = "true";
      for (const el of form.elements)
        if (el.name) {
          if (el.type === "checkbox") el.checked = !!edit[el.name];
          else
            el.value = edit[el.name] || (el.name === "term" ? term(edit) : "");
        }
      form.querySelector("#cancel-log").onclick = () => draw();
      form.scrollIntoView({ block: "center" });
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      const row = Object.fromEntries(new FormData(form));
      const error = form.querySelector("[role=alert]");
      if (!repeat && row.outcome === "pass") {
        if (
          [row.grade, row.image, row.performance].some(
            (v) => v !== "" && Number(v) < 2,
          )
        )
          return (error.textContent = "Check the passing grade.");
      }
      save(edit?.key || prefix + crypto.randomUUID(), row);
      draw();
    };
    body
      .querySelectorAll("[data-edit]")
      .forEach((b) => (b.onclick = () => draw(all[b.dataset.edit])));
    body.querySelectorAll("[data-remove]").forEach(
      (b) =>
        (b.onclick = () => {
          if (confirm("Remove this personal log entry?")) {
            save(all[b.dataset.remove].key, null);
            draw();
          }
        }),
    );
  }
  draw();
}
