"""Native integration smoke test with real local banks, only a fake account."""

import json
import os
import tempfile
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from PySide6.QtCore import QStandardPaths, Qt, QTimer
from PySide6.QtTest import QTest
from PySide6.QtWidgets import QApplication

import browser
import main
from ui import Settings

# The real account.js, IndexedDB cache and sync.js run against an in-memory SDK.
FAKE_SDK = b"""
export const initializeApp=()=>({}),getAuth=()=>({}),initializeFirestore=()=>({}),
 persistentLocalCache=()=>({}),persistentMultipleTabManager=()=>({}),
 onAuthStateChanged=(_,cb)=>cb({uid:'demo',providerData:[]}),documentId=()=>0,where=()=>0,query=x=>x,
 doc=(path,id)=>id,getDoc=async()=>({data:()=>({})});
export function collection(_,root,uid,name){
 if(root!=="students"||uid!=="demo"||name!=="records")throw Error("Unexpected account path");
 return root+"/"+uid+"/"+name;
}
const pages=window.demoPages={"~rad3-ready":{value:true},
 "~rad3-profile-0":{value:JSON.stringify({profile:{time:1,value:{goal:2}}})}};
const entry=id=>({id,exists:()=>!!pages[id],data:()=>pages[id]});
export function onSnapshot(path,options,cb){
 queueMicrotask(()=>cb({metadata:{},docs:Object.keys(pages).map(entry)}));
 return ()=>{};
}
export async function runTransaction(_,fn){
 return fn({get:async id=>entry(id),set:(id,row)=>{pages[id]=row}});
}
"""


class Server(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path.startswith("/assets/firebase.js"):
            payload = FAKE_SDK
        elif self.path.startswith("/account.js?") and self.path != "/account.js?fixture":
            # Only this loopback fixture uses synthetic roles. No live login.
            payload = b"""
export * from "./account.js?fixture";
export const owner = () => window.demoOwner === true;
"""
        elif self.path.startswith("/account.js"):
            payload = Path("account.js").read_bytes() + b"""
Object.defineProperty(window,"demoRecords",{get:()=>records});
"""
        else:
            return super().do_GET()
        if payload:
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript")
            self.end_headers()
            self.wfile.write(payload)


def capture(w, name):
    if os.environ.get("RAD_PREVIEW"):
        w.grab().save(str(Path(os.environ["RAD_PREVIEW"]) / (name + ".png")))


def run():
    os.chdir(Path(__file__).resolve().parent.parent)
    srv = ThreadingHTTPServer(("127.0.0.1", 0), Server)
    browser.SITE = f"http://127.0.0.1:{srv.server_port}/"
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    app = QApplication([])
    app.setQuitOnLastWindowClosed(False)
    app.setApplicationName("RadReviewSmoke")
    QStandardPaths.setTestModeEnabled(True)
    with tempfile.TemporaryDirectory() as folder:
        c = main.App(app, Path(folder))
        c.p.update(
            brief=False,
            grace=0,
            start="00:00",
            end="00:00",
            quiet="00:00",
            wake="00:00",
            overlay=True,
        )
        c.web.page.javaScriptConsoleMessage = lambda level, msg, *_: print(msg[:200])
        main.windows.context = lambda: ("", False, 0, 0)
        c.timer.start(400)

        def profile(stage):
            if not os.environ.get("RAD_PROFILE"):
                return
            import psutil

            def snapshot():
                root = psutil.Process()
                procs = [root] + root.children(recursive=True)
                usage = [p.cpu_times() for p in procs]
                return (
                    time.monotonic(),
                    sum(t.user + t.system for t in usage),
                    sum(p.memory_info().rss for p in procs) / 1048576,
                    sum(getattr(p.memory_full_info(), "pss", 0) for p in procs)
                    / 1048576,
                )

            for _ in range(8):
                yield
            t, x, _, _ = snapshot()
            for _ in range(30):
                yield
            end, y, rss, pss = snapshot()
            print(
                stage,
                round((y - x) / (end - t) * 100, 1),
                "% core",
                round(rss),
                "MiB tree RSS",
                round(pss),
                "MiB PSS (Linux)",
            )

        def scenario():
            while not c.s.get("online"):
                yield
            print("Account connected", c.s["totals"])
            settings = Settings(c)
            settings.show()
            yield
            capture(settings, "settings")
            settings.nav.setCurrentRow(6)
            settings.selection_tabs.setCurrentIndex(1)
            material = settings.materials
            while not material.ready:
                yield
            material.none_button.click()
            eligible = [(count, key) for key, (_, count, group) in material.leaves.items()
                        if group == "position" and count >= 15]
            _, key = max(eligible)
            item = material.leaves[key][0]
            item.setCheckState(0, Qt.Checked)
            assert material.selection() == [key]
            item.parent().setExpanded(True)
            material.tree.scrollToItem(item)
            yield
            capture(settings, "material")
            settings.save()
            assert c.coverage == [key]
            assert c.read("coverage/demo")["selected"] == [key]
            c.p["topic"] = "rad-107"
            course, chapter, topic = json.loads(key)

            c.open()
            yield
            capture(c.dash, "dashboard")
            if os.environ.get("RAD_PROFILE"):
                c.timer.start(5000)
                c.dash.hide()
                c.p["overlay"] = False
                c.update(c.s)
                yield from profile("Idle")
                c.p["overlay"] = True
                c.update(c.s)
                yield from profile("Overlay")
            c.p["alwaysTop"] = True
            c.apply()
            assert c.dash.windowFlags() & Qt.WindowStaysOnTopHint
            c.p["alwaysTop"] = False
            c.apply()
            assert not c.dash.windowFlags() & Qt.WindowStaysOnTopHint
            c.timer.start(400)
            assert c.dash.clock.text() and c.dash.next_label.text() == "Next set"
            c.p["batch"] = 4
            c.dash.now.click()
            assert c.size == 4
            for i in [1, 2, 3, 4]:
                while not c.question.q or c.question.graded:
                    yield
                q = c.question
                assert q.q["course"] == course and (not topic or q.q["topic"] == topic)
                assert q.q["material"] == key
                # Existing flashcard state must survive a practice rating.
                c.web.page.runJavaScript("""
                  window.demoRecords["review:"+%s] = {time:1,value:{cardSeen:true,
                    cardRating:{time:1,value:{label:"Easy"}}}}
                """ % json.dumps(q.q["id"]))
                if i == 1:
                    yield from profile("Question")
                assert q.window() is c.dash and c.dash.stack.currentWidget() is q
                if i == 1:
                    assert not q.flag.isVisible()
                    denied = []
                    c.web.call("setQuestionFlag", c.uid, q.q["key"], True, done=denied.append)
                    while not denied:
                        yield
                    assert denied == [None]
                    c.web.page.runJavaScript("window.demoOwner=true")
                    c.web.poll()
                    while not q.flag.isVisible():
                        yield
                    assert q.flag.width() == q.flag.height() == 36
                    flagged_id = q.q["id"]
                    for marked in (True, False, True):
                        QTest.mouseClick(q.flag, Qt.LeftButton)
                        while q.flag_pending:
                            yield
                        assert q.q["questionFlag"]["marked"] == marked
                        assert not q.q["star"] and not q.graded
                    yield
                    capture(c.dash, "flagged")
                    c.web.page.runJavaScript("document.body.classList.add('as-student')")
                    c.web.poll()
                    while q.flag.isVisible():
                        yield
                    c.web.page.runJavaScript("document.body.classList.remove('as-student')")
                    c.open()
                    assert c.dash.stack.currentWidget() is c.dash.home
                    c.dash.now.click()
                    assert c.dash.stack.currentWidget() is q
                yield
                capture(c.dash, "question")
                q.active_ms = 1250
                QTest.mouseClick(q.buttons[0], Qt.LeftButton)
                if q.q["multi"]:
                    assert q.submit.isVisible()
                    q.submit.click()
                else:
                    assert not q.submit.isVisible()
                assert q.busy or q.graded
                while not q.graded or c.s["done"] < i:
                    yield
                assert c.s["done"] == i and c.index == i
                assert q.ratings.isVisible()
                yield
                capture(c.dash, "rated")
                if i < 3:
                    QTest.mouseClick(q.rating_buttons[i-1], Qt.LeftButton)
                else:
                    QTest.keyClick(q, Qt.Key_3 if i == 3 else Qt.Key_4)
                assert q.busy
                q.number(i-1)
                while q.busy and q.q:
                    yield
            checks = []
            c.web.page.runJavaScript("""JSON.stringify(Object.entries(window.demoRecords)
              .filter(([k])=>k.startsWith('review:')).map(([,r])=>
                [r.value.practiceRating.value.label, r.value.cardRating.value.label,
                 r.value.practiceRating.value.due-r.value.practiceRating.time]))""", 0, checks.append)
            while not checks:
                yield
            assert json.loads(checks[0]) == [["Again","Easy",600000],["Hard","Easy",86400000],
                                  ["Good","Easy",259200000],["Easy","Easy",604800000]], checks
            cloud = []
            c.web.page.runJavaScript("""JSON.stringify(Object.assign({},
              ...Object.entries(window.demoPages).filter(([id])=>id!=="~rad3-ready")
              .map(([,page])=>JSON.parse(page.value))))""", 0, cloud.append)
            while not cloud:
                yield
            rows = json.loads(cloud[0])
            attempts = [r["value"] for k,r in rows.items() if k.startswith("answer:")]
            flags = {k:r["value"] for k,r in rows.items() if k.startswith("flag:")}
            assert flags == {"flag:question:" + flagged_id: {"id": flagged_id, "kind": "question"}}
            assert not any(k.startswith("star:") for k in rows)
            assert rows["profile"] == {"time":1, "value":{"goal":2}}
            print("Owner flag, unflag, student denial, bookmark and profile isolation passed")
            assert len(attempts) == 4 and all(a["exam"] is False for a in attempts)
            assert sum(a["correct"] for a in attempts) == c.s["right"]
            assert any(k.startswith("day:") for k in rows)
            assert len([k for k in rows if k.startswith("review:")]) == 4
            assert sum(r["value"]["ms"] for k,r in rows.items() if k.startswith("activity:")) >= 5000
            print("Website practice sync, time, study day and covered material passed")
            assert not c.sched.active and not c.overlay.isVisible()
            c.update(c.s)
            assert c.left == 0 and c.sched.remaining > 0
            assert c.dash.next_label.text() == "Next set"
            yield
            assert c.dash.clock.text() and c.dash.clock.width() > 60
            capture(c.dash, "continuing")
            c.p["batch"] = 3
            c.sched.data.update(anchor=time.time() - 1900, sent=0)
            c.update(c.s)
            assert c.sched.active and c.size == 3
            while not c.question.q:
                yield
            assert c.question.q["material"] == key
            # Ending an unanswered prompt credits time but no answer or card.
            before_ms = sum(r["value"]["ms"] for k,r in rows.items() if k.startswith("activity:"))
            c.question.active_ms = 3456
            c.emergency()
            snapshot = []
            c.web.page.runJavaScript("""JSON.stringify(Object.entries(window.demoRecords)
                .filter(([k]) => /^(activity|answer|review):/.test(k)))""", 0, snapshot.append)
            while not snapshot:
                yield
            saved = dict(json.loads(snapshot[0]))
            activity = [r["value"] for k,r in saved.items() if k.startswith("activity:")]
            assert sum(v["ms"] for v in activity) >= before_ms + 3456
            assert all(v["cards"] == v["rated"] == 0 for v in activity)
            assert sum(k.startswith("answer:") for k in saved) == 4
            assert sum(k.startswith("review:") for k in saved) == 4
            print("Dismissal preserves study time without adding answers or flashcards")
            c.resume()
            c.p["credit"] = False
            c.start(count=1, morning=True)
            while not c.question.q:
                yield
            assert c.question.q["material"] == key
            c.question.choose(0)
            c.question.enter()
            while not c.question.graded:
                yield
            assert not c.question.ratings.isVisible()
            c.question.enter()
            c.p["credit"] = True
            c.web.show("#classes")
            loaded = []
            while not loaded or not loaded[-1]:
                c.web.view.page().runJavaScript(
                    "document.querySelector('main')?.innerText.length>100",
                    0,
                    loaded.append,
                )
                yield
            yield from profile("Website")
            c.web.view.close()
            while c.web.view:
                yield
            c.web.page.runJavaScript("dispatchEvent(new Event('offline'))")
            c.web.poll()
            while c.s.get("online"):
                yield
            assert not c.overlay.isVisible()
            c.web.page.runJavaScript("dispatchEvent(new Event('online'))")
            while not c.s.get("online"):
                c.web.poll()
                yield
            assert c.s["done"] == 4
            print("Single panel, four ratings, warm-up, reminder schedule and reconnect passed")

        case = scenario()
        passed = []
        start = time.monotonic()

        def step():
            try:
                if time.monotonic() - start > 45:
                    raise TimeoutError(c.s)
                next(case)
            except StopIteration:
                passed.append(True)
                app.quit()
            except Exception:  # noqa: BLE001 - convert failures in a Qt callback into nonzero test exit
                import traceback

                traceback.print_exc()
                app.quit()

        timer = QTimer()
        timer.timeout.connect(step)
        timer.start(120)
        app.exec()
        srv.shutdown()
        assert passed


if __name__ == "__main__":
    run()


