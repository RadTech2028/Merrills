import { drill } from "./drill.js";
import { locations, profileForm, clinical, colors, sites } from "./student.js";
import {
  records,
  save,
  user,
  login,
  logout,
  watchAccounts,
  owner,
  admin,
  report,
  announcement,
  importGuest,
} from "./account.js";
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
  criteria: ["list-checks", "Projection quizzes"],
  flashcards: ["copy", "Flashcards"],
  practice: ["target", "Practice Questions"],
  exams: ["clipboard-check", "Exams"],
  clinical: ["hospital", "Clinical"],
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
const back = (url, label) =>
  `<a class="blue" href="#${url}">${icon("arrow-left")}${label}</a>`;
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
  if (!narrow.matches) return;
  $("#menu").setAttribute("aria-expanded", String(open));
  $("#menu").innerHTML = icon(open ? "x" : "menu");
}
const narrow = matchMedia("(max-width: 910px)");
function updateMenu() {
  setMenu(false);
  if (!narrow.matches) {
    const compact = localStorage.getItem("compact") === "true";
    document.body.classList.toggle("compact", compact);
    $("#menu").setAttribute("aria-expanded", String(!compact));
    $("#menu").innerHTML = icon("panel-left");
  }
}
updateMenu();
$("#menu").onclick = () => {
  if (narrow.matches) setMenu(!document.body.classList.contains("open"));
  else {
    localStorage.setItem(
      "compact",
      String(!document.body.classList.contains("compact")),
    );
    updateMenu();
  }
};
narrow.addEventListener("change", updateMenu);
search.onfocus = () => updateMenu();
$(".search").insertAdjacentHTML("afterbegin", icon("search"));
let status = "Saved on this device";
window.addEventListener("sync-status", (e) => {
  status = e.detail;
  if ($("#status")) $("#status").textContent = status;
  showSyncError();
});
const student = () => value("profile") || {};
const displayName = () => student().name || user()?.displayName || "";
function avatar() {
  const photo = student().picture || user()?.photoURL;
  if (
    !student().initials &&
    /^(https:\/\/|data:image\/jpeg;base64,)/.test(photo)
  )
    return `<img src="${esc(photo)}" alt="">`;
  const initials = displayName()
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return initials
    ? `<b class="initials">${esc(initials.toUpperCase())}</b>`
    : icon("circle-user-round");
}
function account() {
  updateMenu();
  modal(`<h2>${esc(displayName() || "Your account")}</h2><p id="status">${esc(status)}</p>
 <a href="#edit" class="blue">Edit profile & clinical sites</a>
 ${user() ? button("import", "Import guest study activity") + button("logout", "Sign out") : '<div id="signin"></div><p>Continue as a guest by closing this window.</p>'}
 <p><a class="blue" href="privacy.html">Privacy & storage</a></p>`);
  if (user()) {
    $("#logout").onclick = logout;
    $("#import").onclick = () => {
      if (
        confirm(
          "Import this browser’s guest answers, bookmarks and review history into your account?",
        )
      ) {
        importGuest();
        dialog.close();
        render();
      }
    };
  } else login($("#signin"));
}
$("#account").onclick = () => {
  if (!user()) return account();
  search.value = "";
  if (location.hash === "#profile") render();
  else location.hash = "profile";
};
function profilePage() {
  const profile = student();
  const active = profile.rotations?.at(-1);
  const stage =
    profile.stage && profile.stage !== "Choose year" ? profile.stage : "—";
  const known = mastered();
  const scores = parts
    .map((part) => ({
      part,
      count: part.views.filter((v) => known.has(part.id + "/" + v.id)).length,
    }))
    .filter((x) => x.count)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  main.innerHTML =
    back("home", "Home") +
    `<section class="hero">
 <div class="person">${avatar()}<div><h1>${esc(displayName() || user()?.email || "Guest profile")}</h1><small>SUNY Orange · Radiologic Technology</small></div></div>
 <a class="blue" href="#edit">${icon("settings")} Edit profile</a>
 <div class="facts">${[
   ["Graduation", profile.year ? "Class of " + profile.year : "—"],
   ["Program year", stage],
   ["Latest assignment", active?.term || "—"],
   ["Daily goal", (profile.goal || 10) + " questions"],
 ]
   .map(
     ([label, text]) => `<div><small>${label}</small><b>${esc(text)}</b></div>`,
   )
   .join("")}</div></section>
 <div class="profilegrid"><div><div class="row"><h2>Clinical assignments</h2>${link("clinical", "Competency sheet")}</div>${locations(profile, esc)}</div>
 <div><h2>Study activity</h2>${stats()}
 <div class="panel pad"><div class="row"><h3>Projection mastery</h3>${link("progress", "Progress")}</div>
 ${scores.length ? scores.map(({ part, count }) => `<a href="#guides/${part.id}/${part.views[0].id}" class="meter">${esc(part.name)}<small>${count} / ${part.views.length}</small><progress value="${count}" max="${part.views.length}"></progress></a>`).join("") : link("criteria", "Projection quizzes")}</div>
 <div class="panel pad"><h3>Account</h3><p id="status">${esc(status)}</p><div class="row"><a class="blue" href="privacy.html">Privacy & storage</a>${button("profile-account", user() ? "Account settings" : "Sign in")}</div></div></div></div>`;
  const hero = $(".hero");
  hero.style.setProperty("--accent", colors[profile.color] || colors.Blue);
  if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(profile.cover))
    hero.style.setProperty("--cover", 'url("' + profile.cover + '")');
  $("#profile-account").onclick = account;
}
function routines(code) {
  const name = decodeURIComponent(code);
  if (!Object.hasOwn(sites, name)) {
    main.innerHTML = back("clinical", "Clinical");
    return;
  }
  const site = sites[name];
  main.innerHTML =
    back("clinical", "Clinical") +
    `<h1>Routine projections</h1><h2>${esc(site.name)}</h2><p>${esc(site.town || name)}</p>`;
  const list = site.routines.map(find).filter(Boolean);
  main.insertAdjacentHTML(
    "beforeend",
    list.length
      ? list.map((v) => guideRow(v)).join("")
      : '<div class="panel pad">Routine projections haven’t been added for this site yet.</div>',
  );
}
function showSyncError() {
  const warning = $("#sync-warning");
  if (!warning) return;
  warning.hidden = !status.startsWith("Saved locally");
  warning.textContent = status;
}
function banner() {
  const name = displayName();
  return `<section class="banner" style="--accent:${colors[student().color] || colors.Blue}">
 <a href="#profile" class="identity">${avatar()}<div>${esc(name || "Guest profile")}<small>SUNY Orange · Radiologic Technology${student().year ? " · Class of " + esc(student().year) : ""}</small></div></a>
 <h1>Ready to study${name ? ", " + esc(name.split(" ")[0]) : ""}?</h1>${stats()}
 <small id="sync-warning" hidden></small><div id="notice" hidden></div></section>`;
}
// The catalog survives edits to guide text. New views can also supply their own files.
const figureNotes = {
  "figures/5.47.jpg": "A · Robert  /  B · Long–Rafert  /  C · Lewis",
  "figures/5.48.jpg": "A · Optimal view  /  B · Repeat example",
  "figures/5.50.jpg": "A · Burman  /  B · CT comparison",
  "figures/5.140.jpg": "A · Coyle 90°  /  B · Coyle 80°",
  "figures/6.29.jpg": "A · Lawrence  /  B · Rafert modification  /  C · MRI",
  "figures/7.102.jpg": "A · Correct mortise  /  B · Positioning error",
  "figures/7.106.jpg": "Neutral position before stress",
  "figures/7.108.jpg": "A · Eversion  /  B · Inversion",
};
function photosFor(v) {
  const pair = media[v.mediaKey || v.id] || [];
  return ["patient", "xray"].map((kind, index) =>
    [...new Set([pair[index], v.images?.[kind]].flat().filter(Boolean))],
  );
}
const imagePath = file => "images/" + file.split("/").map(encodeURIComponent).join("/");

function guideRow(v, caption) {
  const [patient, xray] = photosFor(v);
  const image = xray[0] || patient[0];
  return `<a class="item" href="#guides/${v.id}">${image ? `<img src="${imagePath(image)}" alt="">` : icon("book-open")}<div>${esc(v.part.name)}<small>${esc(caption || v.name)}</small></div>${icon("chevron-right")}</a>`;
}
function mastered() {
  const recent = new Map();
  for (const id of entries("answer:")) {
    const attempt = value(id);
    if (attempt.mode && !recent.has(attempt.id))
      recent.set(attempt.id, attempt.correct);
  }
  return new Set([...recent].filter(([, ok]) => ok).map(([id]) => id));
}
function stats() {
  const days = new Set(
    Object.entries(records)
      .filter(([key, r]) => r.value && /^(answer|read|day|card):/.test(key))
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
    [
      "circle-check",
      attempts.filter(
        (id) =>
          new Date(records[id].time).toDateString() ===
          new Date().toDateString(),
      ).length +
        " / " +
        (student().goal || 10),
      "Today's goal",
    ],
    [
      "chart-no-axes-column",
      Math.round((100 * mastered().size) / views.length) + "%",
      "Projection mastery",
    ],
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
  return `<aside><div class="row"><h3>My clinical sites</h3>${link("clinical", "Clinical")}</div>${locations(student(), esc)}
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
   .map((v) =>
     guideRow(
       v,
       recent.length
         ? v.name +
             " · " +
             new Date(records["visit:" + v.id].time).toLocaleDateString()
         : v.name,
     ),
   )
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
  const files = photosFor(v);
  const idx = views.indexOf(v);
  const saved = value("star:" + v.id),
    read = value("read:" + v.id);
  const positions = v.patientPositions || [];
  const position = [...v.position];
  const prefix = position[0]?.split("; ")[0];
  if (prefix && position[0].includes("; ") &&
      prefix.toLowerCase().split(/\/| or /).join("/") === positions.join("/").toLowerCase()) {
    const rest = position[0].slice(prefix.length + 2);
    position[0] = rest.charAt(0).toUpperCase() + rest.slice(1);
  }
  const photoLabel = (group, label) => {
    const count = group.length > 1 ? " · 1 of " + group.length : "";
    return esc((figureNotes[group[0]] || label) + count);
  };
  const photo = (group, label) => group.length ?
    `<button class="${group === files[0] ? "patient" : "radiograph"}" data-photo="${esc(group[0])}"><img alt="${title(v)} · ${label}" src="${imagePath(group[0])}"><span>${photoLabel(group, label)}</span>${icon("expand")}</button>` : "";
  const technique = field("Purpose", v.purpose) + field("IR", v.ir) + field("Collimation", v.collimation) + field("SID", v.sid);
  return `${full ? back("home", "Home") : ""}<div class="row"><h2>${full ? title(v) : "Positioning guide"}</h2>${full ? "" : link("guides/" + v.id, "Open full guide")}</div>
 <div class="panel guide"><div class="row"><div class="postures">${positions.length ? "Pt position" : ""}${positions.map(name => `<b>${esc(name)}</b>`).join("")}</div>
 <button id="star" aria-label="Bookmark projection" aria-pressed="${!!saved}">${icon("bookmark")}</button></div>
 <div class="filters"><label>Region<select id="region">${parts.map((p) => option(p.id, p.name, p === v.part)).join("")}</select></label>
 <label>Projection<select id="projection">${v.part.views.map((x) => option(v.part.id + "/" + x.id, x.name, x.name === v.name)).join("")}</select></label></div>
 <div class="projection">
 <div class="photos">${photo(files[0], "Patient position")}${photo(files[1], "Radiograph")}</div>
 <div class="setup">${field("Positioning", position)}${field("CR:", [v.cr.angle + " · " + v.cr.target, ...v.cr.notes])}</div>
 <section class="evaluation"><strong>Evaluation criteria</strong><ul>${v.evaluation.map(line => `<li>${esc(line)}</li>`).join("")}</ul></section>
 </div>
 ${v.respiration?.length || v.precautions?.length ? `<div class="notes">${field("Respiration",v.respiration)}${field("Precautions",v.precautions)}</div>` : ""}
 ${technique ? `<details class="technique"><summary>Technique details · IR &amp; collimation</summary><div class="notes">${technique}</div></details>` : ""}
 <small class="quiz-status">Projection quiz · No questions yet</small>
 <div class="row controls"><a href="#guides/${views.at(idx - 1).id}" aria-label="Previous projection">${icon("chevron-left")} Previous</a>${button("read", icon("check") + (read ? "Reviewed" : "Mark reviewed"))}<a href="#guides/${views[(idx + 1) % views.length].id}">Next ${icon("chevron-right")}</a></div>${full && user() ? button("report", "Report a guide issue") : ""}</div>`;
}
function bind(v, full) {
  if ($("#report"))
    $("#report").onclick = () => {
      modal(
        '<form id="issue"><h2>Report a guide issue</h2><textarea required maxlength="800" placeholder="Describe the problem without patient details"></textarea><button class="primary">Send report</button><p role="status"></p></form>',
      );
      $("#issue").onsubmit = async (e) => {
        e.preventDefault();
        try {
          await report(v.id, e.target.querySelector("textarea").value);
          dialog.close();
        } catch {
          e.target.querySelector("p").textContent =
            "Check your connection and retry.";
        }
      };
    };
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
  document.querySelectorAll("[data-photo]").forEach(
    (b) =>
      (b.onclick = () => {
        const group = photosFor(v)[b.classList.contains("patient") ? 0 : 1];
        let index = 0;
        modal(`<h3>${title(v)}</h3>
    ${group.length > 1 ? '<div class="row"><button id="prev-image">Previous image</button><small aria-live="polite" id="counter">1 of ' + group.length + '</small><button id="next-image">Next image</button></div>' : ""}
    <small id="figure-note">${esc(figureNotes[group[0]])}</small>
    <div id="viewer"><img src="${imagePath(group[0])}" alt="${title(v)}"></div>
    <div class="adjust"><label>Zoom<input type="range" min="100" max="400" value="100"></label>
    <label>Brightness<input type="range" min="30" max="220" value="100"></label>
    <label>Contrast<input type="range" min="30" max="220" value="100"></label>
    <button>Reset</button></div>`);
        const [zoom, brightness, contrast] =
          document.querySelectorAll(".adjust input");
        const viewer = $("#viewer");
        const photo = viewer.querySelector("img");
        function adjust() {
          photo.style.width = zoom.value + "%";
          photo.style.height = zoom.value + "%";
          photo.style.filter =
            "brightness(" +
            brightness.value +
            "%) contrast(" +
            contrast.value +
            "%)";
        }
        $(".adjust").oninput = adjust;
        $(".adjust button").onclick = () => {
          for (const field of [zoom, brightness, contrast]) field.value = 100;
          adjust();
        };
        if (group.length > 1) {
          const move = step => {
            index = (index + step + group.length) % group.length;
            photo.src = imagePath(group[index]);
            $("#figure-note").textContent = figureNotes[group[index]] || "";
            $("#counter").textContent = (index + 1) + " of " + group.length;
            $(".adjust button").click();
          };
          $("#prev-image").onclick = () => move(-1);
          $("#next-image").onclick = () => move(1);
        }
        viewer.onwheel = (e) => {
          if (e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          zoom.value = Number(zoom.value) - Math.sign(e.deltaY) * 20;
          adjust();
        };
      }),
  );
}
function course(c) {
  return (
    back("classes", "All classes") +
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
    ["profile", "edit", "routines"].includes(page) ||
    (page === "admin" && owner())
      ? page
      : page === "topics"
        ? "classes"
        : Object.hasOwn(routes, page)
          ? page
          : "home";
  const q = search.value.trim().toLowerCase();
  const matches = (text) => text.toLowerCase().includes(q);
  $("nav").innerHTML =
    Object.entries(
      owner() ? { ...routes, admin: ["shield-plus", "Admin"] } : routes,
    )
      .map(
        ([id, [i, label]]) =>
          `<a title="${label}" aria-label="${label}" class="${route === id && !q ? "active" : ""}" href="#${id}">${icon(i)}${label}</a>`,
      )
      .join("") +
    `<div class="foot">${button("settings", icon("settings") + "Account settings")}<small>SUNY Orange<br>Radiologic Technology</small></div>`;
  $("#settings").setAttribute("aria-label", "Account settings");
  $("#settings").title = "Account settings";
  $("#settings").onclick = account;
  $("#account").setAttribute("aria-label", displayName() || "Sign in");
  $("#account").innerHTML =
    avatar() +
    "<span>" +
    esc(user() ? displayName() || "Account" : "Sign in") +
    "</span>";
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
      (found.length ? "<h2>Classes</h2>" : "") +
      cards(found) +
      (results.length ? "<h2>Projections</h2>" : "") +
      results.map((v) => guideRow(v)).join("") +
      (!found.length && !results.length
        ? "<p>No matches. Try a region or course code.</p>"
        : "");
    return;
  }
  if (route === "home") {
    main.className = "dashboard";
    main.innerHTML =
      banner() +
      `<div class="center"><h2>Classes</h2>${cards(classes)}${guide(last(), false)}</div>` +
      side();
    bind(last(), false);
    showSyncError();
    const notice = $("#notice");
    announcement()
      .then((text) => {
        if (text) {
          notice.textContent = text;
          notice.hidden = false;
        }
      })
      .catch(() => {});
  } else if (route === "profile") {
    profilePage();
  } else if (route === "routines") {
    routines(code);
  } else if (route === "edit") {
    profileForm(
      main,
      { ...student(), setup: !value("profile"), name: displayName() },
      esc,
      (profile) => {
        save("profile", profile);
        location.hash = "profile";
      },
    );
    main.querySelector("form").oninput = (e) =>
      (e.currentTarget.dataset.changed = "true");
  } else if (route === "clinical") {
    clinical(main, student(), entries, value, save, esc);
  } else if (route === "admin") {
    main.innerHTML = '<div id="admin"></div>';
    admin($("#admin"), esc);
  } else if (route === "criteria" || route === "flashcards") {
    const start = find(code + "/" + unit) || last();
    main.innerHTML =
      back("guides/" + start.id, "Positioning guide") +
      `<h1>${route === "criteria" ? "Projection quizzes" : "Projection flashcards"}</h1><section class="panel pad" id="drill"></section>`;
    drill($("#drill"), views, start, save, esc, route === "flashcards");
  } else if (route === "classes") {
    const c = classes.find((c) => codes(c).includes(code));
    const topic = decodeURIComponent(unit || "");
    if (page === "topics" && Object.hasOwn(groups, topic)) {
      main.innerHTML =
        back("classes/105", "Positioning I") +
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
      `<p>${mastered().size} of ${views.length} projections mastered. Mastery uses your latest projection quiz result per projection. Flashcards and guide visits do not count.</p><h2>Reviewed projections</h2>` +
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
        link("criteria", "Projection quizzes");
  }
}
$("#shade").onclick = () => setMenu(false);
search.oninput = render;
document.addEventListener("keydown", (e) => {
  if (
    !dialog.open &&
    location.hash.startsWith("#guides") &&
    !e.target.closest("select,input,textarea,button")
  ) {
    if (e.key === "ArrowLeft") $(".controls a:first-child")?.click();
    if (e.key === "ArrowRight") $(".controls a:last-child")?.click();
  }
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
  if (dialog.open) dialog.close();
  updateMenu();
  if (a.hash === location.hash) {
    search.value = "";
    render();
  }
});
window.onhashchange = () => {
  updateMenu();
  search.value = "";
  scrollTo(0, 0);
  render();
};

let firstAuth = true;
watchAccounts(() => {
  if (dialog.open) dialog.close();
  if (!firstAuth && user() && !value("profile")) location.hash = "edit";
  if (!firstAuth && !user()) location.hash = "home";
  firstAuth = false;
  render();
});
window.addEventListener("study-update", (e) => {
  if (dialog.open) return;
  if (
    e.detail &&
    location.hash === "#edit" &&
    !main.querySelector("form[data-changed]")
  ) {
    render();
    return;
  }
  if (
    ["", "home", "profile", "progress", "bookmarks"].includes(
      location.hash.slice(1),
    )
  )
    render();
});
