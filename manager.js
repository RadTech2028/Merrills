import { zipSync, strToU8 } from "./assets/zip.js";
const repo = "https://github.com/RadTech2028/Merrills";
const source = repo + "/blob/main/";
const firebase = "https://console.firebase.google.com/project/radtech-3ec05/";
const links = {
  Repository: repo,
  Website: "https://radtech2028.github.io/Merrills/",
  Deployments: repo + "/actions",
  History: repo + "/commits/main",
  Issues: repo + "/issues",
  Banks: repo + "/tree/main/data/courses",
  Questions: source + "QUESTION-FORMAT.md",
  Flashcards: source + "data/flashcards.json",
  Overrides: source + "data/card-overrides.json",
  Projections: source + "data/guides/projections.json",
  Anatomy: source + "data/anatomy.json",
  Images: repo + "/tree/main/images",
  Forms: repo + "/tree/main/forms",
  Rules: source + "firestore.rules",
  Firebase: firebase + "overview",
  Usage:
    "https://console.firebase.google.com/u/2/project/radtech-3ec05/firestore/databases/-default-/usage/prev-24h",
  Authentication: firebase + "authentication/users",
};
const json = (x) => JSON.stringify(x, null, 2);
function download(name, content) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], {
      type: name.endsWith("zip") ? "application/zip" : "application/json",
    }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function validate(list, original, kind) {
  if (!Array.isArray(list)) throw Error("Expected a JSON array");
  const old = new Map(original.map((r) => [r.id, r])),
    seen = new Set(),
    issues = [],
    changes = [];
  for (const [i, row] of list.entries()) {
    const id = row?.id;
    if (typeof id !== "string" || !id.trim()) {
      issues.push("Missing ID at row " + (i + 1));
      continue;
    }
    if (seen.has(id)) issues.push("Duplicate ID · " + id);
    seen.add(id);
    const before = old.get(id);
    const fields =
      kind === "Flashcards"
        ? ["front", "back"]
        : kind === "Questions"
          ? ["question", "answer"]
          : [];
    for (const field of fields)
      if (!String(row[field] ?? "").trim())
        issues.push("Missing " + field + " · " + id);
    if (before && row.revision !== before.revision)
      issues.push("Check revision · " + id);
    if (before && row.unit !== before.unit) issues.push("Check unit · " + id);
    if (!before || json(row) !== json(before))
      changes.push({ id, before: before || null, after: row });
  }
  return {
    issues,
    missing: [...old.keys()].filter((id) => !seen.has(id)),
    added: changes.filter((x) => !x.before).length,
    changes,
  };
}
export function manager(
  host,
  {
    owner,
    entries,
    value,
    save,
    esc,
    deck,
    questions,
    views,
    classes,
    anatomy,
    sites,
    requirements,
    photosFor,
    banks,
    loadedBanks,
    tour,
    keys,
    desktop,
    diagnostics,
    admin,
  },
) {
  if (!owner() || !host?.isConnected) return;
  const files = new Map();
  loadedBanks.forEach((rows, i) =>
    rows.forEach((q) => files.set(q.id, "data/" + banks[i])),
  );
  const guides = views.map(({ part, ...v }) => ({
    ...v,
    region: part.name,
    unit: part.region,
    media: photosFor({ ...v, part }),
  }));
  const library = {
    Flashcards: deck.map(
      ({
        id,
        course,
        chapter,
        unit,
        region,
        topic,
        deck,
        front,
        back,
        image,
        revision = 1,
      }) => ({
        id: id.split("~rev:")[0],
        revision,
        course,
        chapter,
        unit,
        region,
        topic,
        deck,
        front,
        back,
        image,
      }),
    ),
    Questions: loadedBanks.flat(),
    Projections: guides,
    Anatomy: Object.entries(anatomy).flatMap(([unit, list]) =>
      list.map((r) => ({ ...r, id: r.file, unit })),
    ),
    Classes: classes.map(([name, icon, color, units]) => ({
      id: name,
      name,
      units,
    })),
    Sites: Object.entries(sites).map(([id, s]) => ({ id, ...s })),
    Competencies: requirements,
  };
  const paths = {
    Classes: "data/classes.json",
    Projections: "data/guides/projections.json",
    Anatomy: "data/anatomy.json",
    Sites: "sites.js",
    Competencies: "data/competencies.json",
  };
  const tabs = [
    "Content & exports",
    "Health",
    "GitHub & Firebase",
    "Testing",
    "Announcements & reports",
    "Flagged content",
  ];
  host.innerHTML = `<h1>Administration</h1><div class="guide-tabs">${tabs.map((t) => `<button>${t}</button>`).join("")}</div><section class="panel pad" id="tools"></section>`;
  const panel = host.querySelector("#tools");
  const $ = (s) => panel.querySelector(s);
  function action(label, fn, parent = $(".study-actions")) {
    const b = document.createElement("button");
    b.className = "blue";
    b.textContent = label;
    b.onclick = async () => {
      if (!owner()) return;
      try {
        await fn();
      } catch (e) {
        if ($("output")) $("output").textContent = e.message;
      }
    };
    parent.append(b);
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      $("output").textContent = "Copied";
    } catch {
      show(text);
      const panel = $("pre")?.closest("details");
      if (panel) panel.open = true;
      $("output").textContent = "Select and copy the preview below.";
    }
  }
  function show(text) {
    if ($("pre")) $("pre").textContent = text;
    else $("output").textContent = text;
  }
  function page(i) {
    if (!owner()) return;
    host
      .querySelectorAll(".guide-tabs button")
      .forEach((b, k) => b.classList.toggle("selected", i === k));
    panel.innerHTML =
      '<div class="study-actions"></div><output></output><pre></pre>';
    if (i === 5) {
      const flags = entries("flag:").map((key) => ({ key, ...value(key) }));
      const rows = flags.map(({ kind, id }) => {
        const item = (kind === "card" ? deck : questions).find(
          (x) => x.id === id,
        );
        if (!item) return { kind, id, missing: true };
        if (kind === "card")
          return {
            kind,
            id,
            course: item.course,
            unit: item.unit,
            front: item.front,
            back: item.back,
          };
        return { kind, ...item };
      });
      rows.forEach((row, n) => {
        row.requestedChange = flags[n].requestedChange || "";
      });
      action("Export flagged JSON", () => download("flagged.json", json(rows)));
      action("Copy flagged JSON", () => copy(json(rows)));
      $("pre").remove();
      panel.insertAdjacentHTML(
        "beforeend",
        `<h2>Flagged content · ${rows.length}</h2>` +
          rows
            .map(
              (r, n) => `<article class="marked">
        <small>${esc([r.kind, r.course, r.unit, r.id].filter(Boolean).join(" · "))}</small>
        <h3>${esc(r.front || r.question || "No longer in this library")}</h3>
        <p>${esc(r.back || r.answer || "")}</p>
        <label class="change-note">Requested change
          <textarea data-note="${n}" rows="2" maxlength="2000" placeholder="What should change? Notes save when you leave this field."></textarea>
        </label>
        <div class="study-actions"><button class="flag" data-clear="${n}">Unflag</button>
        ${r.missing ? "" : `<a class="blue" href="#${r.kind === "card" ? "flashcards" : "practice"}/item/${encodeURIComponent(r.id)}">Open item</a>`}</div></article>`,
            )
            .join(""),
      );
      panel.querySelectorAll("[data-note]").forEach((field) => {
        const n = field.dataset.note;
        const { key } = flags[n];
        field.value = rows[n].requestedChange;
        field.oninput = () => {
          rows[n].requestedChange = field.value;
        };
        field.onchange = () => {
          if (!owner()) return;
          const current = value(key);
          if (!current || current.requestedChange === field.value) return;
          save(key, { ...current, requestedChange: field.value });
        };
      });
      panel.querySelectorAll("[data-clear]").forEach(
        (b) =>
          (b.onclick = () => {
            if (!owner()) return;
            save(flags[b.dataset.clear].key, null);
            page(5);
          }),
      );
      return;
    }
    if (i === 4) {
      const reports = document.createElement("div");
      panel.replaceChildren(reports);
      admin(reports, esc);
      return;
    }
    if (i === 3) {
      action("Replay site tour", () => tour());
      if (desktop()) action("Replay keyboard tutorial", keys);
      action("Student view", () => {
        document.body.classList.add("as-student");
        location.hash = "home";
      });
      action("Copy diagnostics", () => copy(json(diagnostics())));
      navigator.storage?.estimate().then((s) => {
        if ($("pre"))
          show(
            json({
              ...diagnostics(),
              originStorageMB: (s.usage / 1048576).toFixed(2),
            }),
          );
      });
      return;
    }
    if (i === 2) {
      panel.innerHTML =
        '<div class="overview">' +
        Object.entries(links)
          .map(
            ([name, url]) =>
              `<a class="blue" href="${url}" target="_blank" rel="noopener">${name} ↗</a>`,
          )
          .join("") +
        "</div>";
      return;
    }
    if (i === 1) {
      const audit = {};
      const flag = (label, id) => (audit[label] ??= []).push(id);
      for (const v of guides) {
        for (const field of ["purpose", "patientPositions", "evaluation"])
          if (!v[field]?.length) flag("Missing " + field, v.id);
        if (!v.media[0].length) flag("Missing positioning photo", v.id);
        if (!v.media[1].length) flag("Missing radiograph", v.id);
      }
      const ids = new Set(library.Flashcards.map((q) => q.id));
      for (const kind of ["Questions", "Flashcards"]) {
        const seen = new Map();
        for (const row of library[kind]) {
          const text = (row.front || row.question || "").trim().toLowerCase();
          if (seen.has(text))
            flag("Repeated " + kind, [seen.get(text), row.id]);
          seen.set(text, row.id);
          if (!row.unit) flag("Missing unit", row.id);
          if (!row.course) flag("Missing course", row.id);
          if (!(row.back || row.answer)) flag("Empty answer", row.id);
          if (kind === "Questions" && !ids.has(row.id))
            flag("Quiz only", row.id);
          if (kind === "Flashcards" && row.back?.length < 12)
            flag("Brief card backs (under 12 characters, informational)", row.id);
          if (/\ba[.)] .+?b[.)] /s.test(text))
            flag("Possible choice list", row.id);
        }
      }
      for (const c of classes)
        for (const [code, units] of Object.entries(c[3]))
          for (const unit of units.split(",")) {
            if (
              ![...questions, ...deck].some(
                (r) => [r.course, ...(r.relatedCourses || [])].includes("RAD " + code) && r.unit === unit,
              )
            )
              flag(
                "Units without questions or cards",
                "RAD " + code + " · " + unit,
              );
          }
      for (const [key, rows] of Object.entries(audit))
        action(key + " · " + rows.length, () => show(json(rows)));
      action("Download audit", () => download("audit.json", json(audit)));
      action("Check image paths", async () => {
        const paths = [
          ...new Set([
            ...guides.flatMap((v) => v.media.flat()),
            ...library.Anatomy.map((a) => a.file),
          ]),
        ];
        audit.broken = [];
        for (const path of paths) {
          if (!panel.isConnected || !owner() || !$("output")) return;
          $("output").textContent = "Checking " + path;
          if (
            !(
              await fetch(
                "images/" + path.split("/").map(encodeURIComponent).join("/"),
                { method: "HEAD" },
              )
            ).ok
          )
            audit.broken.push(path);
        }
        $("output").textContent = audit.broken.length + " broken paths";
        show(json(audit.broken));
      });
      return;
    }
    panel.insertAdjacentHTML(
      "afterbegin",
      `<h2>Content manager</h2><div class="library-row"><label>Library<select id="kind">${Object.keys(
        library,
      )
        .map((x) => `<option>${x}</option>`)
        .join("")}</select></label>
      <label>Search library<input type="search" id="find" placeholder="Search by text or ID"></label></div>
      <div class="library-filters">${["course", "chapter", "unit", "region", "topic", "deck"].map((k) => `<label>${k}<select data-filter="${k}"></select></label>`).join("")}
      </div><label>Preview or select one<select id="one"></select></label><p id="total"></p>`,
    );
    panel.insertAdjacentHTML(
      "beforeend",
      '<details id="bulk"><summary>Download collections</summary><div class="study-actions"></div></details><details id="templates"><summary>Templates and examples</summary><div class="study-actions"></div></details><details id="compare"><summary>Compare revised JSON</summary><p>Keep the same selection. The comparison runs locally and does not publish changes.</p><input type="file" accept=".json"><p id="diff"></p><div id="changes"></div><div class="study-actions"></div></details>',
    );
    let selection = [],
      kind,
      report;
    const fields = [...panel.querySelectorAll("[data-filter]")];
    function draw(reset = -1) {
      kind = $("#kind").value;
      let pool = library[kind];
      fields.forEach((el, j) => {
        const k = el.dataset.filter,
          prev = j > reset ? "" : el.value;
        const values = [
          ...new Set(pool.map((x) => String(x[k] ?? "")).filter(Boolean)),
        ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
        el.parentElement.hidden = !values.length;
        el.replaceChildren(
          new Option("All", ""),
          ...values.map((v) => new Option(v, v, false, v === prev)),
        );
        if (el.value) pool = pool.filter((r) => String(r[k]) === el.value);
      });
      const term = $("#find").value.toLowerCase();
      if (term) pool = pool.filter((r) => json(r).toLowerCase().includes(term));
      const one = $("#one");
      if (reset <= fields.length)
        one.replaceChildren(
          new Option("All matching items", ""),
          ...pool.map(
            (r, n) =>
              new Option(
                (r.front || r.question || r.name || r.caption || r.id).slice(
                  0,
                  100,
                ),
                String(n),
              ),
          ),
        );
      selection = one.value ? [pool[+one.value]] : pool;
      const first = selection[0];
      const path =
        paths[kind] ||
        files.get(first?.id) ||
        (first?.region ? paths.Projections : "data/flashcards.json");
      $("#total").innerHTML =
        selection.length +
        ` selected <a target="_blank" rel="noopener" class="blue" href="${source + path}">Open first source ↗</a>`;
      show(json(selection.slice(0, 1)));
      report = null;
      $("#changes").replaceChildren();
      $("#diff").textContent = "";
      $("output").textContent = "";
    }
    fields.forEach((el, i) => (el.onchange = () => draw(i)));
    $("#kind").onchange = () => {
      $("#find").value = "";
      draw();
    };
    $("#find").oninput = () => draw(fields.length);
    $("#one").onchange = () => draw(fields.length + 1);
    draw();
    const preview=document.createElement("details");
    preview.innerHTML="<summary>JSON preview</summary>";
    $("pre").before(preview);
    preview.append($("pre"));
    action("Preview",()=>{show(json(selection));preview.open=true;});
    action("Copy JSON", () => copy(json(selection)));
    action("Download JSON", () => download(kind + ".json", json(selection)));
    action("Copy AI instructions", () =>
      copy(
        `Review these ${selection.length} ${kind} for ${
          fields
            .map((f) => f.value)
            .filter(Boolean)
            .join(" / ") || "all sections"
        }. Improve accuracy and clarity. Preserve each ID, revision, organization and JSON structure. Return only the complete JSON array. Keep flashcards concise with one answer, no choices, citations or separate explanation. Flag uncertainties separately instead of guessing.`,
      ),
    );
    action("Copy schema example", () => copy(json(selection.slice(0, 1))),$("#templates div"));
    action("Blank template", () =>
      download(
        kind + "-template.json",
        json([
          Object.fromEntries(
            Object.entries(selection[0] || library[kind][0]).map(([k, v]) => [
              k,
              k === "revision"
                ? 1
                : Array.isArray(v)
                  ? []
                  : typeof v === "object"
                    ? {}
                    : "",
            ]),
          ),
        ]),
      ),
    $("#templates div"));
    for (const group of [
      "Flashcards",
      "Questions",
      "Projections",
      "Everything",
    ])
      action(group + " ZIP", () => {
        const entries = {};
        for (const [key, list] of Object.entries(library)) {
          if (group !== "Everything" && group !== key) continue;
          const by = new Map();
          for (const r of list) {
            const part = r.course || r.unit || "all";
            if (!by.has(part)) by.set(part, []);
            by.get(part).push(r);
          }
          let n = 0;
          for (const [part, rows] of by)
            entries[
              key +
                "/" +
                ++n +
                "-" +
                part.replace(/[^a-z0-9-]/gi, "_") +
                ".json"
            ] = strToU8(json(rows));
        }
        download(group + ".zip", zipSync(entries));
      },$("#bulk div"));
    action("Download comparison", () => {
      if (!report) throw Error("Compare a file first");
      download("changes.json", json(report));
    },$("#compare .study-actions"));
    $("input[type=file]").onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      report = null;
      try {
        const list = JSON.parse(await file.text());
        report = validate(list, selection, kind);
        $("#diff").textContent =
          `${report.changes.length - report.added} edited · ${report.added} new · ${report.missing.length} missing · ${report.issues.length} issues`;
        $("#changes").textContent = json(report);
      } catch (error) {
        $("#diff").textContent = error.message;
        $("#changes").textContent = "";
      }
      e.target.value = "";
    };
  }
  host
    .querySelectorAll(".guide-tabs button")
    .forEach((b, i) => (b.onclick = () => page(i)));
  page(0);
}
