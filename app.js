import { records, save, user, login, logout, sync } from "./account.js";
import { quiz } from "./quiz.js";
const $ = (selector) => document.querySelector(selector);
const main = $("main"),
  dialog = $("dialog"),
  search = $("#search");
const icon = (name) =>
  `<svg aria-hidden="true"><use href="assets/icons.svg#${name}"/></svg>`;
const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const value = (id) => records[id]?.value;
const entries = (prefix) =>
  Object.keys(records)
    .filter((k) => k.startsWith(prefix) && value(k))
    .sort((a, b) => records[b].time - records[a].time);
const routes = {
  home: ["house", "Home"],
  classes: ["layers", "Classes"],
  guides: ["book-open", "Study Guides"],
  practice: ["target", "Practice Questions"],
  exams: ["clipboard-check", "Exams"],
  progress: ["chart-no-axes-column", "Progress"],
  bookmarks: ["bookmark", "Bookmarks"],
};
const json = async (path) => {
  const res = await fetch("data/" + path);
  if (!res.ok) throw Error(path);
  return res.json();
};
const [classes, { parts }, media, banks] = await Promise.all(
  ["classes.json", "guides/projections.json", "media.json", "banks.json"].map(
    json,
  ),
).catch((error) => {
  main.textContent = "Library unavailable. Reload to retry.";
  throw error;
});
const questions = (await Promise.all(banks.map(json))).flat();
const groups = {
  "Upper extremity": parts.slice(0, 9),
  "Shoulder girdle": parts.slice(9, 13),
  "Lower extremity": parts.slice(13, 23),
  "Hip and pelvis": parts.slice(23),
};
const views = parts.flatMap((part) =>
  part.views.map((view) => ({ ...view, part, id: part.id + "/" + view.id })),
);
const find = (id) => views.find((v) => v.id === id);
const first = "elbow/lateral";
const last = () => find(entries("visit:")[0]?.slice(6)) || find(first);
const title = (v) => esc(v.part.name + " · " + v.name);
const link = (url, label) =>
  `<a class="blue" href="#${url}">${label}${icon("arrow-right")}</a>`;
const button = (id, label) => `<button id="${id}">${label}</button>`;
const codes = (c) => Object.keys(c[3]);
const alias = (c) =>
  c === classes[1] ? "PRE · Principles of Radiographic Exposure" : c[0];
const courseName = (c, i) =>
  ["Positioning", "PRE", "Patient Care", null, null, null, "Clinical"][
    classes.indexOf(c)
  ] || c[0];
const level = (c, i) =>
  courseName(c, i) +
  (codes(c).length > 1 ? " " + ["I", "II", "III", "IV", "V"][i] : "");
function cards(list) {
  return `<div class="cards">${list.map((c) => `<a class="course" href="#classes/${codes(c)[0]}"><span style="--accent:${c[2]}">${icon(c[1])}</span><div>${c[0]}<small>RAD ${codes(c).join(" / ")}</small></div></a>`).join("")}</div>`;
}
function modal(html) {
  $("#content").innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
$("#close").onclick = () => dialog.close();
function theme(light) {
  document.body.classList.toggle("light", light);
  $("#theme").innerHTML = icon(light ? "moon" : "sun");
  localStorage.setItem("theme", light ? "light" : "dark");
}
theme(localStorage.getItem("theme") === "light");
$("#theme").onclick = () => theme(!document.body.classList.contains("light"));
function setMenu(open) {
  document.body.classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", String(open));
  $("#menu").innerHTML = icon(open ? "x" : "menu");
}
setMenu(false);
$("#menu").onclick = () => setMenu(!document.body.classList.contains("open"));
matchMedia("(max-width: 910px)").addEventListener("change", () =>
  setMenu(false),
);
search.onfocus = () => setMenu(false);
$(".search").insertAdjacentHTML("afterbegin", icon("search"));
let status = "Saved on this device";
window.addEventListener("sync-status", (e) => {
  status = e.detail;
  if ($("#status")) $("#status").textContent = status;
});
function account() {
  setMenu(false);
  modal(
    `<h2>${esc(user()?.name || "Your account")}</h2><p id="status">${esc(status)}</p>${user() ? button("sync", "Sync now") + button("logout", "Sign out") : '<p>Sign in to save progress across devices. Guest activity stays separate on this browser.</p><div id="google" role="status"></div><p>Having trouble returning from Google? Open this page directly in Safari or Chrome, then try again.</p> <button id="retry-login">Restart sign-in</button>'}<p><a class="blue" href="privacy.html">Privacy & storage</a></p>`,
  );
  if (user()) {
    $("#sync").onclick = sync;
    $("#logout").onclick = logout;
  } else {
    const host = $("#google");
    const start = () =>
      login(host, () => {
        if ($("#google")) dialog.close();
        search.value = "";
        render();
      });
    $("#retry-login").onclick = start;
    start();
  }
}
$("#account").onclick = account;
window.addEventListener("pageshow", (event) => {
  if (event.persisted && dialog.open && $("#google")) account();
});
function guideRow(v, caption) {
  const image = media[v.id]?.findLast(Boolean);
  return `<a class="item" href="#guides/${v.id}">${image ? `<img src="images/${esc(image)}" alt="">` : icon("book-open")}<div>${esc(v.part.name)}<small>${esc(caption || v.name)}</small></div>${icon("chevron-right")}</a>`;
}
function stats() {
  const days = new Set(
    Object.entries(records)
      .filter(([key, r]) => r.value && /^(visit|answer|read|day):/.test(key))
      .map(([, r]) => new Date(r.time).toDateString()),
  );
  let streak = 0;
  const day = new Date();
  if (!days.has(day.toDateString())) day.setDate(day.getDate() - 1);
  while (days.has(day.toDateString())) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  const attempts = entries("answer:");
  const accuracy = attempts.length
    ? Math.round(
        (100 * attempts.filter((id) => value(id).correct).length) /
          attempts.length,
      ) + "%"
    : "—";
  return `<div class="stats panel">${[
    ["flame", streak, "Day streak"],
    ["target", accuracy, "Accuracy"],
    ["book-open", entries("read:").length, "Reviewed"],
  ]
    .map(([i, n, l]) => `<div>${icon(i)}<b>${n}</b><small>${l}</small></div>`)
    .join("")}</div>`;
}
function progress(list = parts) {
  return list
    .map((p) => {
      const count = p.views.filter((v) =>
        value("read:" + p.id + "/" + v.id),
      ).length;
      return `<a class="meter" href="#guides/${p.id}/${p.views[0].id}">${esc(p.name)}<small>${count} / ${p.views.length}</small><progress value="${count}" max="${p.views.length}"></progress></a>`;
    })
    .join("");
}
function side() {
  const recent = entries("visit:")
    .map((k) => find(k.slice(6)))
    .filter(Boolean);
  return `<aside><h2>${user() ? `Welcome back, ${esc(user().name?.split(" ")[0] || "student")}` : "Your progress"}</h2>${stats()}
 <h3>${recent.length ? "Continue studying" : "Start studying"}</h3><div class="panel">${guideRow(last())}</div>
 <h3>${recent.length ? "Recently studied" : "Explore projections"}</h3><div class="panel">${(recent.length
   ? recent.slice(0, 5)
   : [
       "hand/fan-lateral",
       "shoulder/ap-internal-rotation",
       "knee/pa",
       "hip/ap",
     ].map(find)
 )
   .filter(Boolean)
   .map((v) => guideRow(v))
   .join("")}</div>
 <div class="row"><h3>Guide progress</h3>${link("progress", "View all")}</div>
 <div class="panel pad">${progress([last().part, ...parts.filter((p) => p !== last().part)].slice(0, 3))}</div></aside>`;
}
const option = (id, name, selected) =>
  `<option value="${esc(id)}" ${selected ? "selected" : ""}>${esc(name)}</option>`;
const field = (name, lines) =>
  lines?.length
    ? `<section><strong>${name}</strong>${[lines]
        .flat()
        .map((t) => `<div>${esc(t)}</div>`)
        .join("")}</section>`
    : "";
function guide(v, full) {
  const files = media[v.id] || [];
  const idx = views.indexOf(v);
  const saved = value("star:" + v.id),
    read = value("read:" + v.id);
  return `<div class="row"><h2>${full ? "Radiographic Positioning" : "Study guide"}</h2>${full ? link("home", "Home") : link("guides/" + v.id, "Open full guide")}</div>
 <div class="panel guide"><div class="row"><h3>${icon("book-open")} Radiographic Positioning</h3>
 <button id="star" aria-label="Bookmark projection" aria-pressed="${!!saved}">${icon("bookmark")}</button></div>
 <div class="filters"><label>Region<select id="region">${parts.map((p) => option(p.id, p.name, p === v.part)).join("")}</select></label>
 <label>Projection<select id="projection">${v.part.views.map((x) => option(v.part.id + "/" + x.id, x.name, x.name === v.name)).join("")}</select></label></div>
 <div class="photos">${files.map((file, i) => (file ? `<button data-photo="${esc(file)}"><img alt="${title(v)}" src="images/${esc(file)}"><span>${i ? "Radiograph" : "Patient position"}</span>${icon("expand")}</button>` : "")).join("")}</div>
 <div class="notes">${field("Central ray", [v.cr.angle + " · " + v.cr.target, ...v.cr.notes])}${field("Positioning", v.position)}${field("Evaluation criteria", v.evaluation)}
 ${full ? field("Key points", v.key) + field("Purpose", v.purpose) + field("Image receptor", v.ir) + field("Collimation", v.collimation) + field("SID", v.sid) + field("Respiration", v.respiration) + field("Precautions", v.precautions) + field("Merrill’s Atlas · PDF pages", v.sourcePages.join(", ")) : ""}</div>
 <div class="row controls"><a href="#guides/${views.at(idx - 1).id}" aria-label="Previous projection">${icon("chevron-left")} Previous</a>${button("read", icon("check") + (read ? "Reviewed" : "Mark reviewed"))}<a href="#guides/${views[(idx + 1) % views.length].id}">Next ${icon("chevron-right")}</a></div></div>`;
}
function bind(v, full) {
  function choose(id) {
    if (full) location.hash = "guides/" + id;
    else {
      save("visit:" + id, true);
      render();
    }
  }
  $("#region").onchange = (e) =>
    choose(views.find((x) => x.part.id === e.target.value).id);
  $("#projection").onchange = (e) => choose(e.target.value);
  $("#star").onclick = () => {
    save("star:" + v.id, !value("star:" + v.id));
    render();
  };
  $("#read").onclick = () => {
    save("visit:" + v.id, true);
    save("read:" + v.id, !value("read:" + v.id));
    render();
  };
  document
    .querySelectorAll("[data-photo]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          modal(
            `<h3>${title(v)}</h3><img class="large" src="images/${esc(b.dataset.photo)}" alt="${title(v)}">`,
          )),
    );
}
function course(c) {
  return (
    link("classes", "All classes") +
    `<h1>${alias(c)}</h1>` +
    codes(c)
      .map(
        (code, i) =>
          `<div class="panel pad block"><h2>${level(c, i)} · RAD ${code}</h2><p>${["101", "103", "105", "107"].includes(code) ? "Fall 2026 topics" : "Course overview · syllabus pending"}</p>${c[3][
            code
          ]
            .split(",")
            .map(
              (unit) =>
                `<a class="item" href="#${code === "105" && groups[unit] ? "topics" : "practice"}/${code}/${encodeURIComponent(unit)}">${unit}${icon("chevron-right")}</a>`,
            )
            .join(
              "",
            )}${code === "105" ? link("guides", "Study positioning guides") : ""}${link("practice/" + code, "Practice all topics")}</div>`,
      )
      .join("")
  );
}
function render() {
  const [page = "home", code, unit] = location.hash.slice(1).split("/");
  const route =
    page === "topics" ? "classes" : Object.hasOwn(routes, page) ? page : "home";
  const q = search.value.trim().toLowerCase();
  const matches = (text) => text.toLowerCase().includes(q);
  $("nav").innerHTML =
    Object.entries(routes)
      .map(
        ([id, [i, label]]) =>
          `<a class="${route === id && !q ? "active" : ""}" href="#${id}">${icon(i)}${label}</a>`,
      )
      .join("") +
    `<div class="foot">${button("settings", icon("settings") + "Account settings")}<small>SUNY Orange<br>Radiologic Technology</small></div>`;
  $("#settings").onclick = account;
  $("#account").setAttribute("aria-label", user()?.name || "Sign in");
  $("#account").innerHTML =
    (user()?.picture?.startsWith("https://")
      ? `<img src="${esc(user().picture)}" alt="">`
      : icon("circle-user-round")) +
    `<span>${esc(user()?.name || "Sign in")}</span>`;
  main.className = "";
  if (q) {
    const found = classes.filter((c) =>
      matches(
        alias(c) +
          JSON.stringify(c[3]) +
          codes(c)
            .map((id, i) => "RAD " + id + " " + level(c, i))
            .join(" "),
      ),
    );
    const results = views.filter((v) =>
      matches(v.part.name + " " + v.name + " " + v.part.region),
    );
    main.innerHTML =
      "<h1>Search results</h1>" +
      cards(found) +
      results.map((v) => guideRow(v)).join("") +
      (!found.length && !results.length
        ? "<p>No matches. Try a region or course code.</p>"
        : "");
    return;
  }
  if (route === "home") {
    main.className = "dashboard";
    main.innerHTML =
      `<div class="center"><div class="row"><h2>Classes</h2>${link("classes", "View all classes")}</div>${cards(classes.slice(0, 6))}${guide(last(), false)}</div>` +
      side();
    bind(last(), false);
  } else if (route === "classes") {
    const c = classes.find((c) => codes(c).includes(code));
    const topic = decodeURIComponent(unit || "");
    if (page === "topics" && Object.hasOwn(groups, topic)) {
      main.innerHTML =
        link("classes/105", "Positioning I") +
        "<h1>" +
        esc(topic) +
        "</h1>" +
        groups[topic]
          .map((p) =>
            guideRow(
              find(p.id + "/" + p.views[0].id),
              p.views.length + " projections",
            ),
          )
          .join("") +
        link("practice/105/" + unit, "Practice this unit");
      return;
    }
    main.innerHTML = c ? course(c) : "<h1>Classes</h1>" + cards(classes);
  } else if (route === "guides") {
    const v = find(code + "/" + unit) || last();
    if (
      !value("visit:" + v.id) ||
      last() !== v ||
      new Date(records["visit:" + v.id].time).toDateString() !==
        new Date().toDateString()
    )
      save("visit:" + v.id, true);
    main.innerHTML = guide(v, true);
    bind(v, true);
  } else if (route === "progress") {
    main.innerHTML =
      "<h1>Progress</h1>" +
      stats() +
      "<h2>Reviewed projections</h2>" +
      progress();
  } else if (route === "bookmarks") {
    const saved = views.filter((v) => value("star:" + v.id));
    main.innerHTML =
      "<h1>Bookmarks</h1>" +
      (saved.length
        ? saved.map((v) => guideRow(v)).join("")
        : "<p>Use the bookmark icon on a projection to save it here.</p>" +
          link("guides", "Browse guides"));
  } else {
    const topic = decodeURIComponent(unit || "");
    const pool = questions.filter(
      (item) =>
        (!code ||
          [item.course, ...(item.relatedCourses || [])].includes(
            "RAD " + code,
          )) &&
        (!topic || item.unit.toLowerCase() === topic.toLowerCase()),
    );
    main.innerHTML = `<h1>${routes[route][1]}</h1><h2>${esc(topic || (code ? "RAD " + code : ""))}</h2><div id="quiz" class="panel pad block"></div>`;
    if (pool.length) quiz($("#quiz"), pool, route === "exams", esc, save);
    else
      $("#quiz").innerHTML =
        "<h2>No questions published yet</h2><p>Practice and exams will be available when questions are added. You can review 111 positioning projections now.</p>" +
        link("guides", "Open study guides");
  }
}
$("#shade").onclick = () => setMenu(false);
search.oninput = render;
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === "k") {
    e.preventDefault();
    search.focus();
  }
  if (e.key === "Escape" && document.body.classList.contains("open")) {
    setMenu(false);
    $("#menu").focus();
    return;
  }
  if (e.key === "Escape" && search.value) {
    search.value = "";
    render();
  }
});
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  setMenu(false);
  if (a.hash === location.hash) {
    search.value = "";
    render();
  }
});
window.onhashchange = () => {
  setMenu(false);
  search.value = "";
  scrollTo(0, 0);
  render();
};
render();
