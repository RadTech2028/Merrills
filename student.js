import sites from "./sites.js";
const primary = Object.keys(sites).filter((name) => !sites[name].offsite);
const offsite = Object.keys(sites).filter((name) => sites[name].offsite);
export { sites };
export const colors = {
  Blue: "#81bdff",
  Violet: "#bc9fff",
  Rose: "#ffa2b3",
  Amber: "#ffd18a",
};
export function locations(profile, esc) {
  function card(name, role) {
    if (!name || !Object.hasOwn(sites, name)) return "";
    const site = sites[name];
    const destination =
      site.destination || site.address || (site.town && site.name + ", " + site.town);
    const directions = destination
      ? `<a class="blue" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}"><svg aria-hidden="true"><use href="assets/icons.svg#navigation"/></svg> Directions</a>`
      : "<small>Location pending</small>";
    return `<article class="site panel"><div class="facility">${site.photo ? `<img src="${esc(site.photo)}" alt="">` : '<svg aria-hidden="true"><use href="assets/icons.svg#hospital"/></svg>'}<b>${role}</b><h3>${esc(site.name)}</h3></div>
  <div class="site-actions"><small>${esc(site.address || site.town)}</small>${site.note ? `<small>${esc(site.note)}</small>` : ""}${directions}<a class="routine" href="#routines/${encodeURIComponent(name)}">Routine projections <svg aria-hidden="true"><use href="assets/icons.svg#chevron-right"/></svg></a></div></article>`;
  }
  const rows = (profile.rotations || []).filter((r) => r.primary || r.offsite);
  const current=rows.length
    ? rows
        .map(
          (r) =>
            `<section class="assignment"><small>${esc(r.term)}</small>${card(r.primary, "Primary site")}${card(r.offsite, "Off-site")}</section>`,
        )
        .join("")
    : '<a class="item blue" href="#edit">Add clinical assignments</a>';
  return current+(profile.oldSites?.length?`<details class="archived"><summary>Junior sites · archived</summary>${locations({rotations:profile.oldSites},esc)}</details>`:"");
}
async function resize(file, width, height) {
  const image = await createImageBitmap(file);
  try {
    const scale = Math.max(width / image.width, height / image.height);
    const w = width / scale,
      h = height / scale;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas
      .getContext("2d")
      .drawImage(
        image,
        (image.width - w) / 2,
        (image.height - h) / 2,
        w,
        h,
        0,
        0,
        width,
        height,
      );
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    image.close();
  }
}
export function profileForm(host, profile, esc, commit) {
  const options = (list, current) =>
    list
      .map(
        (x) => `<option value="${esc(x)}" ${x === current ? "selected" : ""}>${esc(x === "POB" ? "Garnet Middletown · POB (Outpatient Building)" : x)}</option>`,
      )
      .join("");
  host.innerHTML = `<h1>${profile.setup ? "Set up your profile" : "Edit profile"}</h1><p>SUNY Orange · Radiologic Technology</p><form class="profile panel pad">
 <div class="row"><label>Display name<input name="display" required maxlength="42" autocomplete="name" value="${esc(profile.name)}"></label>
 <label>Graduation year<input type="number" min="2000" max="2100" placeholder="YYYY" name="year" value="${esc(profile.year)}"></label></div>
 <div class="row"><label>Daily question goal<input name="goal" type="number" min="1" max="500" required value="${profile.goal || 10}"></label>
 <label>Banner color<select name="color">${options(Object.keys(colors), profile.color)}</select></label></div>
 <label>Program year<select name="stage">${options(profile.lockedBefore?["Senior"]:["Choose year", "Junior", "Senior"], profile.stage)}</select></label>
 <div class="uploads"><label>Profile photo · optional<input type="file" accept="image/*" name="photo"><img alt="Profile preview" hidden></label>
 <label>Banner image · optional<input type="file" accept="image/*" name="cover"><img alt="Banner preview" hidden></label></div>
 ${profile.cover ? '<label><input type="checkbox" name="resetCover"> Use default banner</label>' : ""}
 <label><input type="checkbox" name="initials" ${profile.initials ? "checked" : ""}> Use initials instead</label>
 <h3>Clinical assignments · optional</h3><div id="rotations"></div>
 <button type="button" id="add" class="blue">+ Add rotation</button>
 <p role="alert"></p>
 <button class="primary">Save profile</button></form>`;
  const form = host.querySelector("form");
  for (const input of form.querySelectorAll("input[type=file]")) {
    const preview = input.nextElementSibling;
    const existing = input.name === "photo" ? profile.picture : profile.cover;
    if (existing) {
      preview.src = existing;
      preview.hidden = false;
    }
    input.onchange = () => {
      if (preview.src.startsWith("blob:")) URL.revokeObjectURL(preview.src);
      const file = input.files[0];
      preview.src = file ? URL.createObjectURL(file) : existing || "";
      preview.hidden = !file && !existing;
      if (file && input.name === "cover" && form.elements.resetCover)
        form.elements.resetCover.checked = false;
    };
    preview.onload = () => {
      if (preview.src.startsWith("blob:")) URL.revokeObjectURL(preview.src);
    };
  }
  function add(r = {}) {
    const row = document.createElement("div");
    row.className = "rotation";
    row.innerHTML = `<label>Rotation<select name="term">${options(profile.lockedBefore?["Clinical IV","Clinical V"]:["Clinical I", "Clinical II", "Clinical III", "Clinical IV", "Clinical V"], r.term)}</select></label><label>Primary site<select name="primary"><option value="">Unassigned</option>${options(primary, r.primary)}</select></label><label>Off-site<select name="offsite"><option value="">Unassigned</option>${options(offsite, r.offsite)}</select></label><button type="button" aria-label="Remove rotation">Remove</button>`;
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
    const submit = form.querySelector(".primary");
    submit.disabled = true;
    try {
      const picture = file
        ? await resize(file, 200, 200)
        : profile.picture || null;
      const cover = fields.resetCover?.checked
        ? null
        : fields.cover.files[0]
          ? await resize(fields.cover.files[0], 1200, 360)
          : profile.cover || null;
      if ((picture?.length || 0) + (cover?.length || 0) > 900000)
        throw Error("Image size");
      if (host.contains(form))
        commit({
          name: fields.display.value.trim(),
          year: fields.year.value,
          goal: Number(fields.goal.value),
          color: fields.color.value,
          initials: fields.initials.checked && !file,
          picture,
          cover,
          stage: fields.stage.value,
          rotations,
        });
    } catch {
      error.textContent =
        "Could not save. Try a smaller JPEG or PNG and check browser storage.";
    } finally {
      submit.disabled = false;
    }
  };
}
export function clinical(host, profile, entries, value, save, esc, locked) {
  function draw() {
    const keys = entries("comp:");
    host.innerHTML = `<div class="panel pad"><div class="row"><h2>My sites</h2><a class="blue" href="#edit">Edit assignments</a></div>${locations(profile, esc)}</div>
 <div class="panel pad block"><h2>Custom checklist</h2><p>Personal tracking only. Use procedure names without patient details. Your program verifies completion.</p><p>August 2026 handbook §13.11 · Cumulative minimums for Clinical I–IV are 3, 16, 26 and 39. Complete remaining requirements in Clinical V. Use your Program Requirement Sheet for procedure categories.</p>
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
        if(locked(id))row.querySelectorAll("input,button").forEach(el=>el.disabled=true);
        section.append(row);
      }
      host.querySelector("#checks").append(section);
    }
  }
  draw();
}
