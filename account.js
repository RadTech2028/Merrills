import {connect,merge,newer} from "./sync.js?v=19";
import {load,persist} from "./cache.js";
import * as sdk from "./assets/firebase.js?v=19";
const app = sdk.initializeApp({
  apiKey: "AIzaSyBpLHAFC2MZ_dj_sJVrSPLdsy3hIXwisfw",
  authDomain: "radtech-3ec05.firebaseapp.com",
  projectId: "radtech-3ec05",
  storageBucket: "radtech-3ec05.firebasestorage.app",
  messagingSenderId: "379667286351",
  appId: "1:379667286351:web:a1b01fdfa7d68acfcfdd3a",
});
const auth = sdk.getAuth(app);
// Share the Firestore listener across tabs and retain its resume token on reload.
// The SDK falls back to memory if persistent storage cannot be opened.
const db = sdk.initializeFirestore(app, typeof indexedDB === "undefined" ? {} : {
  localCache: sdk.persistentLocalCache({tabManager:sdk.persistentMultipleTabManager()}),
});
const prefix = "rad-review:2:" + location.pathname.replace(/index\.html$/, "");
let identity = null, cloud, session=0;
export const user = () => identity;
export const owner = () =>
  identity?.emailVerified && identity.email === "connorkelly1299@gmail.com";
const key = () => prefix + (identity ? "firebase:" + identity.uid : "guest");
const signal = (type, detail) =>
  window.dispatchEvent(new CustomEvent(type, { detail }));
export let records=await load(key());
const channel=typeof BroadcastChannel==="function"?new BroadcastChannel("rad-study"):null;
function store(rows,broadcast=true) {
  const account=key(), local=records;
  persist(account,rows,()=>{
    try {
      merge(local,JSON.parse(localStorage.getItem(account)||"{}"));
      localStorage.setItem(account,JSON.stringify(local));
    } catch {
      if(account===key()) signal("sync-status","Device storage full · keep this page open");
    }
  });
  if(broadcast) channel?.postMessage({account,rows});
}
function receive(rows,broadcast=true) {
  const changes={};
  for(const [id,row] of Object.entries(rows)) {
    if(newer(row,records[id])) changes[id]=row;
  }
  if(!Object.keys(changes).length) return;
  Object.assign(records,changes);
  store(changes,broadcast);
  signal("study-update",!!changes.profile);
}
if(channel) channel.onmessage=({data})=>{
  if(data.account===key()) receive(data.rows,false);
};
export function save(id, value) {
  const time=Math.max(Date.now(),(records[id]?.time||0)+1);
  records[id]={time,value};
  const changes={[id]:records[id]};
  if (/^(read|answer|card|review):/.test(id)) {
    const day = "day:" + new Date(time).toDateString();
    if (!records[day]) changes[day]=records[day]={time,value:true};
  }
  store(changes);
  cloud?.changed(id==="profile" || /^(evaluation|repeat|requirement):/.test(id));
}
export async function importGuest() {
  if(!identity) return;
  const version=session, guest=await load(prefix+"guest");
  if(version!==session) return;
  const rows={};
  for (const [id,row] of Object.entries(guest)) {
    if (!records[id] && id !== "profile" && !/^(comp|requirement|evaluation|repeat):/.test(id))
      rows[id]=row;
  }
  receive(rows);
  cloud?.flush();
}
export function sync() {
  cloud?.close();
  cloud=identity?connect(sdk,db,identity.uid,records,receive,
    message=>signal("sync-status",message)):null;
}
export function watchAccounts(change,flushActivity) {
  sdk.onAuthStateChanged(auth, async person=>{
    flushActivity();
    cloud?.close(); cloud=null;
    const version=++session;
    const account=prefix+(person?"firebase:"+person.uid:"guest");
    const local=await load(account);
    if(version!==session) return;
    if(account===key()) merge(local,records);
    identity=person;
    records=local;
    const google=person?.providerData.find(p=>p.providerId==="google.com");
    if(google) merge(records,JSON.parse(localStorage.getItem(prefix+google.uid)||"{}"));
    if(identity) sync();
    else signal("sync-status","Saved on this device");
    change();
  });
  const flush=()=>{flushActivity();cloud?.flush();};
  window.addEventListener("pagehide",flush);
  window.addEventListener("hashchange",()=>flushActivity());
  window.addEventListener("study-complete",flush);
  document.addEventListener("visibilitychange",()=>{if(document.hidden) flush();});
}
window.addEventListener("online",()=>cloud?.flush());
export const logout = () => sdk.signOut(auth);
export function login(host) {
  host.innerHTML = `<button id="google">Continue with Google</button>
 <form class="signin"><label>Email<input type="email" autocomplete="email" name="email" required></label>
 <label>Password<input type="password" autocomplete="current-password" name="password" minlength="6" required></label>
 <div class="row"><button>Sign in</button><button name="create" value="yes">Create account</button></div>
 <button type="button" id="reset">Reset password</button></form><p role="status"></p>`;
  const form = host.querySelector("form");
  const email = () => form.elements.email.value.trim();
  const message = host.querySelector("[role=status]");
  async function run(action, success) {
    if(host.dataset.pending)return;
    host.dataset.pending="true";
    host.querySelectorAll("button").forEach(b=>b.disabled=true);
    message.textContent = "Connecting…";
    try {
      await action();
      message.textContent = success || "";
    } catch (error) {
      const notices = {
        "auth/popup-blocked":
          "Open Rad Review directly in Safari or Chrome, or sign in by email.",
        "auth/popup-closed-by-user": "Sign-in canceled. You can try again.",
        "auth/invalid-credential": "Check your email and password.",
        "auth/unauthorized-domain":
          "Add this host in Firebase Authentication → Authorized domains.",
        "auth/operation-not-allowed":
          "This sign-in method needs enabling in Firebase.",
      };
      message.textContent =
        notices[error.code] ||
        "Try again. " + (error.code || "Connection failed.");
    } finally {
      delete host.dataset.pending;
      host.querySelectorAll("button").forEach(b=>b.disabled=false);
    }
  }
  host.querySelector("#google").onclick = () =>
    run(() => sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider()));
  form.onsubmit = (e) => {
    e.preventDefault();
    const create = e.submitter?.value === "yes";
    run(async () => {
      const method = create
        ? sdk.createUserWithEmailAndPassword
        : sdk.signInWithEmailAndPassword;
      const result = await method(auth, email(), form.elements.password.value);
      if (create) await sdk.sendEmailVerification(result.user);
    });
  };
  host.querySelector("#reset").onclick = () => {
    if (form.elements.email.reportValidity())
      run(
        () => sdk.sendPasswordResetEmail(auth, email()),
        "Check your inbox for a password reset link.",
      );
  };
}
const board = sdk.doc(db, "board", "current");
let cachedNotice;
export async function announcement() {
  if (!cachedNotice)
    cachedNotice = sdk
      .getDoc(board)
      .then((d) => d.data()?.text || "")
      .catch((error) => {
        cachedNotice = null;
        throw error;
      });
  return cachedNotice;
}
export async function report(item, description) {
  if (!identity) throw Error("Sign in to report an issue.");
  await sdk.addDoc(sdk.collection(db, "reports"), {
    item,
    description,
    time: Date.now(),
  });
}
export async function admin(host, esc) {
  if (!owner()) return;
  host.innerHTML =
    "<h1>Administration</h1><p>Loading announcements and reports…</p>";
  const diagnostic = error => {
    const code = error?.code || "unknown";
    if (code === "permission-denied")
      return "Firestore denied access (permission-denied). Check the published board and reports rules for radtech-3ec05.";
    if (code === "unauthenticated") return "Sign out and sign back in to refresh your Firebase session.";
    return "Firestore error (" + code + "). Check your connection and retry.";
  };
  const [boardResult, reportResult] = await Promise.allSettled([
    announcement(), sdk.getDocsFromServer(sdk.collection(db, "reports")),
  ]);
  if (!owner() || !host.isConnected) return;
  host.innerHTML = `<h1>Administration</h1><p>Verified owner · ${esc(identity.email)}</p>
    <section class="panel pad"><h2>Dashboard announcement</h2></section>`;
  const section = host.querySelector("section");
  if (boardResult.status === "rejected") {
    section.append(diagnostic(boardResult.reason));
  } else {
    section.insertAdjacentHTML("beforeend", `<form><textarea aria-label="Announcement" maxlength="800">${esc(boardResult.value)}</textarea><button class="primary">Publish</button><p role="status"></p></form>`);
    const form = host.querySelector("form");
    form.onsubmit = async (e) => {
      e.preventDefault();
      const publish=form.querySelector("button");
      if(publish.disabled)return;
      publish.disabled=true;
      try {
        await sdk.setDoc(board, {
          text: form.querySelector("textarea").value.trim(),
        });
        cachedNotice = null;
        form.querySelector("p").textContent = "Published";
      } catch (error) {
        form.querySelector("p").textContent = diagnostic(error);
      } finally {publish.disabled=false;}
    };
  }
  if (reportResult.status === "rejected") {
    host.insertAdjacentHTML("beforeend", `<h2>Content reports</h2><p>${esc(diagnostic(reportResult.reason))}</p>`);
  } else {
    const reports = reportResult.value;
    host.insertAdjacentHTML("beforeend", `<h2>Content reports · ${reports.size}</h2>`);
    for (const d of reports.docs) {
      const row = document.createElement("div");
      row.className = "panel pad";
      row.innerHTML = `<strong>${esc(d.data().item)}</strong><p>${esc(d.data().description)}</p><button>Resolve</button>`;
      row.querySelector("button").onclick = async () => {
        row.querySelector("button").disabled=true;
        try {
          await sdk.deleteDoc(d.ref);
          row.remove();
        } catch {
          row.querySelector("button").disabled=false;
          row.querySelector("button").textContent = "Retry";
        }
      };
      host.append(row);
    }
  }
  if ([boardResult, reportResult].some(r => r.status === "rejected")) {
    const retry = document.createElement("button");
    retry.textContent = "Refresh session & retry";
    retry.className = "primary";
    retry.onclick = async () => {
      try {
        await identity.getIdToken(true);
        cachedNotice = null;
        admin(host, esc);
      } catch (error) {
        retry.textContent = diagnostic(error);
      }
    };
    host.append(retry);
  }
}
