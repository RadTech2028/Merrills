// The existing Apps Script endpoint verifies Google credentials and assigns a revision.
const config = window.POSITIONING_CLOUD;
// Match the deployed Apps Script bridge's 48-character hex identifiers.
function randomId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(24)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
const nonce = randomId();
let channel, frame;
let bridge, credential, connecting, identity, active;
const requests = new Map();
const prefix = "rad-review:2:" + location.pathname.replace(/index\.html$/, "");
const key = () => prefix + (identity?.sub || "guest");
const read = () => JSON.parse(localStorage.getItem(key()) || "{}");
export let records = read();
export const user = () => identity;
const signal = (message) =>
  window.dispatchEvent(new CustomEvent("sync-status", { detail: message }));
function connect() {
  if (bridge) return Promise.resolve();
  if (connecting) return connecting;
  connecting = new Promise((resolve, reject) => {
    channel = randomId();
    frame = document.createElement("iframe");
    frame.referrerPolicy = "no-referrer";
    frame.title = "Google account sync";
    frame.hidden = true;
    frame.src = config.deploymentUrl + "?channel=" + channel;
    const timeout = setTimeout(() => {
      window.removeEventListener("message", ready);
      frame.remove();
      connecting = null;
      reject(
        Error("Google sync unavailable. Check your connection and retry."),
      );
    }, 18000);
    function ready(e) {
      if (
        !/^https:\/\/([a-z0-9-]+-)?script\.googleusercontent\.com$/.test(
          e.origin,
        ) ||
        e.data?.channel !== channel ||
        e.data.type !== "ready"
      )
        return;
      clearTimeout(timeout);
      window.removeEventListener("message", ready);
      bridge = { source: e.source, origin: e.origin };
      resolve();
    }
    window.addEventListener("message", ready);
    document.body.append(frame);
  });
  return connecting;
}
window.addEventListener("message", (e) => {
  if (
    !bridge ||
    bridge.source !== e.source ||
    bridge.origin !== e.origin ||
    e.data?.channel !== channel ||
    e.data.type !== "response"
  )
    return;
  requests.get(e.data.id)?.(e.data.result);
});
async function send(action, extra = {}) {
  await connect();
  return new Promise((resolve, reject) => {
    const id = randomId();
    const timeout = setTimeout(() => {
      requests.delete(id);
      frame.remove();
      bridge = connecting = null;
      reject(Error("Sync timed out. Retry from Account."));
    }, 30000);
    requests.set(id, (result) => {
      clearTimeout(timeout);
      requests.delete(id);
      if (result?.ok || result?.error === "CONFLICT") resolve(result);
      else
        reject(
          Error(
            result?.error === "AUTH"
              ? "Sign in again to resume sync."
              : "Cloud save unavailable. Retry from Account.",
          ),
        );
    });
    bridge.source.postMessage(
      {
        type: "request",
        channel,
        id,
        request: { action, token: credential, nonce, ...extra },
      },
      bridge.origin,
    );
  });
}
// Each saved item has its own timestamp so edits on other devices survive retries.
function merge(...sources) {
  const result = Object.create(null);
  for (const source of sources)
    for (const [id, item] of Object.entries(source || {})) {
      if (item?.time > (result[id]?.time || 0)) result[id] = item;
    }
  return result;
}
let dirty = false;
export function save(id, value) {
  records = merge(read(), records);
  const time = Date.now();
  records[id] = { time, value };
  if (/^(read|visit|answer):/.test(id))
    records["day:" + new Date(time).toDateString()] = { time, value: true };
  localStorage.setItem(key(), JSON.stringify(records));
  if (identity) sync();
}
export function sync() {
  if (!identity) return;
  dirty = true;
  if (active) return active;
  active = flush()
    .catch((e) => signal("Saved locally · " + e.message))
    .finally(() => (active = null));
  return active;
}
async function flush() {
  signal("Syncing…");
  let conflicts = 0;
  while (dirty) {
    dirty = false;
    const cloud = await send("load");
    if (cloud.user.sub !== identity.sub) throw Error("Account mismatch");
    const data = cloud.data || {
      schemaVersion: 1,
      progress: {},
      preferences: {},
      achievements: [],
      personal: {
        version: 2,
        questions: [],
        groups: [],
        subcategories: [],
        focuses: {},
      },
    };
    records = merge(data.preferences.radReview, records, read());
    localStorage.setItem(key(), JSON.stringify(records));
    data.preferences.radReview = records;
    const result = await send("save", { baseRevision: cloud.revision, data });
    if (result.error === "CONFLICT") {
      if (++conflicts > 3) throw Error("Concurrent changes. Retry sync.");
      dirty = true;
    }
  }
  signal("Synced with Google");
}
let initialization,
  currentHost,
  onSuccess,
  signingIn = false;
async function initializeGoogle() {
  if (!window.google?.accounts?.id) {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    await new Promise((resolve, reject) => {
      function fail() {
        clearTimeout(timeout);
        script.remove();
        reject(
          Error(
            "Google sign-in could not load. Open Rad Review directly in Safari or Chrome and retry.",
          ),
        );
      }
      const timeout = setTimeout(fail, 12000);
      script.onerror = fail;
      script.onload = () => {
        clearTimeout(timeout);
        if (window.google?.accounts?.id) resolve();
        else fail();
      };
      document.head.append(script);
    });
  }
  google.accounts.id.initialize({
    client_id: config.clientId,
    nonce,
    ux_mode: "popup",
    auto_select: false,
    callback: finishLogin,
  });
}

async function finishLogin(result) {
  if (signingIn || identity) return;
  signingIn = true;
  currentHost.textContent = "Connecting to your study account…";
  try {
    credential = result.credential;
    if (!credential) throw Error("Google did not return a sign-in response.");
    const cloud = await send("load");
    if (!cloud.user?.sub) throw Error("Google account unavailable.");
    let profile = cloud.user;
    // Only use display claims after the server has authenticated this credential.
    try {
      const payload = credential
        .split(".")[1]
        .replaceAll("-", "+")
        .replaceAll("_", "/");
      const claims = JSON.parse(
        new TextDecoder().decode(
          Uint8Array.from(atob(payload), (c) => c.charCodeAt(0)),
        ),
      );
      if (claims.sub === profile.sub)
        profile = {
          ...profile,
          name: claims.name || profile.name,
          picture: claims.picture || profile.picture,
        };
    } catch {}

    const accountKey = prefix + profile.sub;
    const saved = JSON.parse(localStorage.getItem(accountKey) || "{}");
    const merged = merge(saved, cloud.data?.preferences?.radReview);
    localStorage.setItem(accountKey, JSON.stringify(merged));
    identity = profile;
    records = merged;
  } catch (error) {
    credential = null;
    currentHost.textContent = error.message;
    return;
  } finally {
    signingIn = false;
  }
  onSuccess();
  sync();
}

export async function login(host, done) {
  currentHost = host;
  onSuccess = done;
  host.textContent = signingIn
    ? "Connecting to your study account…"
    : "Loading Google sign-in…";
  if (signingIn) return;
  initialization ??= initializeGoogle().catch((error) => {
    initialization = null;
    throw error;
  });
  try {
    await initialization;
    if (host !== currentHost || !host.isConnected || identity || signingIn)
      return;
    host.replaceChildren();
    google.accounts.id.renderButton(host, {
      theme: "outline",
      size: "large",
      text: "continue_with",
      width: Math.min(320, host.clientWidth),
    });
  } catch (error) {
    if (host === currentHost) currentHost.textContent = error.message;
  }
}
export async function logout() {
  await active;
  google.accounts.id.disableAutoSelect();
  location.reload();
}
window.addEventListener("online", () => sync());
window.addEventListener("storage", (e) => {
  if (e.key === key()) records = merge(records, read());
});
