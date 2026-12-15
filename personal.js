import { terms, termIndex } from "./learning.js?v=22";
export function local(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function keep(key, v) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
export function bookmark(host, item, kind, value, save) {
  const key = "star:" + kind + ":" + item.id;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "save-item";
  function update() {
    const on = !!value(key);
    b.setAttribute("aria-pressed", String(on));
    b.textContent = on ? "Bookmarked" : "Bookmark";
  }
  b.onclick = () => {
    save(key, !value(key));
    update();
  };
  update();
  host.prepend(b);
}
export function bookmarks(
  main,
  { views, choices, deck, entries, esc, guideRow },
) {
  const library = new Map();
  for (const v of views)
    library.set(v.id, {
      type: "Projection",
      course: "RAD 105",
      region: v.part.region,
      label: v.part.name + " · " + v.name,
      v,
    });
  for (const [kind, pool] of [
    ["question", choices],
    ["card", deck],
  ])
    for (const q of pool) {
      const projection = q.region && views.find((v) => v.id === q.id);
      library.set(kind + ":" + q.id, {
        type: kind === "card" ? "Flashcard" : "Question",
        course: q.course,
        region: projection?.part.region || q.unit,
        label: q.front || q.question,
        path:
          (kind === "card" ? "flashcards" : "practice") +
          "/item/" +
          encodeURIComponent(q.id),
      });
    }
  const saved = entries("star:")
    .map((k) => library.get(k.slice(5)))
    .filter(Boolean);
  const filters = ["course", "region", "type"];
  main.innerHTML = `<h1>Bookmarks</h1><div class="filters saved-filters"><label>Search<input type="search" placeholder="Find a bookmark"></label>${filters
    .map(
      (key, i) =>
        `<label>${["Class", "Region or unit", "Type"][i]}<select><option value="">All</option>${[
          ...new Set(saved.map((x) => x[key]).filter(Boolean)),
        ]
          .sort()
          .map((x) => `<option>${esc(x)}</option>`)
          .join("")}</select></label>`,
    )
    .join(
      "",
    )}<label>Sort<select><option>Newest first</option><option>A–Z</option></select></label></div><div id="saved-items"></div>`;
  const fields = main.querySelector(".saved-filters");
  function draw() {
    const [search, ...selects] = fields.querySelectorAll("input,select");
    const rows = saved.filter(
      (x) =>
        [x.label, x.course, x.region]
          .join(" ")
          .toLowerCase()
          .includes(search.value.toLowerCase().trim()) &&
        filters.every(
          (key, i) => !selects[i].value || selects[i].value === x[key],
        ),
    );
    if (selects[3].selectedIndex)
      rows.sort((a, b) => a.label.localeCompare(b.label));
    main.querySelector("#saved-items").innerHTML =
      rows
        .map((x) =>
          x.v
            ? guideRow(x.v, "Projection · " + x.v.name)
            : `<a class="item" href="#${x.path}"><div><small>${esc(x.type + " · " + x.course)}</small>${esc(x.label)}</div></a>`,
        )
        .join("") ||
      (saved.length
        ? "No matching bookmarks."
        : "Bookmark a projection, question or flashcard to see it here.");
  }
  fields.oninput = draw;
  draw();
}
export function dashboard({ host, classes, profile, account, icon, render }) {
  const override = "semester:" + account;
  const selected = local(override, null);
  const index =
    Number.isInteger(selected) && terms[selected]
      ? selected
      : termIndex(profile);
  const codes = classes.flatMap((c) => Object.keys(c[3]));
  function card(code, compact = false) {
    const c = classes.find((c) => code in c[3]);
    const level = Object.keys(c[3]).indexOf(code);
    const name =
      (c[0] === "Clinical Practicum" ? "Clinical Practice" : c[0]) +
      (Object.keys(c[3]).length > 1
        ? " " + ["I", "II", "III", "IV", "V"][level]
        : "");
    return `<a class="course" href="#classes/${code}/level">${compact ? "" : `<span style="--accent:${c[2]}">${icon(c[1])}</span>`}<div><small>RAD ${code}</small>${name}</div></a>`;
  }
  const current = terms[index]?.[1] || [];
  const past = terms.slice(0, Math.max(index, 0)).flatMap((t) => t[1]);
  const future = codes.filter((x) => !past.includes(x) && !current.includes(x));
  const group = (label, items) =>
    items.length
      ? `<details><summary>${label} · ${items.length}</summary><div class="cards">${items.map((x) => card(x, true)).join("")}</div></details>`
      : "";
  host.innerHTML = `<div class="row term-heading"><h2>${terms[index]?.[0] || "Classes"}</h2><select aria-label="Current semester">${["Automatic", ...terms.map((t) => t[0])].map((t, i) => `<option value="${i - 1}" ${i - 1 === selected ? "selected" : ""}>${t}</option>`).join("")}</select></div>
 <div class="cards ${index < 0 ? "" : "current"}">${index < 0 ? classes.map((c) => `<a class="course" href="#classes/${Object.keys(c[3])[0]}"><span style="--accent:${c[2]}">${icon(c[1])}</span><div>${c[0]}<small>RAD ${Object.keys(c[3]).join(" / ")}</small></div></a>`).join("") : current.map((x) => card(x)).join("")}</div>
 ${index < 0 ? "" : group("Previous classes", past) + group("Upcoming classes", future)}
`;
  host.querySelector(".term-heading select").onchange = (e) => {
    if (keep(override, +e.target.value)) render();
    else alert("Browser storage unavailable.");
  };
}
