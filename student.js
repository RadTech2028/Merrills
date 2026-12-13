const primary = [
  "Garnet Middletown",
  "Garnet Catskill",
  "St. Luke",
  "Bon Secours",
];
const offsite = ["CR Monroe", "Lenox Hill Monroe", "CR Newburgh", "VA", "POB"];
export const colors = {
  Blue: "#81bdff",
  Violet: "#bc9fff",
  Rose: "#ffa2b3",
  Amber: "#ffd18a",
};
export function locations(profile, esc) {
  const rows = (profile.rotations || []).filter((r) => r.primary || r.offsite);
  return rows.length
    ? rows
        .map(
          (r) =>
            `<div class="item"><div>${esc(r.primary || "No primary selected")}<small>${esc(r.term)}${r.offsite ? " · Off-site — " + esc(r.offsite) : ""}</small></div></div>`,
        )
        .join("")
    : '<a class="item blue" href="#profile">Add clinical assignments</a>';
}
export function profileForm(host, profile, esc, commit) {
  const options = (list, current) =>
    list
      .map(
        (x) => `<option ${x === current ? "selected" : ""}>${esc(x)}</option>`,
      )
      .join("");
  host.innerHTML = `<h1>Your profile</h1><p>SUNY Orange · Radiologic Technology</p><form class="profile panel pad">
 <div class="row"><label>Display name<input name="display" required maxlength="42" autocomplete="name" value="${esc(profile.name)}"></label>
 <label>Graduation year<input type="number" min="2000" max="2100" placeholder="YYYY" name="year" value="${esc(profile.year)}"></label></div>
 <div class="row"><label>Daily question goal<input name="goal" type="number" min="1" max="500" required value="${profile.goal || 10}"></label>
 <label>Banner color<select name="color">${options(Object.keys(colors), profile.color)}</select></label></div>
 <label>Profile photo<input type="file" accept="image/*" name="photo"></label>
 <label><input type="checkbox" name="initials" ${profile.initials ? "checked" : ""}> Use initials instead</label>
 <h3>Clinical assignments · optional</h3><div id="rotations"></div>
 <button type="button" id="add" class="blue">+ Add rotation</button>
 <p role="alert"></p>
 <button class="primary">Save profile</button></form>`;
  const form = host.querySelector("form");
  function add(r = {}) {
    const row = document.createElement("div");
    row.className = "rotation";
    row.innerHTML = `<label>Rotation<select name="term">${options(["Clinical I", "Clinical II", "Clinical III", "Clinical IV", "Clinical V"], r.term)}</select></label><label>Primary site<select name="primary"><option value="">Unassigned</option>${options(primary, r.primary)}</select></label><label>Off-site<select name="offsite"><option value="">Unassigned</option>${options(offsite, r.offsite)}</select></label><button type="button" aria-label="Remove rotation">Remove</button>`;
    row.querySelector("button").onclick = () => row.remove();
    form.querySelector("#rotations").append(row);
  }
  if (profile.rotations?.length) profile.rotations.forEach(add);
  else add();
  form.querySelector("#add").onclick = () => add();
  form.onsubmit = async (e) => {
    e.preventDefault();
    const fields = form.elements;
    const error = form.querySelector("[role=alert]");
    if (!fields.display.value.trim()) {
      error.textContent = "Enter a display name.";
      return;
    }
    const rotations = Array.from(form.querySelectorAll(".rotation"), (row) =>
      Object.fromEntries(
        Array.from(row.querySelectorAll("select"), (s) => [s.name, s.value]),
      ),
    ).filter((r) => r.primary || r.offsite);
    const file = fields.photo.files[0];
    let picture = profile.picture || null;
    try {
      if (file) {
        const image = await createImageBitmap(file);
        const size = Math.min(image.width, image.height);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 160;
        canvas
          .getContext("2d")
          .drawImage(
            image,
            (image.width - size) / 2,
            (image.height - size) / 2,
            size,
            size,
            0,
            0,
            160,
            160,
          );
        image.close();
        picture = canvas.toDataURL("image/jpeg", 0.84);
      }
      if (host.contains(form))
        commit({
          name: fields.display.value.trim(),
          year: fields.year.value,
          goal: Number(fields.goal.value),
          color: fields.color.value,
          initials: fields.initials.checked && !file,
          picture,
          rotations,
        });
    } catch {
      error.textContent =
        "Could not save. Try a smaller JPEG or PNG and check browser storage.";
    }
  };
}
export function clinical(host, profile, entries, value, save, esc) {
  function draw() {
    const keys = entries("comp:");
    host.innerHTML = `<h1>Clinical</h1><div class="panel pad"><div class="row"><h2>My sites</h2><a class="blue" href="#profile">Edit assignments</a></div>${locations(profile, esc)}</div>
 <div class="panel pad block"><h2>Competency checklist</h2><p>Personal tracking only. Use procedure names without patient details. Your program verifies completion.</p><p>August 2026 handbook §13.11 · Cumulative minimums for Clinical I–IV are 3, 16, 26 and 39. Complete remaining requirements in Clinical V. Use your Program Requirement Sheet for procedure categories.</p>
 <form class="row"><input name="procedure" required maxlength="100" aria-label="Procedure" placeholder="Procedure name"><select name="kind" aria-label="Category"><option>Mandatory</option><option>Elective</option><option>Other</option></select><button class="primary">Add</button></form>
 <div id="checks"></div></div>`;
    const form = host.querySelector("form");
    form.onsubmit = (e) => {
      e.preventDefault();
      const name = form.elements.procedure.value.trim();
      if (!name) return;
      save("comp:" + crypto.randomUUID(), {
        name,
        kind: form.elements.kind.value,
        done: false,
      });
      draw();
    };
    for (const kind of ["Mandatory", "Elective", "Other"]) {
      const items = keys
        .filter((k) => value(k).kind === kind)
        .sort((a, b) => value(a).name.localeCompare(value(b).name));
      if (!items.length) continue;
      const section = document.createElement("section");
      section.innerHTML = `<h3>${kind} · ${items.filter((k) => value(k).done).length} / ${items.length}</h3>`;
      for (const id of items) {
        const item = value(id);
        const row = document.createElement("div");
        row.className = "row";
        row.innerHTML = `<label class="item"><input type="checkbox" ${item.done ? "checked" : ""}>${esc(item.name)}</label><button>Remove</button>`;
        row.querySelector("input").onchange = (e) => {
          save(id, { ...item, done: e.target.checked });
          draw();
        };
        row.querySelector("button").onclick = () => {
          if (confirm("Remove this checklist entry?")) {
            save(id, null);
            draw();
          }
        };
        section.append(row);
      }
      host.querySelector("#checks").append(section);
    }
  }
  draw();
}
