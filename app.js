import {studySets} from "./sets.js?v=28";
import { studyLibrary, standard, badge, registry } from "./scope.js";
import {dashboard,bookmarks} from "./personal.js?v=27";
import {selectStudy} from "./selector.js?v=27";
import {configureFlags} from "./flags.js";
import {bounded} from "./intervals.js";
import {tour,shortcuts,keyboard} from "./onboarding.js?v=13";
import {studyText} from "./study-text.js";
import {seniorDate,promote} from "./year.js";
import {states,status as masteryStatus,bar} from "./mastery.js";
import { guideView, bindCriteria, criteriaAnswer, criteriaSearch } from "./criteria.js?v=24";
import { catalog } from "./catalog.js";
import { trackActivity } from "./activity.js?v=16";
import { tracker, documents } from "./clinical.js?v=13";
import { recallCard } from "./study-text.js";
import { rate, due } from "./review.js?v=27";
import { drill } from "./drill.js?v=25";
import { locations, profileForm, colors, sites } from "./student.js?v=14";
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
} from "./account.js?v=19";
import { selectable } from "./quiz.js?v=27";
function routeText(part=""){
  try{return decodeURIComponent(part);}catch{return "";}
}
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
const value = id => id.startsWith("review:")?bounded(records[id])?.value:records[id]?.value;
configureFlags(owner,value,save);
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
  math: ["scale", "Math Lab"],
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
const bankList=json("banks.json");
const [banks, loadedBanks, classes, { parts: allParts }, media, prePractice,
  requirements, references, anatomy, overrides, extraCards, criteriaData] = await Promise.all([
  bankList,
  bankList.then(paths=>Promise.all(paths.map(json))),
  ...["classes.json", "guides/projections.json", "media.json", "pre-practice.json",
    "competencies.json", "references.json", "anatomy.json", "card-overrides.json"].map(json),
  json("flashcards.json").catch(error=>{console.warn(error);return []}),
  json("guides/evaluation-criteria.json").catch(error=>{console.warn(error);return null}),
]).catch((error) => {
  main.textContent = "Library unavailable. Reload to retry.";
  throw error;
});

const originals = catalog(loadedBanks.flat());
const questions = originals.map(q=>prePractice[q.id] ? {...q,...prePractice[q.id]} : q);
const allChoices = questions.filter(q=>q.reviewStatus!=="pending-source-verification" && selectable(q));
const allViews = allParts.flatMap(part => part.views.map(v => guideView(part,v,criteriaData)));
const customCards = catalog(extraCards,questions.map(q=>q.id.split("~rev:")[0]));
catalog(allViews,[...questions,...customCards].map(q=>q.id.split("~rev:")[0]));
const sectionOf = part => part.region==="Pelvis and hip"?"Hip and pelvis":part.region;
let parts, groups, views, choices, classroom, deck, standardDeck, projectionIndex;
let arrt = localStorage.getItem("arrt") === "on";
let supplements = localStorage.getItem("guideExtras") === "on";
const find = (id) => views.find((v) => v.id === id);
const first = "elbow/lateral";
function last() {
  for (const key of entries("visit:")) {
    const v = find(key.slice(6));
    if (v) return v;
  }
  return find(first);
}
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
// Browsers can consume the first tap to stop a fling without firing click.
// Only handle short, stationary taps that start and finish on the same control.
const pageScroll = $("#page-scroll");
let lastScroll = -Infinity;
pageScroll?.addEventListener("scroll", () => { lastScroll = performance.now(); });
for (const root of [$("#menu"), $("#navigation")]) {
  let tap;
  const control = t => document.elementFromPoint(t.clientX, t.clientY)?.closest("#menu, #navigation a, #navigation button");
  root.addEventListener("touchstart", e => {
    tap = null;
    if (e.touches.length !== 1 || performance.now() - lastScroll > 120) return;
    const t = e.touches[0];
    const target = control(t);
    if (target && root.contains(target))
      tap = {target, x:t.clientX, y:t.clientY, start:e.timeStamp};
  }, {passive:true});
  const moved = t => Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 9;
  root.addEventListener("touchmove", e => {
    if (tap && (e.touches.length !== 1 || moved(e.touches[0]))) tap = null;
  }, {passive:true});
  root.addEventListener("touchcancel", () => { tap = null; });
  root.addEventListener("touchend", e => {
    if (!tap) return;
    const t = e.changedTouches[0];
    const {target, start} = tap;
    const valid = !e.touches.length && !moved(t) && e.timeStamp - start < 400 && control(t) === target;
    tap = null;
    if (!valid || !e.cancelable || e.defaultPrevented) return;
    e.preventDefault();
    target.click();
  }, {passive:false});
}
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
let retryAfter=0;
function account() {
  updateMenu();
  modal(`<div class="preferences"><h2>Settings</h2>
  <div class="row"><strong>Appearance</strong><button id="appearance" class="primary"></button></div>
  <div class="row"><strong>ARRT mode</strong><button id="registry-setting"></button></div>
  <small>Include extra registry material outside class on this device.</small>
  <div class="row"><strong>Supplemental guides and quizzes</strong><button id="guide-extras"></button></div>
  <div class="row"><strong>Sidebar</strong><button id="sidebar-mode"></button></div>
  <div class="row"><label for="page-transition"><strong>Page transition</strong></label>
    <select id="page-transition">
      <option value="default">Original</option>
      <option value="fade">Soft fade</option>
      <option value="lift">Gentle lift</option>
      <option value="slide">Side glide</option>
    </select>
  </div>
  <small>Applies when switching sections on this device. Respects reduced motion.</small>
  <div class="study-actions"><button id="tour-start">Replay site tour</button>${desktop()?'<button id="key-help">Keyboard shortcuts</button>':""}</div>
  <section><h3>${esc(displayName() || "Guest")}</h3><small>${esc(user()?.email)}</small>
  <p data-status>${esc(status)}</p>
  ${user() ? '<a href="#edit" class="blue">Edit profile, daily goal & clinical sites</a><p>Progress saves on this device and syncs about once a minute during study. Pending changes retry when you reconnect or reopen this browser.</p><div class="row">'+button("sync-now","Retry sync")+button("logout","Sign out")+'</div><details><summary>Guest activity</summary>'+button("import","Import guest study activity")+'</details>' : '<div id="signin"></div>'}</section>
  <a class="blue" href="privacy.html">Privacy & storage</a></div>`);
  const transition = $("#page-transition");
  transition.value = localStorage.getItem("pageTransition") || "default";
  transition.onchange = () => localStorage.setItem("pageTransition", transition.value);
  $("#tour-start").onclick=()=>tour();
  if($("#key-help"))$("#key-help").onclick=()=>shortcuts(modal,true);
  const refresh = () => {
    $("#registry-setting").textContent=arrt?"On":"Off";
    $("#guide-extras").textContent=supplements?"On":"Off";
    $("#appearance").textContent = document.body.classList.contains("light") ? "Use dark mode" : "Use light mode";
    $("#sidebar-mode").textContent = localStorage.getItem("compact")==="true" ? "Expand on desktop" : "Collapse on desktop";
  };
  refresh();
  $("#registry-setting").onclick=()=>{changeScope("arrt");refresh();};
  $("#guide-extras").onclick=()=>{changeScope("guideExtras");refresh();};
  $("#appearance").onclick = () => { $("#theme").click(); refresh(); };
  $("#sidebar-mode").onclick = () => {
    localStorage.setItem("compact",String(localStorage.getItem("compact")!=="true"));
    updateMenu(); refresh();
  };
  if (user()) {
    const retry=$("#sync-now");
    function enableRetry(){
      const remaining=retryAfter-Date.now();
      retry.disabled=remaining>0;
      retry.textContent=remaining>0?"Sync requested":"Retry sync";
      if(remaining>0)setTimeout(enableRetry,remaining);
    }
    enableRetry();
    retry.onclick=()=>{
      if(Date.now()<retryAfter)return;
      retryAfter=Date.now()+15000;
      enableRetry();
      sync();
    };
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
 ${breakdown(views,"guides")}${Object.entries(groups).map(([name,list])=>`<details class="region-progress"><summary>${esc(name)} · ${views.filter(v=>list.includes(v.part)&&state(v,"guides")==="good").length} / ${views.filter(v=>list.includes(v.part)).length} confident</summary>${progress(list)}</details>`).join("")}</div>
 <div class="panel pad"><h3>Account</h3><p id="status">${esc(status)}</p><div class="row"><a class="blue" href="privacy.html">Privacy & storage</a>${button("profile-account", user() ? "Account settings" : "Sign in")}</div></div></div></div>`;
  const hero = $(".hero");
  hero.style.setProperty("--accent", colors[profile.color] || colors.Blue);
  if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(profile.cover))
    hero.style.setProperty("--cover", 'url("' + profile.cover + '")');
  $("#profile-account").onclick = account;
}
function routines(code) {
  const name = routeText(code);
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
 <h1>Ready to study${name ? ", " + esc(name.split(" ")[0]) : ""}?</h1>${stats(true)}
 <small id="sync-warning" hidden></small><div id="notice" hidden></div></section>`;
}
// The catalog survives edits to guide text. New views can also supply their own files.

const figureNotes = {
  "figures/3.45.jpg": "A · Left lateral  /  B · Right lateral",
  "figures/3.47.jpg": "LAO", "figures/3.49.jpg": "LAO",
  "figures/3.48.jpg": "RAO", "figures/3.51.jpg": "RAO",
  "figures/3.53.jpg": "LPO", "figures/3.55.jpg": "LPO",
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
  return `<a class="item" href="#guides/${v.id}">${image ? `<img loading="lazy" decoding="async" src="${imagePath(image)}" alt="">` : icon("book-open")}<div>${esc(v.part.name)} ${badge(v)}<small>${esc(caption || v.name)}</small></div>${icon("chevron-right")}</a>`;
}
let latest={};
function state(item,mode="practice"){
  const id=item.id;
  if(mode==="guides") return masteryStatus(bounded(records["review:guide:"+id]) || (value("read:"+id)?records["read:"+id]:null));
  const review=records["review:"+id];
  if(mode==="flashcards"){
    const legacy=value("card:"+id)?records["card:"+id]:null;
    return masteryStatus(bounded(review?.value.cardRating) || (review?.value.cardSeen?bounded(review):legacy));
  }
  return masteryStatus(latest[id]?(bounded(review?.value.practiceRating) || (review?.value.cardSeen?null:bounded(review))):null,latest[id]);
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
function stats(home=false) {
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
  const today=new Date().toDateString();
  const daily=attempts.filter(k=>new Date(records[k].time).toDateString()===today);
  const exams=daily.filter(k=>value(k).exam);
  const logs=entries("activity:").filter(k=>k.endsWith(":"+today)).map(value);
  const sum=k=>logs.reduce((n,r)=>n+(r[k]||0),0);
  const correct=list=>list.filter(k=>value(k).correct).length;
  const minutes=Math.floor(sum("ms")/60000);
  return `<div class="stats panel">${[
    ["flame", streak, "Day streak"],
    ["target", accuracy, "All-time accuracy"],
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
    ...(home?[
      ["copy",sum("rated"),"Cards rated today"],
      ["target",daily.length?Math.round(100*correct(daily)/daily.length)+"%":"—","Today’s accuracy"],
      ["clipboard-check",sum("exams"),"Exams today"],
      ["chart-no-axes-column",minutes?minutes+"m":sum("ms")?"<1m":"0m","Active today"],
      ["copy",sum("cards"),"Cards viewed today"],
      ["circle-check",correct(exams)+" / "+exams.length,"Exam answers right today"]
    ]:[]),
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
  return `<aside><div class="row"><h3><a class="site-heading" href="#clinical">My clinical sites</a></h3></div>${locations(student(), esc)}
 <h3>Projection review</h3><div class="panel pad"><small>${title(last())}</small>
 <div class="study-actions">${link("criteria/"+last().id,"Quick quiz")}${link("flashcards/item/"+encodeURIComponent(last().id),"Review card")}</div></div>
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
  </div>
    ${Object.hasOwn(anatomy,topic)?`<a class="related" href="#${anatomyRoute(topic)}">${esc(topic)} anatomy</a>`:""}`;
}
function showAnatomy(unit) {
  const topic = routeText(unit || "");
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
  const related = requirements.find(r=>r.id===v.competency);
  const technique = (related?field("Related program competency", [related.name+" · "+related.kind]):"") + field("Precautions",v.precautions) + field("IR", v.ir.map(s=>s.replace(/lengthwise/gi,"LW").replace(/crosswise/gi,"CW"))) + field("Collimation", v.collimation) + field("SID", v.sid);
  return `${full ? guideTabs(region) : ""}<div class="row"><h2>${full ? title(v) : "Positioning guide"}</h2>${full ? "" : link("guides/" + v.id, "Open full guide")}</div>
 <div class="panel guide"><div class="row"><div class="postures">${v.studyScope==="supplemental"?"<small>Supplemental</small>":""}${positions.map(name => `<b data-pose="${esc(name)}">${esc(name)}</b>`).join("")}${v.respiration?`<b class="breath">Respiration · ${esc(v.respiration.replace("Suspend.","Suspend breathing").replace(/^As AP( axial)?: /,""))}</b>`:""}</div>
 <div class="guide-tools">${badge(v)}<button id="star" aria-label="Bookmark projection" aria-pressed="${!!saved}">${icon("bookmark")}</button></div></div>
 <div class="filters anatomy-filter"><label>Section<select id="section">${Object.keys(groups).map(n=>option(n,n,n===region)).join("")}</select></label><label>Region<select id="region">${groups[region].map((p) => option(p.id, p.name, p === v.part)).join("")}</select></label>
 <label>Projection<select id="projection">${v.part.views.map((x) => option(v.part.id + "/" + x.id, x.name+(registry(x)?" · ARRT":""), x.id === v.id.split("/")[1])).join("")}</select></label></div>
 <div class="purpose">${field("Purpose:",v.purpose)}</div><div class="projection">
 <div class="photos">${photo(files[0], "Patient position")}${photo(files[1], "Radiograph")}</div>
 <div class="setup">${field("Positioning", position)}${field("CR", [v.cr.angle + " · " + v.cr.target, ...v.cr.notes])}</div>
 <section class="evaluation"></section>
 </div>
 ${sharedReference(v)}
 <details class="technique"><summary>Other details ${v.precautions?.length?" · ⚠ Precautions":""}</summary><div class="notes">${technique}</div></details>
 ${due({id:"guide:"+v.id},value)?'<div id="confidence">How well do you know this?</div>':`<p class="saved-rating">✓ Reviewed · Next review ${new Date(value("review:guide:"+v.id).due).toLocaleString()} <button class="blue" id="undo-review">Undo</button></p>`}
 <div class="row controls"><a href="#guides/${views.at(idx-1).id}" aria-label="Previous projection">← Previous</a><a href="#guides/${views[(idx+1)%views.length].id}">Next →</a></div></div>
 ${button("report","Report an issue")}`;
}
const pendingReports=new Set();
function bind(v, full) {
  bindCriteria($(".guide .evaluation"),v,esc);
  const ref = references.shared[v.mediaKey || v.id];
  if (ref) $("#shared-ref").onclick = () =>
    openViewer("Shared reference · "+title(v), [ref.file], 0, () => ref.caption);
  if ($("#report"))
    $("#report").onclick = () => {
      if(!user()){
        modal(`<h2>Report an issue</h2><p>${title(v)}</p><p>Sign in to send your report.</p><button id="sign-report">Sign in</button>`);
        $("#sign-report").onclick=account;
        return;
      }
      const item=v.part.name+" · "+v.name+" ("+v.id+")";
      modal(`<form id="issue"><h2>Report an issue</h2><p>${title(v)}</p><textarea required maxlength="800" placeholder="Describe the problem"></textarea><button class="primary">Send report</button><p role="status"></p></form>`);
      $("#issue").onsubmit=async e=>{
        e.preventDefault();
        const form=e.target,submit=form.querySelector("button"),message=form.querySelector("p[role]");
        const text=form.querySelector("textarea").value.trim();
        if(submit.disabled || !text)return;
        if(!user()){message.textContent="Sign in again to send this report.";return;}
        const recent="reported:"+user().uid, key=recent+":"+v.id;
        if(pendingReports.has(recent)||Date.now()-Number(localStorage.getItem(recent))<15000){message.textContent="Please wait 15 seconds between reports.";return;}
        if(Date.now()-Number(localStorage.getItem(key))<60000){message.textContent="Please wait a minute before reporting this guide again.";return;}
        submit.disabled=true;
        try{
          pendingReports.add(recent);
          await report(item,text);
          localStorage.setItem(recent,Date.now());
          localStorage.setItem(key,Date.now());
          if(form.isConnected)form.innerHTML="<h2>Report sent</h2><p>Thank you for helping improve this guide.</p>";
        }catch{
          submit.disabled=false;
          message.textContent="Check your connection and retry.";
        }finally{pendingReports.delete(recent);}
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
  if($("#undo-review"))$("#undo-review").onclick=e=>{
    if(!e.currentTarget.isConnected)return;
    save("review:guide:"+v.id,null);
    save("read:"+v.id,false);
    render();
  };
  if($("#confidence"))rate($("#confidence"),{id:"guide:"+v.id},value,save,()=>{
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

const allCards = [
  ...allViews.filter(v=>v.criteria).map(v=>({
    id: v.id, course:"RAD 105",
    unit:sectionOf(v.part),
    front:v.part.name+" · "+v.name+"\nWhat are the evaluation criteria?",
    back:criteriaAnswer(v), region:v.part.id, studyScope:v.studyScope
  })),
  ...originals.filter(q=>q.reviewStatus!=="pending-source-verification").map(recallCard).filter(Boolean),
  ...customCards,
].map(item=>{
  const override=overrides[item.id];
  if(override && allViews.some(v=>v.id===item.id))return item;
  if(override)return {...item,front:override.front||item.front,back:override.back||item.back};
  return item;
});
function completion(pool, attempted,visual=true) {
  if (!pool.length) return "<small>No questions published yet</small>";
  const count = pool.filter(q=>attempted.has(q.id)).length;
  return `<small>${Math.round(100*count/pool.length)}% complete · ${count} of ${pool.length} questions attempted</small>${visual?bar(pool,x=>state(x)):""}`;
}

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
    return `<section class="panel pad block course-level" data-code="${code}"><details><summary><h2>${esc(level(c,i))} · RAD ${code}</h2>
      ${completion(pool,attempted)}</summary>
      ${code==="111" ? link("clinical/semester","RAD 111 semester tracker") : ""}
      <div class="study-actions">${link("practice/"+code,"Practice")}${link("flashcards/"+code,"Flashcards")}${link("exams/"+code,"Exam")}</div>
      ${c[3][code].split(",").map(unit=>{
        const path=code+"/"+encodeURIComponent(unit);
        const count=deck.filter(item=>standard(item)&&matchesUnit(item,code,unit)).length;
        return `<div class="unit-row"><div><strong>${esc(unit)}</strong>${completion(pool.filter(q=>matchesUnit(q,code,unit)),attempted)}</div>
          <div class="study-actions">${anatomyLink(unit)}${code==="105" && groups[unit]?link("topics/"+path,"Guides"):""}
          ${link("practice/"+path,"Practice")}${link("flashcards/"+path,"Flashcards ("+count+")")}</div></div>`;
      }).join("")}</details></section>`;
  }).join("");
}
let refreshStudy;
function studyPage(mode,code,unit) {
  const cards = mode==="flashcards", exam = mode==="exams";
  const items=cards?deck:choices;
  const sets=exam?null:studySets({main,mode,items,esc,save,value,state,uid:user()?.uid});
  if(sets && code==="session") return sets.open(unit);
  if(sets && code==="item") return sets.single(routeText(unit));
  refreshStudy = selectStudy({main,mode,code,topic:routeText(unit||""),classes,codes,level,inCourse,items,deck,esc,value,save,state,standard,launch:sets?.launch,classify:sets?.classify});
  sets?.offer();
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
const searchRows=[];
function refreshLibrary(){
  ({parts, choices, deck} = studyLibrary(allParts,allChoices,allCards,arrt,supplements));
  classroom = choices.filter(standard);
  standardDeck = deck.filter(standard);
  groups = {};
  for(const part of parts) (groups[sectionOf(part)]??=[]).push(part);
  views = parts.flatMap(part=>part.views.map(v=>guideView(part,v,criteriaData)));
  $("#arrt").setAttribute("aria-checked", String(arrt));
  searchRows.length = 0;
  projectionIndex=views.map(v=>({
    v,title:normalizeSearch(v.part.name+" "+v.name),
    text:normalizeSearch([v.part.name,v.name,v.part.region,v.cr.target,...v.purpose,criteriaSearch(v)].join(" "))
  }));
  function indexResult(kind,label,path,extra="",item={}){
    searchRows.push({badge:badge(item),kind,label,path,text:normalizeSearch(label+" "+extra),title:normalizeSearch(label)});
  }
  for(const [name,rows] of Object.entries(anatomy)){
    indexResult("Anatomy & osteology",name,anatomyRoute(name));
    rows.forEach((r,i)=>indexResult("Anatomy & osteology",r.caption||r.figure,anatomyRoute(name)+"/"+i,name+" "+r.figure));
  }
  for(const c of classes)for(const [code,units] of Object.entries(c[3]))for(const unit of units.split(","))indexResult("Study topics",unit,"practice/"+code+"/"+encodeURIComponent(unit),"RAD "+code);
  for(const q of deck){
    const expanded=q.region?find(q.id)?.criteria?.complete:[];
    indexResult("Flashcards",q.front,"flashcards/item/"+encodeURIComponent(q.id),[q.course,q.unit,q.back,...(expanded||[])].join(" "),q);
  }
  for(const q of choices)indexResult("Practice questions",studyText(q.question),"practice/item/"+encodeURIComponent(q.id),q.course+" "+q.topic+" "+q.answer,q);
}
refreshLibrary();
function changeScope(key) {
  const studying = main.querySelector("#drill form");
  if (activeExam || (studying && !confirm("Change study material and end this session? Saved answers will be kept."))) return;
  if(key==="arrt") arrt=!arrt;
  else supplements=!supplements;
  localStorage.setItem(key,(key==="arrt"?arrt:supplements)?"on":"off");
  refreshLibrary();
  if (refreshStudy && $("#builder")) return refreshStudy(choices,deck);
  // Leave unsaved forms, the admin library and independent Math Lab intact.
  if(search.value.trim() || !/^#(math|edit|clinical|admin)(\/|$)/.test(location.hash)) render();
}
$("#arrt").onclick=()=>changeScope("arrt");
let mathLab;
function render(){
  const selectors=["nav a.active",".clinical-tabs [aria-current]",".guide-tabs [aria-current]",".lab-tabs [aria-current]"];
  const before=selectors.map(sel=>$(sel)?.getBoundingClientRect());
  drawPage();
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  selectors.forEach((sel,i)=>{
    const a=before[i], node=$(sel);
    if(!a?.width || !node)return;
    const b=node.getBoundingClientRect();
    if(!b.width || (a.x===b.x && a.y===b.y))return;
    const slide=document.createElement("span");
    slide.className="glide";
    node.prepend(slide);
    const motion=slide.animate([{transform:`translate(${a.x-b.x}px,${a.y-b.y}px) scale(${a.width/b.width},${a.height/b.height})`},{transform:"none"}],{duration:320,easing:"cubic-bezier(.2,.82,.24,1)"});
    motion.onfinish=()=>slide.remove();
  });
}
const rail = $("#navigation");
function fitSidebar() {
  const more = $("#nav-more");
  if (!more || !rail.clientHeight) return;
  rail.classList.remove("tight");
  rail.querySelectorAll(".in-more").forEach(a => a.classList.remove("in-more"));
  more.hidden = true;
  if (rail.scrollHeight <= rail.clientHeight) return;
  rail.classList.add("tight");
  if (rail.scrollHeight <= rail.clientHeight) return;

  more.hidden = false;
  const links = [...rail.querySelectorAll("a")].filter(a => a.offsetHeight);
  // Reserve room for More and keep the original route order.
  let remaining = rail.scrollHeight - rail.clientHeight;
  for (const link of links.reverse()) {
    if (remaining <= 0) break;
    remaining -= link.offsetHeight;
    link.classList.add("in-more");
  }
  more.classList.toggle("active", !!rail.querySelector(".in-more.active"));
}
new ResizeObserver(fitSidebar).observe(rail);

function showMore() {
  const links = [...rail.querySelectorAll(".in-more")];
  modal('<h2>More</h2><div id="more-links"></div>');
  const list = $("#more-links");
  for (const link of links) {
    const copy = link.cloneNode(true);
    copy.classList.remove("in-more");
    copy.querySelector(".glide")?.remove();
    copy.onclick = () => { dialog.close(); updateMenu(); };
    list.append(copy);
  }
}

function drawPage() {
  refreshStudy = null;
  rollover();
  if(!search.value.trim()){
    latest=Object.create(null);
    for(const id of entries("answer:"))latest[value(id).id]??=records[id];
  }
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
  $(".workspaces").classList.toggle("is-math",route==="math");
  for(const tab of document.querySelectorAll(".workspaces a")){
    if(tab.classList.contains("math-brand")===(route==="math")) tab.setAttribute("aria-current","page");
    else tab.removeAttribute("aria-current");
  }
  const q = search.value.trim().toLowerCase();
  const term=normalizeSearch(q);
  const terms=term.split(" ");
  const match=text=>term&&terms.every(t=>["pa","ap","ir","cr"].includes(t)?text.split(" ").includes(t):text.includes(t));
  const matches=text=>match(normalizeSearch(text));
  // Keep touch targets and the rail's own scroll position stable during refreshes.
  const nav = $("#navigation");
  const isOwner = !!owner();
  if (nav.dataset.owner !== String(isOwner)) {
    nav.dataset.owner = String(isOwner);
    nav.innerHTML =
      Object.entries(
        isOwner ? { ...routes, admin: ["shield-plus", "Admin"] } : routes,
      )
        .map(
          ([id, [i, label]]) =>
            `<a title="${label}" aria-label="${label}" href="#${id}">${icon(i)}${label}</a>`,
        )
        .join("") +
      `<button id="nav-more" aria-label="More" title="More" aria-haspopup="dialog" hidden>${icon("menu")}More</button><div class="foot">${button("settings", icon("settings") + "Account settings")}<small>SUNY Orange<br>Radiologic Technology</small></div>`;
    $("#settings").setAttribute("aria-label", "Account settings");
    $("#settings").title = "Account settings";
    $("#settings").onclick = account;
    $("#nav-more").onclick = showMore;
  }
  for (const link of nav.querySelectorAll("a")) {
    const active = !q && link.hash === "#" + route;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  $("#account").setAttribute("aria-label", displayName() || "Sign in");
  $("#account").innerHTML =
    avatar() +
    "<span>" +
    esc(user() ? displayName() || "Account" : "Sign in") +
    "</span>";
  main.className = "";
  nav.querySelector("[data-exit-preview]")?.remove();
  if(document.body.classList.contains("as-student") && isOwner){
    const button=document.createElement("button");
    button.dataset.exitPreview="";
    button.textContent="Exit student preview";
    button.onclick=()=>{document.body.classList.remove("as-student");location.hash="admin";render();};
    $("nav").append(button);
  }
  fitSidebar();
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
      [...grouped].map(([kind,list])=>`<h2>${kind}</h2><div class="panel">${list.map(r=>`<a class="item" href="#${esc(r.path)}">${r.badge}${esc(r.label.slice(0,155))}</a>`).join("")}</div>`).join("")+
      (!found.length&&!results.length&&!grouped.size?"<p>No matches. Try a region or course code.</p>":"");
    return;
  }
  if (["guides","criteria"].includes(route) && code && unit &&
      !find(code+"/"+unit) && allViews.some(v=>v.id===code+"/"+unit)) {
    main.innerHTML = '<p>This projection is hidden by your study settings.</p>'+link("guides","Browse available guides");
    return;
  }
  if (route === "home") {
    main.className = "dashboard";
    main.innerHTML =
      banner() +
      `<div class="center"><div id="term"></div>${guide(last(), false)}</div>` +
      side();
    dashboard({host:$("#term"),classes,profile:student(),account:user()?.uid||"guest",icon,render})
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
  } else if (route === "math") {
    const show = () => mathLab(main, { code, unit, esc, uid: user()?.uid });
    if (mathLab) show();
    else {
      const holder = document.createElement("div");
      main.replaceChildren(holder);
      import("./math/lab.js?v=27").then(({ lab }) => {
        mathLab = lab;
        if (holder.isConnected) show();
      }).catch(() => {
        if (holder.isConnected) holder.textContent = "Math Lab could not load. Reload to try again.";
      });
    }
  } else if (route === "clinical") {
    tracker(main,code,requirements,entries,value,save,esc,locations,locked,student(),sites);
  } else if (route === "admin") {
    main.innerHTML = '<div id="admin"></div>';
    const host=$("#admin");
    import("./manager.js?v=29").then(({manager})=>manager(host,{owner,entries,value,save,esc,deck:allCards,questions,views:allViews,classes,anatomy,sites,requirements,photosFor,banks,loadedBanks,tour,desktop,keys:()=>shortcuts(modal,true),admin,diagnostics:()=>({version:13,sync:status,questions:questions.length,cards:allCards.length,projections:allViews.length})}));
  } else if (route === "criteria") {
    const start = find(code + "/" + unit) || last();
    main.innerHTML =
      back("guides/" + start.id, "Positioning guide") +
      `<h1>Projection quizzes</h1><section class="panel pad study" id="drill"></section>`;
    drill($("#drill"), views, start, save, esc, !!code, value);
  } else if (route === "classes") {
    const c = classes.find((c) => codes(c).includes(code));
    const topic = routeText(unit || "");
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
    if(c&&unit==="level"){const node=main.querySelector(`[data-code="${code}"]`);node.querySelector("details").open=true;requestAnimationFrame(()=>node.scrollIntoView({block:"nearest"}))}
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
      '<h1>Progress</h1>' +
      stats() +
      `<div class="overview study-summary"><section class="panel pad"><h3>Practice questions</h3>
        ${completion(classroom,attemptedIds(),false)}${breakdown(classroom,"practice")}${link("practice","Open practice")}</section>
        <section class="panel pad"><h3>Flashcards</h3>
        <p>${standardDeck.filter(item=>(value("card:"+item.id)||value("review:"+item.id)?.cardSeen)).length} of ${standardDeck.length} reviewed · ${standardDeck.filter(item=>due(item,value,true)).length} due or new</p>
        ${breakdown(standardDeck,"flashcards")}${link("flashcards","Study cards")}</section></div>
        <h2>Reviewed projections · ${views.filter(v=>value("read:"+v.id)).length} / ${views.length}</h2>${breakdown(views,"guides")}
        <div class="overview regions">${Object.entries(groups).map(([name,list])=>`<section class="panel pad"><h3>${name}</h3>${progress(list)}</section>`).join("")}</div>`;
  } else if (route === "bookmarks") {
    bookmarks(main,{views,choices,deck,entries,esc,guideRow})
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
let activeExam=null;
function examMode(active){
  activeExam=active?location.hash:null;
  search.disabled=active;
  $("#arrt").disabled=active;
  if($("#builder"))$("#builder").hidden=active;
  if(!active)$("#end-exam")?.remove();
  else {
    const end=document.createElement("button");
    end.id="end-exam";
    end.textContent="Leave exam";
    end.onclick=()=>{if(leaveExam())render();};
    $("#study").before(end);
  }
}
function leaveExam(){
  if(!activeExam)return true;
  if(!confirm("Leave this exam? Your submitted answers are saved, but you’ll lose this exam session."))return false;
  examMode(false);
  return true;
}
window.addEventListener("exam-start",()=>examMode(true));
window.addEventListener("exam-end",()=>examMode(false));
window.addEventListener("beforeunload",e=>{
  if(activeExam || $("#study[data-temporary]")){e.preventDefault();e.returnValue=true;}
});
document.addEventListener("click",e=>{
  if(!activeExam||!e.target.closest("a"))return;
  if(!leaveExam()){e.preventDefault();e.stopImmediatePropagation();}
},true);
// Another tab has moved this set forward. Restore its saved prompt before
// accepting another response, without disturbing unrelated study modes.
window.addEventListener("storage", e => {
  const [mode,route]=location.hash.slice(1).split("/");
  if(route==="session" && e.key==="unfinished:v1:"+(user()?.uid||"guest")+":"+mode && !search.value) render();
});
// Animate only section changes. Study prompts and form updates stay still.
let pageMotion;
function transitionPage(oldURL) {
  pageMotion?.cancel();
  const previous = new URL(oldURL).hash.slice(1).split("/")[0] || "home";
  const next = location.hash.slice(1).split("/")[0] || "home";
  if (previous === next || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const order = [...Object.keys(routes), "admin"];
  const direction = order.indexOf(previous) > order.indexOf(next) ? -1 : 1;
  const effect = localStorage.getItem("pageTransition");
  let start;
  switch (effect) {
    case "fade": start = { opacity: 0.45 }; break;
    case "lift": start = { opacity: 0.65, transform: "translateY(10px)" }; break;
    case "slide": start = { opacity: 0.7, transform: `translateX(${direction * 18}px)` }; break;
    default: return;
  }
  pageMotion = main.animate([start, { opacity: 1, transform: "none" }], {
    duration: effect === "fade" ? 165 : 225,
    easing: "cubic-bezier(.2,.75,.25,1)",
  });
}

window.onhashchange = event => {
  if(activeExam && !leaveExam()){history.replaceState(null,"",activeExam);return;}
  flushActivity();
  updateMenu();
  search.value = "";
  scrollTo(0, 0);
  document.getElementById("page-scroll")?.scrollTo(0, 0);
  render();
  transitionPage(event.oldURL);
};

let firstAuth = true;
watchAccounts(() => {
  if(activeExam)examMode(false);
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
