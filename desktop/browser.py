"""Dedicated Chromium profile; no privileged JavaScript channel or remote shell."""

import json
import re
import secrets
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from PySide6.QtCore import QObject, QTimer, QUrl, Signal
from PySide6.QtGui import QDesktopServices
from PySide6.QtWebEngineCore import (
    QWebEnginePage,
    QWebEngineProfile,
    QWebEngineSettings,
)
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtWidgets import QFileDialog

SITE = "https://radtech2028.github.io/Merrills/"
ROOT = Path(__file__).parent
LOGIN_PORT = 47831
# Public Firebase client configuration for the restricted loopback origin.
try:
    from desktop_client import DESKTOP_API_KEY
except ModuleNotFoundError:
    import os
    DESKTOP_API_KEY = os.environ.get("RADREVIEW_DESKTOP_API_KEY", "")


def desktop_config(config, key):
    key = key.strip()
    if not re.fullmatch(r"AIza[A-Za-z0-9_-]{35}", key) or key == config.get("apiKey"):
        raise ValueError("Invalid desktop client configuration.")
    return {**config, "apiKey": key}


LOGIN = """<!doctype html><meta charset=utf-8><title>RadReview sign-in</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
*{box-sizing:border-box}body{margin:0;background:#0d121a;color:#f3f7ff;font:16px/1.55 "Segoe UI",sans-serif;display:grid;place-items:center;min-height:100vh;padding:20px}
main{width:min(100%,420px);background:#18212d;border:1px solid #304158;border-radius:20px;padding:32px}
strong{color:#80beff}h1{font-size:26px;margin:24px 0 8px}p{color:#bdd0e5;margin:0 0 24px}
button{width:100%;font:inherit;font-weight:600;background:#80beff;color:#0d121a;padding:12px;border:0;border-radius:10px;cursor:pointer}
button:disabled{opacity:.65}#status{font-size:14px;margin:16px 0 0}#status:empty{display:none}
</style>
<main><strong>Rad Review &nbsp; / &nbsp; Desktop</strong><h1>Sign in with Google</h1>
<p>Choose your account to continue in the desktop app. Only continue if you started this sign-in there.</p>
<button disabled>Continue with Google</button><p id="status" role="status">Connecting to Google…</p></main>
<script type=module>
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {initializeAuth,inMemoryPersistence,browserPopupRedirectResolver,signInWithPopup,GoogleAuthProvider,signOut} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
const auth=initializeAuth(initializeApp(CONFIG),{persistence:inMemoryPersistence,popupRedirectResolver:browserPopupRedirectResolver});
const b=document.querySelector('button'),msg=document.querySelector('#status');
const secret=location.hash.slice(1);history.replaceState(null,'','/');
if(secret){msg.textContent='';b.disabled=false}
else msg.textContent='Start a new sign-in from Rad Review Desktop.';
b.onclick=async()=>{
 b.disabled=true;
 try {
 const r=await signInWithPopup(auth,new GoogleAuthProvider());
 const token=GoogleAuthProvider.credentialFromResult(r).idToken;
 if(!token || !(await fetch('/',{method:'POST',headers:{'X-Session':secret},body:token})).ok)throw Error();
 b.hidden=true;
 document.querySelector('h1').textContent='Return to Rad Review';
 document.querySelector('main p').textContent='The app will finish signing you in automatically. You can close this tab.';
 msg.textContent='';
 } catch(e){
 const retry=['auth/popup-closed-by-user','auth/popup-blocked'].includes(e.code);
 msg.textContent=retry?'Allow pop-ups and try again.':'Could not finish sign-in. Start again in Rad Review Desktop.';
 b.disabled=!retry;
 } finally {await signOut(auth).catch(()=>{})}
};
</script>"""


def login_server(config, callback):
    nonce = secrets.token_urlsafe(32)

    class Login(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def setup(self):
            super().setup()
            self.connection.settimeout(5)

        def do_GET(self):
            if self.path != "/" or self.headers.get("Host") != host:
                return self.send_error(404)
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Frame-Options", "DENY")
            self.send_header("Referrer-Policy", "strict-origin")
            self.end_headers()
            self.wfile.write(
                LOGIN.replace(
                    "CONFIG", json.dumps(config).replace("<", "\\u003c")
                ).encode()
            )

        def do_POST(self):
            size = self.headers.get("Content-Length", "")
            if (
                self.path != "/"
                or self.headers.get("Host") != host
                or self.headers.get("Origin") != origin
                or self.headers.get("X-Session") != nonce
                or not size.isdigit()
                or len(size) > 5
                or not 100 < int(size) < 12000
            ):
                return self.send_error(403)
            token = self.rfile.read(int(size)).decode("ascii")
            with lock:
                if server.used or token.count(".") != 2:
                    return self.send_error(400)
                server.used = True
            self.send_response(204)
            self.end_headers()
            callback(token)

    lock = threading.Lock()
    server = ThreadingHTTPServer(("127.0.0.1", LOGIN_PORT), Login)
    server.used = False
    host = "127.0.0.1:" + str(server.server_port)
    origin = "http://" + host

    def serve():
        end = time.monotonic() + 180
        server.timeout = 0.2
        with server:
            while not server.used and time.monotonic() < end:
                server.handle_request()

    server.worker = threading.Thread(target=serve, daemon=True)
    server.worker.start()
    return server, origin + "/#" + nonce


class Page(QWebEnginePage):
    def acceptNavigationRequest(self, url, kind, main):
        if not main or url.toString().startswith(SITE):
            return True
        if (
            url.scheme() == "https"
            and kind == self.NavigationType.NavigationTypeLinkClicked
        ):
            QDesktopServices.openUrl(url)
        return False


class Browser(QObject):
    changed = Signal(dict)
    token = Signal(int, str)
    error = Signal(str)

    def __init__(self, controller):
        super().__init__(controller)
        self.profile = QWebEngineProfile("RadReview", self)
        self.profile.settings().setAttribute(
            QWebEngineSettings.WebAttribute.LocalStorageEnabled, True
        )
        self.page = Page(self.profile, self)
        self.profile.downloadRequested.connect(self.download)
        self.view = None
        self.login_requested = False
        self.server = None
        self.loading = False
        self.retrying = False
        self.controller = controller
        self.script = (
            "(()=>{"
            + (ROOT / "study.js").read_text(encoding="utf8")
            + ";"
            + (ROOT / "bridge.js").read_text(encoding="utf8")
            + "})()"
        )
        self.page.loadFinished.connect(self.loaded)
        self.attempt = 0
        self.stage = ""
        self.login_timer = QTimer(self)
        self.login_timer.setInterval(750)
        self.login_timer.timeout.connect(self.check_login)
        self.token.connect(self.finish)
        self.page.renderProcessTerminated.connect(lambda *_: self.retry())
        self.load()

    def load(self):
        self.retrying = False
        self.loading = True
        self.page.load(QUrl(SITE + "privacy.html"))

    def loaded(self, ok):
        if not ok or self.page.url().toString() != SITE + "privacy.html":
            return self.retry()
        self.page.runJavaScript(self.script)
        self.loading = False
        QTimer.singleShot(900, self.poll)

    def retry(self):
        if self.retrying:
            return
        self.retrying = True
        self.loading = True
        self.changed.emit({"message": "Connection lost · retrying"})
        QTimer.singleShot(30000, self.load)

    def call(self, method, *args, done=None):
        if self.loading or not self.page.url().toString().startswith(SITE):
            if done:
                done(None)
            return
        script = "window.rad?." + method + "(..." + json.dumps(args) + ")"
        if done:
            self.page.runJavaScript(
                "JSON.stringify(" + script + ")",
                0,
                lambda result: done(json.loads(result) if result else None),
            )
        else:
            self.page.runJavaScript(script)

    def check_student_view(self, done):
        # The embedded website and the background study page have separate DOMs.
        view = self.view
        if not view:
            return done(False)
        if not view.url().toString().startswith(SITE):
            return done(True)
        view.page().runJavaScript(
            "document.body?.classList.contains('as-student')",
            0, lambda student: done(view is not self.view or student is not False),
        )

    def poll(self):
        if self.loading:
            return

        def update(data):
            if data and data.get("failed"):
                self.retry()
            elif data:
                if self.stage and data.get("uid"):
                    self.cancel_login()
                elif self.stage == "finishing" and data.get("message", "").startswith("Google sign-in failed"):
                    self.cancel_login(data["message"])
                self.changed.emit(data)

        self.page.runJavaScript(
            "JSON.stringify(window.radError ? {failed:true} : window.rad?.state())",
            0,
            lambda result: update(json.loads(result)) if result else None,
        )
        if self.view and self.view.url().toString().startswith(SITE):
            self.view.page().runJavaScript(
                "window.wantGoogle && !(window.wantGoogle=false)",
                0,
                lambda b: self.google() if b else None,
            )

    def cancel_login(self, message=""):
        self.attempt += 1
        self.login_timer.stop()
        if self.server:
            self.server.used = True
        self.stage = ""
        self.controller.dash.sign_in_state("", message)

    def check_login(self):
        if time.monotonic() >= self.deadline:
            self.cancel_login("Sign-in timed out. Please try again.")
        elif self.stage == "finishing":
            self.poll()

    def google(self):
        if self.stage or self.controller.uid:
            return
        self.attempt += 1
        attempt = self.attempt

        def begin(config):
            if attempt != self.attempt or self.controller.uid:
                return
            if not config:
                return self.error.emit("Wait for RadReview to connect, then try again.")
            try:
                local = desktop_config(config, DESKTOP_API_KEY)
            except ValueError:
                return self.error.emit("Configure the desktop client key for this source build or use email sign-in.")
            if self.server:
                self.server.used = True
                self.server.worker.join(timeout=0.5)
            try:
                self.server, url = login_server(local, lambda token: self.token.emit(attempt, token))
            except OSError:
                return self.error.emit(f"Cannot open local sign-in port {LOGIN_PORT}. Close other instances and retry.")
            self.stage = "waiting"
            self.deadline = time.monotonic() + 180
            self.controller.dash.sign_in_state(self.stage)
            self.login_timer.start()
            if not webbrowser.open(url):
                self.cancel_login()
                self.error.emit("Could not open the default browser. Check Windows browser settings.")

        self.call("config", done=begin)

    def finish(self, attempt, token):
        if attempt != self.attempt or self.stage != "waiting" or self.controller.uid:
            return
        if time.monotonic() >= self.deadline:
            return self.cancel_login("Sign-in timed out. Please try again.")
        self.stage = "finishing"
        self.deadline = time.monotonic() + 45
        self.controller.dash.sign_in_state(self.stage)
        self.call("google", token)

    def show(self, route=""):
        self.login_requested = route == "#profile" and not self.controller.uid
        if not self.view:
            v = self.view = QWebEngineView()
            v.setPage(Page(self.profile, v))
            v.setWindowTitle("Rad Review")
            v.resize(1150, 800)
            self.controller.restore(v, "website")
            v.page().newWindowRequested.connect(self.external)
            v.loadFinished.connect(self.install)
            v.closeEvent = self.close_view
            v.page().windowCloseRequested.connect(self.release_view)
            v.load(QUrl(SITE + route))
        elif self.login_requested and self.view.url().toString().startswith(SITE):
            self.sign_in_panel()
        elif route:
            self.view.setUrl(QUrl(SITE + route))
        self.view.showNormal()
        self.view.raise_()
        self.view.activateWindow()

    def external(self, req):
        url = req.requestedUrl()
        if url.scheme() == "https":
            QDesktopServices.openUrl(url)

    def sign_in_panel(self):
        self.view.page().runJavaScript("""{
            let remaining=120;
            function showLogin(){
              const button=document.getElementById('account');
              if(document.getElementById('signin'))return;
              if(button?.onclick){button.click();return}
              if(--remaining>0)setTimeout(showLogin,100);
            }
            showLogin()
        }""")
        self.login_requested = False

    def install(self, ok):
        if ok and self.view and self.view.url().toString().startswith(SITE):
            self.view.page().runJavaScript("""if(!window.hooked){window.hooked=true;document.addEventListener('click',e=>{
            if(e.target.closest('#google')){e.stopImmediatePropagation();e.preventDefault();window.wantGoogle=true}
            },true)}""")
            if self.login_requested:
                self.sign_in_panel()

    def download(self, req):
        name = Path(req.suggestedFileName()).name
        dest, _ = QFileDialog.getSaveFileName(self.view, "Save Rad Review file", name)
        if dest:
            path = Path(dest)
            req.setDownloadDirectory(str(path.parent))
            req.setDownloadFileName(path.name)
            req.accept()
        else:
            req.cancel()

    def release_view(self):
        if self.view:
            self.view.hide()
            self.view.deleteLater()
            self.view = None

    def close_view(self, event):
        self.controller.save_geometry(self.view, "website")
        if self.controller.p["unload"]:
            event.ignore()
            self.view.page().triggerAction(QWebEnginePage.WebAction.RequestClose)
        else:
            event.accept()

    def shutdown(self):
        self.attempt += 1
        self.login_timer.stop()
        if self.server:
            self.server.used = True
        if self.view:
            self.view.deleteLater()
        self.page.deleteLater()
