import * as sdk from "./assets/firebase.js";
const app = sdk.initializeApp({
  apiKey: "AIzaSyBpLHAFC2MZ_dj_sJVrSPLdsy3hIXwisfw",
  authDomain: "radtech-3ec05.firebaseapp.com",
  projectId: "radtech-3ec05",
  storageBucket: "radtech-3ec05.firebasestorage.app",
  messagingSenderId: "379667286351",
  appId: "1:379667286351:web:a1b01fdfa7d68acfcfdd3a",
});
const auth = sdk.getAuth(app);
const db = sdk.getFirestore(app);
const prefix = "rad-review:2:" + location.pathname.replace(/index\.html$/, "");
let identity = null,
  stop,
  session = 0;
export const user = () => identity;
export const owner = () =>
  identity?.emailVerified && identity.email === "connorkelly1299@gmail.com";
const key = () => prefix + (identity ? "firebase:" + identity.uid : "guest");
const read = (k) => JSON.parse(localStorage.getItem(k) || "{}");
export let records = read(key());
const signal = (type, detail) =>
  window.dispatchEvent(new CustomEvent(type, { detail }));
function merge(target, other) {
  for (const [id, row] of Object.entries(other)) {
    if (row?.time > (target[id]?.time || 0)) target[id] = row;
  }
  return target;
}
function persist() {
  merge(records, read(key()));
  localStorage.setItem(key(), JSON.stringify(records));
}
const pending = new Map();
const failed = new Set();
function upload(id) {
  if (!identity) return;
  const version = session;
  const row = records[id];
  if (pending.get(id) === row.time) return;
  pending.set(id, row.time);
  failed.delete(id);
  signal("sync-status", "Saving…");
  sdk
    .setDoc(
      sdk.doc(db, "students", identity.uid, "records", encodeURIComponent(id)),
      row,
    )
    .catch(() => {
      if (version === session) failed.add(id);
    })
    .finally(() => {
      if (version !== session || pending.get(id) !== row.time) return;
      pending.delete(id);
      if (!pending.size)
        signal(
          "sync-status",
          failed.size
            ? "Saved locally · cloud sync unavailable"
            : "Saved to your account",
        );
    });
}
export function save(id, value) {
  const time = Date.now();
  records[id] = { time, value };
  persist();
  upload(id);
  if (/^(read|answer|card):/.test(id)) {
    const day = "day:" + new Date(time).toDateString();
    if (!records[day]) save(day, true);
  }
}
export function importGuest() {
  if (!identity) return;
  const guest = read(prefix + "guest");
  for (const [id, r] of Object.entries(guest)) {
    if (!records[id] && id !== "profile" && !/^(comp|requirement|evaluation|repeat):/.test(id)) {
      records[id] = r;
      upload(id);
    }
  }
  persist();
}
function subscribe() {
  stop?.();
  const version = session;
  const uid = identity.uid;
  signal("sync-status", "Connecting to Firestore…");
  stop = sdk.onSnapshot(
    sdk.collection(db, "students", uid, "records"),
    (snapshot) => {
      if (session !== version) return;
      const remote = {};
      for (const d of snapshot.docs)
        remote[decodeURIComponent(d.id)] = d.data();
      const previous = records.profile?.time;
      merge(records, remote);
      persist();
      if (!snapshot.metadata.fromCache) {
        for (const [id, row] of Object.entries(records)) {
          if (row.time > (remote[id]?.time || 0) && !failed.has(id)) upload(id);
        }
        if (!pending.size && !failed.size)
          signal("sync-status", "Saved to your account");
      }
      signal("study-update", previous !== records.profile?.time);
    },
    () => signal("sync-status", "Saved locally · check Firestore access"),
  );
}
export function sync() {
  if (!identity) return;
  failed.clear();
  subscribe();
}
export function watchAccounts(change) {
  sdk.onAuthStateChanged(auth, (person) => {
    stop?.();
    session++;
    pending.clear();
    failed.clear();
    identity = person;
    records = read(key());
    // Recover cached activity only for the matching verified Google provider.
    const google = person?.providerData.find(
      (provider) => provider.providerId === "google.com",
    );
    if (google) merge(records, read(prefix + google.uid));
    if (identity) subscribe();
    else signal("sync-status", "Saved on this device");
    change();
  });
}
window.addEventListener("online", sync);
window.addEventListener("storage", (e) => {
  if (e.key === key()) {
    merge(records, read(key()));
    signal("study-update", true);
  }
});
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
    announcement(), sdk.getDocs(sdk.collection(db, "reports")),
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
      try {
        await sdk.setDoc(board, {
          text: form.querySelector("textarea").value.trim(),
        });
        cachedNotice = null;
        form.querySelector("p").textContent = "Published";
      } catch (error) {
        form.querySelector("p").textContent = diagnostic(error);
      }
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
        try {
          await sdk.deleteDoc(d.ref);
          row.remove();
        } catch {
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
