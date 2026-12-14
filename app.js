import {tour,shortcuts,keyboard} from "./onboarding.js";
import {studyText} from "./study-text.js";
import {seniorDate,promote} from "./year.js";
import {states,status as masteryStatus,bar} from "./mastery.js";
import { catalog } from "./catalog.js";
import { trackActivity } from "./activity.js";
import { tracker, documents } from "./clinical.js?v=11";
import { recallCard } from "./study-text.js";
import { rate, session, flashcards, due } from "./review.js?v=11";
import { drill } from "./drill.js";
import { locations, profileForm, clinical, colors, sites } from "./student.js?v=11";
import {
  records,
  save,
  user,
  login, sync,
  logout,
  watchAccounts,
  owner,
  admin,
  report,
  announcement,
  importGuest,
} from "./account.js?v=11";
import { quiz } from "./quiz.js?v=11";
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
  const res = await fetch("data/" + path, { cache: "no-cache" });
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
const [requirements, ...loadedBanks] = await Promise.all([json("competencies.json"), ...banks.map(json)]);
const questions = catalog(loadedBanks.flat());
const standard = item => !item.studyScope || item.studyScope === "class";
const classroom = questions.filter(standard);
let customCards = [];
try {
  customCards = await json("flashcards.json");
} catch (error) {
  console.warn("Could not load supplemental flashcards", error);
}
const groups={};
for(const part of parts){
  const section=part.region==="Pelvis and hip"?"Hip and pelvis":part.region;
  (groups[section]??=[]).push(part);
}
const views = parts.flatMap((part) =>
  part.views.map((view) => ({ ...view, part, id: part.id + "/" + view.id })),
);
customCards=catalog(customCards,questions.map(q=>q.id.split("~rev:")[0]));
catalog(views,[...questions,...customCards].map(q=>q.id.split("~rev:")[0]));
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
dialog.addEventListener("click", e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});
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
  if ($("[data-status]")) $("[data-status]").textContent = status;
  if ($("#status")) $("#status").textContent = status;
  showSyncError();
});
function student() {
  const profile = value("profile") || {};
  const stage = {"First year":"Junior", "Second year":"Senior", Graduate:"Choose year"}[profile.stage] || profile.stage;
  const info={...profile,stage};
  if(stage==="Junior"){
    const cutoff=seniorDate(profile,records.profile.time);
    if(Date.now()>=cutoff)return promote(info,cutoff);
  }
  return info;
}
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
const desktop=keyboard(modal);
function account() {
  updateMenu();
  modal(`<div class="preferences"><h2>Settings</h2>
  <div class="row"><strong>Appearance</strong><button id="appearance" class="primary"></button></div>
  <div class="row"><strong>Sidebar</strong><button id="sidebar-mode"></button></div>
  <div class="study-actions"><button id="tour-start">Replay site tour</button>${desktop()?'<button id="key-help">Keyboard shortcuts</button>':""}</div>
  <section><h3>${esc(displayName() || "Guest")}</h3><small>${esc(user()?.email)}</small>
  <p data-status>${esc(status)}</p>
  ${user() ? '<a href="#edit" class="blue">Edit profile, daily goal & clinical sites</a><p>Progress saves on this device and syncs about once a minute during study. Pending changes retry when you reconnect or reopen this browser.</p><div class="row">'+button("sync-now","Retry sync")+button("logout","Sign out")+'</div><details><summary>Guest activity</summary>'+button("import","Import guest study activity")+'</details>' : '<div id="signin"></div>'}</section>
  <a class="blue" href="privacy.html">Privacy & storage</a></div>`);
  $("#tour-start").onclick=()=>tour();
  if($("#key-help"))$("#key-help").onclick=()=>shortcuts(modal,true);
  const refresh = () => {
    $("#appearance").textContent = document.body.classList.contains("light") ? "Use dark mode" : "Use light mode";
    $("#sidebar-mode").textContent = localStorage.getItem("compact")==="true" ? "Expand on desktop" : "Collapse on desktop";
  };
  refresh();
  $("#appearance").onclick = () => { $("#theme").click(); refresh(); };
  $("#sidebar-mode").onclick = () => {
    localStorage.setItem("compact",String(localStorage.getItem("compact")!=="true"));
    updateMenu(); refresh();
  };
  if (user()) {
    $("#sync-now").onclick = sync;
    $("#logout").onclick = logout;
    $("#import").onclick = async () => {
      if (
        confirm(
          "Import this browser’s guest answers, bookmarks and review history into your account?",
        )
      ) {
        await importGuest();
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
 <div class="profilegrid"><div><div class="row"><h2>Clinical assignments</h2>${link("clinical", "Competency sheet")}</div>${locations(profile, esc)}${documents()}</div>
 <div><h2>Study activity</h2>${stats()}${activitySummary()}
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
const [references, anatomy] = await Promise.all([json("references.json"), json("anatomy.json")]);
const figureNotes = {
  ...references.notes,
  "figures/5.47.jpg": "Shared · A Robert / B Long–Rafert / C Lewis",
  "figures/5.48.jpg": "A · Optimal view  /  B · Repeat example",
  "figures/5.50.jpg": "A · Burman  /  B · CT comparison",
  "figures/5.140.jpg": "Shared · A Coyle 90° / B Coyle 80°",
  "figures/6.29.jpg": "A · Lawrence  /  B · Rafert modification  /  C · MRI",
  "figures/7.102.jpg": "A · Correct mortise  /  B · Positioning error",
  "figures/7.106.jpg": "Neutral position before stress",
  "figures/7.108.jpg": "A · Eversion  /  B · Inversion",
};
function photosFor(v) {
  const pair = media[v.mediaKey || v.id] || [];
  return ["patient", "xray"].map((kind, index) => {
    const files = [...new Set([pair[index], v.images?.[kind]].flat().filter(Boolean))];
    // Use the fourth digit for PA and the matched default pair for other views.
    return v.part.id === "digits-25" ? files.slice(0, 1) : files;
  });
}
const imagePath = file => "images/" + file.split("/").map(encodeURIComponent).join("/");

function guideRow(v, caption) {
  const [patient, xray] = photosFor(v);
  const image = xray[0] || patient[0];
  return `<a class="item" href="#guides/${v.id}">${image ? `<img src="${imagePath(image)}" alt="">` : icon("book-open")}<div>${esc(v.part.name)}<small>${esc(caption || v.name)}</small></div>${icon("chevron-right")}</a>`;
}
let latest={};
function state(item,mode="practice"){
  const id=item.id;
  if(mode==="guides") return masteryStatus(records["review:guide:"+id] || (value("read:"+id)?records["read:"+id]:null));
  const review=records["review:"+id];
  if(mode==="flashcards"){
    const legacy=value("card:"+id)?records["card:"+id]:null;
    return masteryStatus(review?.value.cardRating || (review?.value.cardSeen?review:legacy));
  }
  return masteryStatus(latest[id]?(review?.value.practiceRating || (review?.value.cardSeen?null:review)):null,latest[id]);
}
function mastered(){
  return new Set(views.filter(v=>state(v,"guides")==="good").map(v=>v.id));
}
function breakdown(pool,mode){
  const test=item=>state(item,mode);
  const url=k=>"#"+mode+"///"+k;
  return bar(pool,test,url)+'<div class="legend">'+Object.entries(states).map(([k,label])=>{
    const n=pool.filter(x=>test(x)===k).length;
    return n?`<a href="${url(k)}"><i class="tone ${k}"></i>${label} · ${n}</a>`:"";
  }).join("")+"</div>";
}
function activitySummary() {
  const logs=entries("activity:").map(value);
  const total=key=>logs.reduce((sum,row)=>sum+row[key],0);
  const minutes=Math.floor(total("ms")/60000);
  const attempts=entries("answer:");
  const metrics=[
    ["Active study", minutes ? Math.floor(minutes/60)+"h "+minutes%60+"m" : total("ms")?"<1 min":"0m"],
    ["Cards viewed",total("cards")],
    ["Questions answered",attempts.length],
    ["Correct answers",attempts.filter(id=>value(id).correct).length],
    ["Exams completed",total("exams")],
    ["Best exam",total("exams")?Math.round(Math.max(...logs.map(r=>r.best)))+"%":"—"],
    ["Study days",entries("day:").length],
    ["Projections reviewed",entries("read:").length]
  ];
  return `<div class="metrics">${metrics.map(([label,n])=>`<div class="panel"><b>${n}</b><small>${label}</small></div>`).join("")}</div>`;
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
      return `<a class="meter" href="#guides/${p.id}/${p.views[0].id}">${esc(p.name)}<small>${count} / ${p.views.length}</small>${bar(views.filter(v=>v.part===p),x=>state(x,"guides"))}</a>`;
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
const anatomyRoute = name => "guides/anatomy/" + encodeURIComponent(name);
const anatomyLinks = {
  Fundamentals: "General anatomy",
  "Chest and soft-tissue neck": "Respiratory System",
  Spine: "Vertebral column",
  Skull: "Cranium",
};
function anatomyLink(name) {
  const topic = anatomyLinks[name] || name;
  return Object.hasOwn(anatomy, topic) ? link(anatomyRoute(topic), "Anatomy") : "";
}

function guideTabs(region) {
  const topic = anatomyLinks[region] || region;
  return `<div role="navigation" class="guide-tabs" aria-label="Study guides">
    <a href="#guides" ${region?'aria-current="page"':""}>Positioning</a>
    <a href="#guides/anatomy" ${region?"":'aria-current="page"'}>Anatomy &amp; osteology</a>
    ${Object.hasOwn(anatomy,topic)?`<a class="related" href="#${anatomyRoute(topic)}">${esc(topic)} anatomy ↗</a>`:""}
  </div>`;
}
function showAnatomy(unit) {
  const topic = decodeURIComponent(unit || "");
  const sections = Object.keys(anatomy);
  const active = Object.hasOwn(anatomy,topic);
  main.innerHTML = guideTabs() + `
    <h1>Anatomy &amp; osteology</h1>
    <div class="filters">
      <label>Study section<select id="reference-topic">
        ${option("", "All sections", !active)}
        ${sections.map(name=>option(name,name,name===topic)).join("")}
      </select></label>
      <label>Find a figure<input id="reference-find" type="search" placeholder="Search captions or figure numbers"></label>
    </div>
    <p class="ref-count" aria-live="polite"></p><div id="references"></div>`;
  $("#reference-topic").onchange = e => location.hash = anatomyRoute(e.target.value);
  const host = $("#references");
  function draw() {
    const query = $("#reference-find").value.trim().toLowerCase();
    const matches = [];
    host.innerHTML = (active ? [topic] : sections).map(name => {
      const figures = anatomy[name].filter(r =>
        (name+" "+r.caption+" "+r.figure).toLowerCase().includes(query));
      if (!figures.length) return "";
      const tiles = figures.map(r => {
        const index = matches.push({...r,name}) - 1;
        return `<button class="panel reference" data-index="${index}">
          <img loading="lazy" src="${imagePath(r.file)}" alt="">
          <small>${r.figure ? "Fig. "+esc(r.figure) : esc(name)}</small>
          <span>${esc(r.caption)}</span></button>`;
      }).join("");
      return `<section><h2>${esc(name)}</h2><div class="ref-grid">${tiles}</div></section>`;
    }).join("");
    $(".ref-count").textContent = matches.length + " figures · Merrill’s Atlas, 15th edition";
    host.onclick = e => {
      const tile = e.target.closest("[data-index]");
      if (!tile) return;
      openViewer("Anatomy &amp; osteology", matches.map(r=>r.file), Number(tile.dataset.index),
        i => {
          const r = matches[i];
          return r.name + (r.figure ? " · Fig. "+r.figure : "") + " — " + r.caption;
        });
    };
  }
  $("#reference-find").oninput = draw;
  draw();
}

function sharedReference(v) {
  const ref = references.shared[v.mediaKey || v.id];
  return ref ? `<button id="shared-ref"><img src="${imagePath(ref.file)}" alt="">
    <span><strong>Shared reference</strong>${esc(ref.caption)}</span>${icon("expand")}</button>` : "";
}

function openViewer(heading, group, index, caption, onMove = () => {}, src = "") {
  modal(`<h3>${heading}</h3>
  ${group.length > 1 ? '<div class="row"><button id="prev-image">Previous image</button><small aria-live="polite" id="counter">' + (index+1) + ' of ' + group.length + '</small><button id="next-image">Next image</button></div>' : ""}
  <small id="figure-note">${esc(caption(index))}</small>
  <div id="viewer"><img src="${esc(src || imagePath(group[index]))}" alt="${heading}"></div>
  <div class="adjust"><label>Zoom<input type="range" min="100" max="400" value="100"></label>
  <label>Brightness<input type="range" min="30" max="220" value="100"></label>
  <label>Contrast<input type="range" min="30" max="220" value="100"></label>
  <button>Reset</button></div>`);
  const [zoom, brightness, contrast] =
    document.querySelectorAll(".adjust input");
  const viewer = $("#viewer");
  const photo = viewer.querySelector("img");
  let scale = 1;
  function adjust(x = viewer.clientWidth/2, y = viewer.clientHeight/2) {
    const ratio = Number(zoom.value)/100/scale;
    const left = (viewer.scrollLeft+x)*ratio-x;
    const top = (viewer.scrollTop+y)*ratio-y;
    scale = Number(zoom.value)/100;
    photo.style.width = zoom.value + "%";
    photo.style.height = zoom.value + "%";
    viewer.scrollTo(left, top);
    viewer.classList.toggle("zoomed",scale > 1);
    photo.style.filter =
      "brightness(" +
      brightness.value +
      "%) contrast(" +
      contrast.value +
      "%)";
  }
  $(".adjust").oninput = () => adjust();
  photo.draggable = false;
  let drag;
  viewer.onpointerdown = e => {
    if (scale <= 1 || e.button !== 0) return;
    viewer.setPointerCapture(e.pointerId);
    drag = [e.clientX + viewer.scrollLeft, e.clientY + viewer.scrollTop];
  };
  viewer.onpointermove = e => {
    if (drag && viewer.hasPointerCapture(e.pointerId))
      viewer.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY);
  };
  viewer.onlostpointercapture = () => drag = null;
  $(".adjust button").onclick = () => {
    for (const field of [zoom, brightness, contrast]) field.value = 100;
    adjust();
  };
  if (group.length > 1) {
    const move = step => {
      index = (index + step + group.length) % group.length;
      onMove(step);
      photo.src = imagePath(group[index]);
      $("#figure-note").textContent = caption(index);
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
    const rect = viewer.getBoundingClientRect();
    adjust(e.clientX-rect.left,e.clientY-rect.top);
  };
}

function guide(v, full) {
  const files = photosFor(v);
  const region = Object.keys(groups).find(name=>groups[name].includes(v.part));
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
  const photo = (group, label) => group.length ? `
    <div class="frame ${group === files[0] ? "patient" : "radiograph"}">
      <button data-photo="${esc(group[0])}"><img alt="${title(v)} · ${label}" src="${imagePath(group[0])}"><span>${esc(figureNotes[group[0]] || label)}</span>${icon("expand")}</button>
      ${group.length > 1 ? `<button class="cycle prev" aria-label="Previous ${label}">‹</button><small aria-live="polite">1 / ${group.length}</small><button class="cycle next" aria-label="Next ${label}">›</button>` : ""}
    </div>` : "";
  const technique = field("Precautions",v.precautions) + field("IR", v.ir) + field("Collimation", v.collimation) + field("SID", v.sid);
  return `${full ? guideTabs(region) : ""}<div class="row"><h2>${full ? title(v) : "Positioning guide"}</h2>${full ? "" : link("guides/" + v.id, "Open full guide")}</div>
 <div class="panel guide"><div class="row"><div class="postures">${positions.map(name => `<b data-pose="${esc(name)}">${esc(name)}</b>`).join("")}${v.respiration?`<b class="breath">${esc(v.respiration.replace("Suspend.","Suspend breathing").replace(/^As AP( axial)?: /,""))}</b>`:""}</div>
 <button id="star" aria-label="Bookmark projection" aria-pressed="${!!saved}">${icon("bookmark")}</button></div>
 <div class="filters anatomy-filter"><label>Section<select id="section">${Object.keys(groups).map(n=>option(n,n,n===region)).join("")}</select></label><label>Region<select id="region">${groups[region].map((p) => option(p.id, p.name, p === v.part)).join("")}</select></label>
 <label>Projection<select id="projection">${v.part.views.map((x) => option(v.part.id + "/" + x.id, ({good:"🟢",due:"🟠",again:"🔴",hard:"🟡",new:"⚪"})[state({id:v.part.id+"/"+x.id},"guides")]+" "+x.name, x.name === v.name)).join("")}</select></label></div>
 <div class="purpose">${field("Purpose",v.purpose)}</div><div class="projection">
 <div class="photos">${photo(files[0], "Patient position")}${photo(files[1], "Radiograph")}</div>
 <div class="setup">${field("Positioning", position)}${field("CR:", [v.cr.angle + " · " + v.cr.target, ...v.cr.notes])}</div>
 <section class="evaluation"><strong>Evaluation criteria</strong><ul>${v.evaluation.map(line => `<li>${esc(line)}</li>`).join("")}</ul></section>
 </div>
 ${sharedReference(v)}
 <details class="technique"><summary>Other details ${v.precautions?.length?" · ⚠ Precautions":""}</summary><div class="notes">${technique}</div></details>
 <div id="confidence">How well do you know this? <small>${states[state(v,"guides")]}</small></div>
 <div class="row controls"><a href="#guides/${views.at(idx-1).id}" aria-label="Previous projection">← Previous</a><a href="#guides/${views[(idx+1)%views.length].id}">Next →</a></div></div>
 ${full && user()?button("report","Report an issue"):""}`;
}
function bind(v, full) {
  const ref = references.shared[v.mediaKey || v.id];
  if (ref) $("#shared-ref").onclick = () =>
    openViewer("Shared reference · "+title(v), [ref.file], 0, () => ref.caption);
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
  $("#section").onchange=e=>choose(views.find(x=>x.part===groups[e.target.value][0]).id);
  $("#region").onchange = (e) =>
    choose(views.find((x) => x.part.id === e.target.value).id);
  $("#projection").onchange = (e) => choose(e.target.value);
  $("#star").onclick = () => {
    save("star:" + v.id, !value("star:" + v.id));
    render();
  };
  rate($("#confidence"),{id:"guide:"+v.id},value,save,()=>{
    save("read:"+v.id,true);
    render();
  });
  document.querySelectorAll("[data-photo]").forEach(
    b => {
      const frame = b.parentElement;
      const patient = frame.classList.contains("patient");
      const group = photosFor(v)[patient ? 0 : 1];
      let index = 0;
      const select = step => {
        index = (index + step + group.length) % group.length;
        b.dataset.photo = group[index];
        b.querySelector("img").src = imagePath(group[index]);
        b.querySelector("span").textContent = figureNotes[group[index]] || (patient ? "Patient position" : "Radiograph");
        frame.querySelector("small").textContent = (index + 1) + " / " + group.length;
      };
      const img = b.querySelector("img");
      const showFailure = () => {
        b.querySelector("span").textContent = "Image unavailable · Retry";
        img.hidden = true;
      };
      img.onerror = showFailure;
      img.onload = () => {
        img.hidden = false;
        b.querySelector("span").textContent = figureNotes[group[index]] || (patient ? "Patient position" : "Radiograph");
      };
      if (img.complete && !img.naturalWidth) showFailure();
      if (group.length > 1) {
        frame.querySelector(".prev").onclick = () => select(-1);
        frame.querySelector(".next").onclick = () => select(1);
      }
      b.onclick = () => {
        if (img.hidden) {
          img.src = imagePath(group[index])+"?retry="+Date.now();
          return;
        }
        openViewer(title(v), group, index, i => figureNotes[group[i]] || "", select, img.getAttribute("src"));
      };
    },
  );
}
const inCourse = (item,code) => [item.course,...(item.relatedCourses || [])].includes("RAD "+code);
const matchesUnit = (item,code,topic) => (!code || inCourse(item,code)) &&
  (!topic || item.unit.toLowerCase() === topic.toLowerCase());
const overrides=await json("card-overrides.json");
const deck = [
  ...views.map(v=>({
    id: v.id, course:"RAD 105",
    unit:Object.keys(groups).find(name=>groups[name].includes(v.part)),
    front:v.part.name+" · "+v.name+"\nWhat are the evaluation criteria?",
    back:v.evaluation.join("\n\n"), region:v.part.id
  })),
  ...questions.map(recallCard).filter(Boolean),
  ...customCards,
].map(item=>{
  const override=overrides[item.id];
  if(override)return {...item,front:override.front||item.front,back:override.back||item.back};
  return item;
});
function completion(pool, attempted,visual=true) {
  if (!pool.length) return "<small>No questions published yet</small>";
  const count = pool.filter(q=>attempted.has(q.id)).length;
  return `<small>${Math.round(100*count/pool.length)}% complete · ${count} of ${pool.length} questions attempted</small>${visual?bar(pool,x=>state(x)):""}`;
}
const standardDeck = deck.filter(standard);
const attemptedIds = () => new Set(entries("answer:").map(id=>value(id).id));
function classOverview() {
  const attempted = attemptedIds();
  return '<div class="overview courses">'+classes.map(c=>{
    const pool=classroom.filter(q=>codes(c).some(code=>inCourse(q,code)));
    const count=deck.filter(q=>standard(q)&&codes(c).some(code=>inCourse(q,code))).length;
    return `<a class="panel pad" style="--course:${c[2]}" href="#classes/${codes(c)[0]}"><span style="color:${c[2]}">${icon(c[1])} RAD ${codes(c).join(" / ")}</span>
      <h3>${esc(c[0])}</h3>${completion(pool,attempted)}
      <small>${count} flashcards · ${Object.values(c[3]).join(",").split(",").length} units</small></a>`;
  }).join("")+'</div>';
}
function course(c) {
  const attempted = attemptedIds();
  return back("classes","All classes")+`<h1>${esc(alias(c))}</h1>`+codes(c).map((code,i)=>{
    const pool=classroom.filter(q=>inCourse(q,code));
    return `<section class="panel pad block"><h2>${esc(level(c,i))} · RAD ${code}</h2>
      ${completion(pool,attempted)}
      ${code==="111" ? link("clinical/semester","RAD 111 semester tracker") : ""}
      <div class="study-actions">${link("practice/"+code,"Practice")}${link("flashcards/"+code,"Flashcards")}${link("exams/"+code,"Exam")}</div>
      ${c[3][code].split(",").map(unit=>{
        const path=code+"/"+encodeURIComponent(unit);
        const count=deck.filter(item=>standard(item)&&matchesUnit(item,code,unit)).length;
        return `<div class="unit-row"><div><strong>${esc(unit)}</strong>${completion(pool.filter(q=>matchesUnit(q,code,unit)),attempted)}</div>
          <div class="study-actions">${anatomyLink(unit)}${code==="105" && groups[unit]?link("topics/"+path,"Guides"):""}
          ${link("practice/"+path,"Practice")}${link("flashcards/"+path,"Flashcards ("+count+")")}</div></div>`;
      }).join("")}</section>`;
  }).join("");
}
function studyPage(mode,code,unit) {
  const cards = mode==="flashcards", exam = mode==="exams";
  if(code==="item"){
    const item=(cards?deck:questions).find(i=>i.id===decodeURIComponent(unit));
    main.innerHTML='<section class="panel pad study" id="study"></section>';
    if(!item){main.textContent="This item is no longer available.";return;}
    if(cards){
      flashcards($("#study"),[item],esc,save,value,1);
      $("#study [data-all]").click();
    }else quiz($("#study"),[item],false,esc,save,value,1);
    return;
  }
  const topic = decodeURIComponent(unit || "");
  const items = cards ? deck : exam ? questions : [...questions,...customCards];
  const imported = new Set(customCards);
  const courses = classes.flatMap(c=>codes(c).map((id,i)=>[id,level(c,i)]));
  const available = items.filter(item=>matchesUnit(item,code,""));
  const units = new Set(available.map(item=>item.unit));
  if (topic) units.add(topic);
  const pool = available.filter(item=>matchesUnit(item,code,topic));
  const chapters = new Map(pool.filter(q=>q.chapter && q.chapterTitle)
    .sort((a,b)=>a.chapter-b.chapter).map(q=>[String(q.chapter),q.chapterTitle]));
  const priorities = {
    "101":[["numbers","Exact numbers"],["historical","Historical · 2008"],["carlton","Carlton"],["bushong","Bushong"]],
    "105":[["registry","ARRT 2027 · listed & general"],["arrt-only","Registry only"],["supplemental","Supplemental"],["all","All reviewed sets"]],
    "106":[["first_pass","First pass"],["next_pass","Next pass"],["later_review","Later review"]],
  }[code] || [];
  const sets = [...new Set(pool.map(item=>item.deck).filter(Boolean))];
  const regions = parts.filter(part=>pool.some(item=>item.region===part.id));
  main.innerHTML = `${code ? back("classes/"+code,"Class") : ""}<h1>${routes[mode][1]}</h1>
    <p>${cards ? "Reveal the answer, then rate your recall to schedule the next review." :
      exam ? "Exam mode · Review answers and explanations after the last question." :
      "Practice · Get feedback after each question and schedule your next review."}</p>
    <div class="filters"><label>Class<select id="class-filter">${option("","All classes",!code)}
      ${courses.map(([id,name])=>option(id,name+" · RAD "+id,id===code)).join("")}</select></label>
    <label>Study set<select id="unit-filter">${option("","All units",!topic)}${[...units].map(u=>option(u,u,u===topic)).join("")}</select></label></div>
    <div class="filters study-filters">
    ${code && chapters.size ? `<label>Chapter<select id="chapter-filter">${option("","All chapters",true)}${[...chapters].map(([n,title])=>option(n,n+" · "+title,false)).join("")}</select></label>` : ""}
    ${priorities.length ? `<label>Focus<select id="scope-filter">${option("",code==="105"?"Classroom":"All",true)}${priorities.map(([id,name])=>option(id,name,false)).join("")}</select></label>` : ""}
    ${exam?"":`<label>Review status<select id="status-filter"><option value="">All statuses</option>${Object.entries(states).map(([k,n])=>option(k,n,location.hash.split("/")[3]===k)).join("")}</select></label>`}
    <label>Session size<select id="size-filter"><option>10</option><option selected>20</option><option>50</option><option>100</option><option value="0">Entire set</option></select></label>
    </div>
    ${sets.length ? `<label>Deck<select id="deck-filter">${option("","All decks",true)}${sets.map(name=>option(name,name,false)).join("")}</select></label>` : ""}
    ${regions.length ? `<label>Projection region<select id="part-filter">${option("","All in this set",true)}${regions.map(p=>option(p.id,p.name,false)).join("")}</select></label>` : ""}
    <section class="panel pad block study" id="study"></section>`;
  $("#class-filter").onchange=e=>location.hash=mode+"/"+e.target.value;
  $("#unit-filter").onchange=e=>location.hash=mode+"/"+(code||"")+"/"+encodeURIComponent(e.target.value);
  const host=$("#study");
  function start() {
    const part=$("#part-filter")?.value;
    const selected=$("#deck-filter")?.value;
    const scope=$("#scope-filter")?.value;
    const chapter=$("#chapter-filter")?.value;
    const limit=Number($("#size-filter").value);
    const focus = item => {
      if (chapter && String(item.chapter)!==chapter) return false;
      if (scope==="registry") return ["listed-projection","general-content"].includes(item.arrt2027Relevance);
      if (scope==="all") return true;
      if (scope==="numbers") return item.focus==="Exact numbers";
      if (scope==="historical") return item.tags?.includes("historical-2008");
      if (scope==="bushong" || scope==="carlton") return item.sourceBook?.toLowerCase().includes(scope);
      return scope ? item.studyScope===scope || item.studyPriority===scope : standard(item);
    };
    const selectedState=$("#status-filter")?.value;
    if(selectedState){
      latest={};
      for(const key of entries("answer:"))latest[value(key).id]??=records[key];
    }
    const filtered=pool.filter(item=>(!selectedState||state(item,mode)===selectedState)&&focus(item)&&(!part || item.region===part) && (!selected || item.deck===selected));
    const notes=filtered.filter(item=>imported.has(item));
    const list=cards ? filtered : filtered.filter(item=>!imported.has(item));
    if (!cards && notes.length && (selected || !list.length)) {
      flashcards(host,notes,esc,save,value,limit);
      return;
    }
    if (!list.length) {
      host.innerHTML = `<h2>No ${cards?"flashcards":"questions"} match this selection</h2>`+
        link((cards?"practice":"flashcards")+"/"+(code||"")+"/"+(unit||""),cards?"Practice questions":"Flashcards");
    } else if (cards) flashcards(host,list,esc,save,value,limit);
    else if (exam) {
      host.innerHTML=`<h2>${Math.min(limit||list.length,list.length)} of ${list.length} questions</h2><button class="primary">Start exam</button>`;
      host.querySelector("button").onclick=()=>quiz(host,list,true,esc,save,value,limit);
    } else {
      session(host,list,value,items=>quiz(host,items,false,esc,save,value,limit),limit);
      if (notes.length) {
        const review = document.createElement("button");
        review.className = "blue";
        review.textContent = "Review imported cards (" + notes.length + ")";
        review.onclick = () => flashcards(host,notes,esc,save,value,limit);
        host.append(review);
      }
    }
  }
  document.querySelectorAll(".study-filters select").forEach(input=>input.onchange=start);
  for (const filter of ["#part-filter","#deck-filter"]) {
    const input=$(filter);
    if (input) input.onchange=()=>{
      const other=$(filter==="#part-filter" ? "#deck-filter" : "#part-filter");
      if (other) other.value="";
      start();
    };
  }
  start();
}
function locked(id){
  return !!student().lockedBefore && records[id]?.time<student().lockedBefore;
}
function rollover(){
  const p=student();
  if(!p.lockedBefore || $("#tour"))return;
  if(!value("profile").lockedBefore)save("profile",p);
  if(!p.rotations?.length && !dialog.open && location.hash!=="#edit" && !sessionStorage.getItem("senior:"+user()?.uid)){
    sessionStorage.setItem("senior:"+user()?.uid,"1");
    modal('<h2>Welcome to senior year</h2><p>Your junior clinical records are read-only. Add your new assignments for Clinical IV and V.</p><a href="#edit" class="primary">Add senior sites</a>');
  }
}
const normalizeSearch=text=>String(text).toLowerCase().replace(/central ray/g,"cr").replace(/image receptor/g,"ir").replace(/posteroanterior/g,"pa").replace(/anteroposterior/g,"ap").replace(/kneecap/g,"patella").replace(/cervical spine/g,"c spine").replace(/[^a-z0-9]+/g," ").trim();
const projectionIndex=views.map(v=>({
  v,title:normalizeSearch(v.part.name+" "+v.name),
  text:normalizeSearch([v.part.name,v.name,v.part.region,v.cr.target,...v.purpose,...v.evaluation].join(" "))
}));
const searchRows=[];
function indexResult(kind,label,path,extra=""){
  searchRows.push({kind,label,path,text:normalizeSearch(label+" "+extra),title:normalizeSearch(label)});
}
for(const [name,rows] of Object.entries(anatomy)){
  indexResult("Anatomy & osteology",name,anatomyRoute(name));
  rows.forEach((r,i)=>indexResult("Anatomy & osteology",r.caption||r.figure,anatomyRoute(name)+"/"+i,name+" "+r.figure));
}
for(const c of classes)for(const [code,units] of Object.entries(c[3]))for(const unit of units.split(","))indexResult("Study topics",unit,"practice/"+code+"/"+encodeURIComponent(unit),"RAD "+code);
for(const q of deck)indexResult("Flashcards",q.front,"flashcards/item/"+encodeURIComponent(q.id),q.course+" "+q.unit+" "+q.back);
for(const q of questions)indexResult("Practice questions",studyText(q.question),"practice/item/"+encodeURIComponent(q.id),q.course+" "+q.topic+" "+q.answer);
function render() {
  rollover();
  latest={};
  for(const id of entries("answer:"))latest[value(id).id]??=records[id];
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
  const term=normalizeSearch(q);
  const terms=term.split(" ");
  const match=text=>term&&terms.every(t=>["pa","ap","ir","cr"].includes(t)?text.split(" ").includes(t):text.includes(t));
  const matches=text=>match(normalizeSearch(text));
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
  if(document.body.classList.contains("as-student") && owner()){
    const button=document.createElement("button");
    button.textContent="Exit student preview";
    button.onclick=()=>{document.body.classList.remove("as-student");location.hash="admin";render();};
    $("nav").append(button);
  }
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
    const results=projectionIndex.filter(r=>match(r.text))
      .sort((a,b)=>Number(!!match(b.title))-Number(!!match(a.title))).map(r=>r.v);
    if(results.length && !found.includes(classes[0]))found.push(classes[0]);
    const score=r=>r.title===term?0:r.title.startsWith(term)?1:r.title.includes(term)?2:match(r.title)?3:4;
    const grouped=new Map();
    for(const r of searchRows.filter(r=>match(r.text)).sort((a,b)=>score(a)-score(b))){
      if(!grouped.has(r.kind))grouped.set(r.kind,[]);
      if(grouped.get(r.kind).length<4)grouped.get(r.kind).push(r);
    }
    main.innerHTML="<h1>Search results</h1>"+
      (results.length?"<h2>Projections</h2>"+results.slice(0,6).map(v=>guideRow(v)).join(""):"")+
      (found.length?"<h2>Classes</h2>"+cards(found.slice(0,4)):"")+
      [...grouped].map(([kind,list])=>`<h2>${kind}</h2><div class="panel">${list.map(r=>`<a class="item" href="#${esc(r.path)}">${esc(r.label.slice(0,155))}</a>`).join("")}</div>`).join("")+
      (!found.length&&!results.length&&!grouped.size?"<p>No matches. Try a region or course code.</p>":"");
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
        const previous=student();
        if(previous.lockedBefore)Object.assign(profile,{stage:"Senior",lockedBefore:previous.lockedBefore,oldSites:previous.oldSites});
        else if(previous.stage==="Junior" && profile.stage==="Senior"){
          const archive=promote(previous,Date.now());
          profile.oldSites=archive.oldSites;
          profile.lockedBefore=archive.lockedBefore;
          profile.rotations=profile.rotations.filter(r=>["Clinical IV","Clinical V"].includes(r.term));
        } else if(profile.stage==="Junior"){
          profile.promoteAt=seniorDate(profile,records.profile?.time||Date.now());
        }
        save("profile", profile);
        location.hash = "profile";
      },
    );
    main.querySelector("form").oninput = (e) =>
      (e.currentTarget.dataset.changed = "true");
  } else if (route === "clinical") {
    tracker(main,code,requirements,entries,value,save,esc,body =>
      clinical(body, student(), entries, value, save, esc,locked),locked,student(),sites);
  } else if (route === "admin") {
    main.innerHTML = '<div id="admin"></div>';
    const host=$("#admin");
    import("./manager.js?v=11").then(({manager})=>manager(host,{owner,esc,deck,questions,views,classes,anatomy,sites,requirements,photosFor,banks,loadedBanks,tour,desktop,keys:()=>shortcuts(modal,true),admin,diagnostics:()=>({version:11,sync:status,questions:questions.length,cards:deck.length,projections:views.length})}));
  } else if (route === "criteria") {
    const start = find(code + "/" + unit) || last();
    main.innerHTML =
      back("guides/" + start.id, "Positioning guide") +
      `<h1>Projection quizzes</h1><section class="panel pad" id="drill"></section>`;
    drill($("#drill"), views, start, save, esc);
  } else if (route === "classes") {
    const c = classes.find((c) => codes(c).includes(code));
    const topic = decodeURIComponent(unit || "");
    if (page === "topics" && Object.hasOwn(groups, topic)) {
      main.innerHTML =
        back("classes/105", "Positioning I") +
        "<h1>" +
        esc(topic) +
        "</h1>" +
        anatomyLink(topic) +
        groups[topic]
          .map((p) =>
            guideRow(
              find(p.id + "/" + p.views[0].id),
              p.views.length + " projections",
            ),
          )
          .join("") +
        link("practice/105/" + unit, "Practice this unit") + link("flashcards/105/" + unit, "Flashcards");
      return;
    }
    main.innerHTML = c ? course(c) : "<h1>Classes</h1>" + classOverview();
  } else if(route==="guides" && !code && Object.hasOwn(states,location.hash.split("/")[3])){
    const k=location.hash.split("/")[3];
    main.innerHTML=back("progress","Progress")+"<h1>"+states[k]+"</h1>"+views.filter(x=>state(x,"guides")===k).map(v=>guideRow(v)).join("");
  } else if (route === "guides" && code === "anatomy") {
    showAnatomy(unit);
    const index=location.hash.split("/")[3];
    if(/^\d+$/.test(index))document.querySelectorAll(".reference")[Number(index)]?.click();
  } else if (route === "guides") {
    const v = find(code + "/" + unit) || last();
    if (!$("#tour") && (
      !value("visit:" + v.id) ||
      last() !== v ||
      new Date(records["visit:" + v.id].time).toDateString() !==
        new Date().toDateString()
    ))
      save("visit:" + v.id, true);
    main.innerHTML = guide(v, true);
    bind(v, true);
  } else if (route === "progress") {
    main.innerHTML =
      "<h1>Progress</h1>" +
      stats() +
      `<div class="overview study-summary"><section class="panel pad"><h3>Practice questions</h3>
        ${completion(classroom,attemptedIds(),false)}${breakdown(classroom,"practice")}${link("practice","Open practice")}</section>
        <section class="panel pad"><h3>Flashcards</h3>
        <p>${standardDeck.filter(item=>(value("card:"+item.id)||value("review:"+item.id)?.cardSeen)).length} of ${standardDeck.length} reviewed · ${standardDeck.filter(item=>due(item,value,true)).length} due or new</p>
        ${breakdown(standardDeck,"flashcards")}${link("flashcards","Study cards")}</section></div>
        <h2>Reviewed projections · ${views.filter(v=>value("read:"+v.id)).length} / ${views.length}</h2>${breakdown(views,"guides")}
        <div class="overview regions">${Object.entries(groups).map(([name,list])=>`<section class="panel pad"><h3>${name}</h3>${progress(list)}</section>`).join("")}</div>`;
  } else if (route === "bookmarks") {
    const saved = views.filter((v) => value("star:" + v.id));
    main.innerHTML =
      "<h1>Bookmarks</h1>" +
      (saved.length
        ? saved.map((v) => guideRow(v)).join("")
        : "<p>Use the bookmark icon on a projection to save it here.</p>" +
          link("guides", "Browse guides"));
  } else {
    studyPage(route,code,unit);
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
const flushActivity=trackActivity(value,save);
window.addEventListener("focus",()=>{
  if(!$("dialog[open]") && ["#progress","#classes"].includes(location.hash))render();
});
window.onhashchange = () => {
  flushActivity();
  updateMenu();
  search.value = "";
  scrollTo(0, 0);
  render();
};

let firstAuth = true;
watchAccounts(() => {
  if (dialog.open) dialog.close();
  if (!firstAuth && user() && !value("profile")) location.hash = "edit";
  if (!firstAuth && !user()) {document.body.classList.remove("as-student"); location.hash = "home";}
  if(firstAuth && !localStorage.getItem("tour11") && ["","#home"].includes(location.hash) && !dialog.open)setTimeout(()=>{if(!dialog.open && ["","#home"].includes(location.hash))tour();},350);
  firstAuth = false;
  render();
},flushActivity);
main.addEventListener("input", e => {
  if (location.hash.startsWith("#clinical") && e.target.form) e.target.form.dataset.changed = "true";
});
window.addEventListener("study-update", (e) => {
  if ($("dialog[open]")) return;
  if(e.detail)rollover();
  if (location.hash.startsWith("#clinical") && !main.querySelector("form[data-changed]")) {
    const opened=new Set([...main.querySelectorAll("details[open]")].map(el=>el.dataset.group));
    render();
    for(const el of main.querySelectorAll("details[data-group]")) el.open=opened.has(el.dataset.group);
    return;
  }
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
