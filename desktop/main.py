"""RadReview Companion. Single Qt event loop, one scheduler, no Windows service."""

import json
import logging
import math
import os
import random
import struct
import sys
import time
import wave
from datetime import datetime, timedelta
from logging.handlers import RotatingFileHandler
from pathlib import Path

import psutil
from PySide6.QtCore import (
    QLockFile,
    QObject,
    QSettings,
    QStandardPaths,
    Qt,
    QTimer,
    QUrl,
)
from PySide6.QtGui import QAction, QColor, QIcon, QPainter, QPixmap
from PySide6.QtMultimedia import QSoundEffect
from PySide6.QtWidgets import (
    QApplication,
    QInputDialog,
    QMenu,
    QMessageBox,
    QSystemTrayIcon,
)

import dashboard
import windows
from browser import ROOT, Browser
from policy import DEFAULT, MODES, Schedule, morning_mix, target, tomorrow
from ui import Dashboard, Overlay, Question, Settings, shortcut, theme


def today():
    return datetime.now().date().isoformat()


def message(p, d, s, left):
    voice = p["voice"]
    if voice == "Disabled":
        return ""
    if left <= 0:
        if p["after"] == "Continue":
            return "Target reached. Your regular schedule continues."
        return "Daily target reached."
    if p["mode"] == "Exam preparation" and p["exam"]:
        return f"Exam focus · {p['exam']}  ·  {left} left"
    if d.get("chain"):
        return f"{d['chain']} snoozed. Try one question now."
    if d.get("ignored"):
        return f"{left} remaining. A short session will bring that down."
    if s.get("wrong") and voice == "Professional":
        return f"{s['wrong']} to revisit. Start with a weak topic."
    return {
        "Professional": f"{left} questions remaining today.",
        "Encouraging": f"{s.get('streak', 0)}-day streak. Keep it going!"
        if s.get("streak")
        else "Start with one. Each answer counts.",
        "Strict": f"{left} remaining. Finish today’s questions.",
        "Aggressive": f"Only {left} questions between you and some peace.",
    }[voice]


def icon(color):
    pix = QPixmap(64, 64)
    pix.fill(Qt.transparent)
    painter = QPainter(pix)
    painter.setRenderHint(QPainter.Antialiasing)
    painter.setPen(Qt.NoPen)
    painter.setBrush(QColor("#111b29"))
    painter.drawRoundedRect(0, 0, 64, 64, 12, 12)
    painter.drawPixmap(3, 3, QIcon(str(ROOT / "icon.svg")).pixmap(56, 56))
    painter.setBrush(QColor(color))
    painter.drawEllipse(41, 41, 22, 22)
    painter.end()
    return QIcon(pix)


def tone(path):
    if not path.exists():
        with wave.open(str(path), "wb") as f:
            f.setparams((1, 2, 22050, 0, "NONE", ""))
            f.writeframes(
                b"".join(
                    struct.pack(
                        "<h",
                        int(
                            7000
                            * math.sin(i * 2 * math.pi * 620 / 22050)
                            * math.sin(math.pi * i / 3500)
                        ),
                    )
                    for i in range(3500)
                )
            )
    sound = QSoundEffect()
    sound.setSource(QUrl.fromLocalFile(str(path)))
    return sound


class App(QObject):
    def __init__(self, app, folder):
        super().__init__(app)
        self.app = app
        self.store = QSettings(str(folder / "preferences.ini"), QSettings.IniFormat)
        self.p = {**DEFAULT, **self.read("preferences")}
        if self.p.get("examDay") != today():
            self.p["examTarget"] = 0
        self.uid = ""
        self.coverage = None
        self.s = {}
        self.index = self.size = 0
        self.manual = False
        self.pending = 0
        self.lastExe = None
        self.lastSound = 0
        self.lastSignal = time.time()
        self.sched = Schedule(self.p, {}, time.time())
        self.web = Browser(self)
        self.web.changed.connect(self.update)
        self.dash = Dashboard(self)
        self.question = Question(self)
        self.overlay = Overlay(self)
        self.web.error.connect(
            lambda msg: QMessageBox.warning(self.dash, "Rad Review", msg)
        )
        self.icons = {
            k: icon(v)
            for k, v in {
                "Offline": "#8a96aa",
                "Ready": "#ffbd64",
                "Complete": "#55d6ac",
                "Paused": "#91bfff",
            }.items()
        }
        self.tray = QSystemTrayIcon(self.icons["Offline"], self)
        self.menu = QMenu()

        def action(name, fn, menu=None):
            a = QAction(name, self)
            a.triggered.connect(lambda: fn())
            (menu or self.menu).addAction(a)
            return a

        self.progress = action("Daily progress", self.open)
        action("Open Rad Review", self.web.show)
        action("Dashboard", self.open)
        self.menu.addSeparator()
        action("Start session", lambda: self.start(count=self.p["batch"]))
        action("Answer now", self.start)
        action("Finish today’s goal", lambda: self.start(finish=True))
        self.overlayAction = action(
            "Show overlay", lambda: self.configure({"overlay": not self.p["overlay"]})
        )
        modes = self.menu.addMenu("Mode")
        for m in MODES.split("|"):
            action(m, lambda m=m: self.configure({"mode": m}), modes)
        action("Snooze", self.snooze)
        pause = self.menu.addMenu("Pause")
        action("15 minutes", lambda: self.pause(time.time() + 900), pause)
        action("Until a time…", self.pause_time, pause)
        action("Until last active app closes", self.pause_app, pause)
        action("Until tomorrow", lambda: self.pause(tomorrow(time.time())), pause)
        action("Emergency pause · 1 hour", self.emergency)
        action("Resume", self.resume)
        self.menu.addSeparator()
        action("Settings", self.settings)
        action("Exit", self.quit)
        self.tray.setContextMenu(self.menu)
        self.tray.activated.connect(
            lambda reason: self.open() if reason == QSystemTrayIcon.Trigger else None
        )
        self.tray.messageClicked.connect(self.open)
        self.tray.show()
        self.timer = QTimer(self)
        self.timer.timeout.connect(self.tick)
        self.clock_timer = QTimer(self)
        self.clock_timer.timeout.connect(self.refresh_countdown)
        self.clock_timer.start(1000)
        self.keys = []
        self.sound = None
        self.folder = folder
        self.restore(self.dash, "dashboard")
        self.apply()
        self.render()
        if not QSystemTrayIcon.isSystemTrayAvailable() or (
            self.p["view"] == "Dashboard" and "--startup" not in sys.argv
        ):
            self.open()
        if self.p["view"] == "Website":
            self.web.show()
        app.aboutToQuit.connect(self.cleanup)
        app.screenRemoved.connect(lambda *_: self.relocate())
        if self.p["log"]:
            logging.getLogger("companion").info("Started")

    def read(self, key):
        try:
            return json.loads(self.store.value(key, "{}"))
        except (ValueError, TypeError):
            return {}

    def save(self):
        if self.uid:
            now = time.time()
            if (
                now - getattr(self, "lastSave", 0) < 30
                and self.sched.status == getattr(self, "lastStatus", "")
                and not self.force
            ):
                return
            self.lastSave = now
            self.lastStatus = self.sched.status
            self.force = False
            self.store.setValue("schedule/" + self.uid, json.dumps(self.sched.data))
            self.store.sync()

    force = True

    def save_geometry(self, w, key):
        self.store.setValue("geometry/" + key, w.saveGeometry())

    def restore(self, w, key):
        value = self.store.value("geometry/" + key)
        if value:
            w.restoreGeometry(value)

    def position(self, w, key, number, where):
        if where == "Remember" and self.store.contains("geometry/" + key):
            return self.restore(w, key)
        screens = self.app.screens()
        screen = (
            screens[number - 1]
            if 0 < number <= len(screens)
            else self.app.primaryScreen()
        )
        r = screen.availableGeometry().adjusted(16, 30, -16, -16)
        w.resize(min(r.width(), w.width()), min(r.height(), w.height()))
        if where in ("Center", "Remember"):
            w.move(r.center() - w.rect().center())
        else:
            w.move(
                r.left() if "left" in where else r.right() - w.width(),
                r.top() if "Top" in where else r.bottom() - w.height(),
            )

    def relocate(self):
        p = self.p
        self.position(self.overlay, "overlay", p["display"], p["corner"])

    def configure(self, changes):
        if "startup" in changes and changes["startup"] != self.p["startup"]:
            try:
                windows.startup(changes["startup"])
            except OSError:
                return (
                    QMessageBox.warning(
                        self.dash, "Startup", "Windows could not update startup."
                    )
                    and False
                )
        if changes.get("examTarget") and changes["examTarget"] != self.p["examTarget"]:
            changes["examDay"] = today()
        timing_changed = any(changes.get(k, self.p[k]) != self.p[k]
                             for k in ("minimum", "maximum", "schedule", "mode"))
        if "coverage" in changes:
            selection = changes.pop("coverage")
            if self.uid:
                if (self.sched.active and selection is not None and self.question.q
                        and not self.question.graded and not self.question.busy
                        and self.question.q["material"] not in selection):
                    self.end()
                self.coverage = selection
                self.store.setValue("coverage/" + self.uid, json.dumps({"selected": selection}))
        self.p.update(changes)
        self.store.setValue("preferences", json.dumps(self.p))
        self.store.sync()
        if timing_changed:
            self.sched.reset(time.time())
        self.force = True
        self.apply()
        self.tick()
        return True

    def apply(self):
        p = self.p
        self.app.setStyleSheet(theme(p["theme"] == "Light"))
        self.timer.start(1000 * p["poll"])
        self.update_pin()
        self.overlay.configure()
        self.overlay.setFixedWidth(p["width"])
        self.overlayAction.setText(("Hide" if p["overlay"] else "Show") + " overlay")
        for key in self.keys:
            key.setEnabled(False)
            key.deleteLater()
        self.keys = [
            shortcut(self.dash, p[k], f)
            for k, f in [
                ("homeKey", self.open),
                ("startKey", self.start),
                ("laterKey", self.snooze),
            ]
        ]
        self.relocate()

    def settings(self):
        self.open()
        Settings(self).exec()

    def update_pin(self):
        pin = self.p["alwaysTop"] or (
            self.sched.active and self.dash.stack.currentWidget() is self.question
            and (not self.manual or self.p["mode"] in ("Strict", "Daily enforcement"))
        )
        if bool(self.dash.windowFlags() & Qt.WindowStaysOnTopHint) != pin:
            visible = self.dash.isVisible()
            self.dash.setWindowFlag(Qt.WindowStaysOnTopHint, pin)
            if visible:
                self.dash.show()

    def show_question(self):
        self.dash.stack.setCurrentWidget(self.question)
        self.dash.setWindowTitle("Rad Review · Practice")
        self.update_pin()
        self.raise_panel()

    def open(self):
        self.dash.home_page()
        self.update_pin()
        self.raise_panel()

    def raise_panel(self):
        self.overlay.hide()
        if not self.dash.isVisible() or self.dash.isMinimized():
            self.dash.showNormal()
        self.dash.raise_()
        self.dash.activateWindow()

    def toggle_pause(self):
        if self.sched.status in ("Paused", "Snoozed"):
            self.resume()
        else:
            self.pause(tomorrow(time.time()))

    def pause(self, until, emergency=False, app=None):
        if (
            not emergency
            and self.p["confirm"]
            and self.p["mode"] in ("Strict", "Daily enforcement")
            and QMessageBox.question(self.dash, "Pause", "Pause scheduled questions?")
            != QMessageBox.Yes
        ):
            return
        self.sched.data.update(pause=until, app=app)
        self.end()
        self.update(self.s)

    def pause_time(self):
        value, ok = QInputDialog.getText(
            self.dash, "Pause", "Resume at (24-hour HH:mm)"
        )
        if not ok:
            return
        try:
            t = datetime.strptime(value, "%H:%M")
        except ValueError:
            return QMessageBox.warning(self.dash, "Time", "Use HH:mm.")
        when = datetime.now().replace(hour=t.hour, minute=t.minute, second=0)
        if when <= datetime.now():
            when += timedelta(days=1)
        self.pause(when.timestamp())

    def pause_app(self):
        if not self.lastExe:
            return QMessageBox.information(
                self.dash, "Pause", "Focus the application for a few seconds first."
            )
        pid, name = self.lastExe
        if (
            QMessageBox.question(self.dash, "Pause", "Pause until " + name + " closes?")
            == QMessageBox.Yes
        ):
            self.pause(0, True, [pid, name])

    def emergency(self):
        self.pause(time.time() + 3600, True)

    def resume(self):
        self.sched.data.update(pause=0, app=None, until=0)
        self.force = True
        self.update(self.s)

    def snooze(self):
        now = time.time()
        if not self.uid or not self.sched.snoozable(now):
            return
        self.sched.dismiss(now, True)
        self.end()
        self.update(self.s)

    def tick(self):
        if time.time() - self.lastSignal > max(45, self.p["poll"] * 3):
            self.update(dict(self.s, online=False, message="Reconnecting…"))
        self.web.poll()

    def update(self, s):
        now = time.time()
        self.lastSignal = now
        if self.p.get("examDay") != today():
            self.p["examTarget"] = 0
        if s.get("uid", "") != self.uid:
            self.end()
            self.uid = s.get("uid", "")
            self.coverage = self.read("coverage/" + self.uid).get("selected") if self.uid else None
            self.sched = Schedule(
                self.p, self.read("schedule/" + self.uid) if self.uid else {}, now
            )
            self.dash.heading.setText("Today" if self.uid else "Rad Review")
        self.s = s
        if self.question.q:
            self.question.refresh_flag(s.get("questionFlag"))
        p = self.p
        d = self.sched.data
        name, full, idle, pid = windows.context()
        if (
            pid
            and pid != os.getpid()
            and name not in ("explorer.exe", "shellexperiencehost.exe")
        ):
            self.lastExe = (pid, name)
        if d.get("app"):
            try:
                if psutil.Process(d["app"][0]).name().lower() != d["app"][1]:
                    d.pop("app")
            except psutil.Error:
                d.pop("app")
        studying = bool(
            (self.web.view and self.web.view.isActiveWindow())
            or (self.app.activeModalWidget() and not self.sched.active)
        )
        action = self.sched.tick(now, s, name, full, idle, studying)
        if (
            self.sched.active
            and self.finishGoal
            and not self.left
            and not self.question.graded
        ):
            self.end()
        if self.sched.active and (
            not s.get("online")
            or (
                not self.manual
                and (
                    self.sched.status
                    in ["Quiet hours", "Deferred", "Fullscreen", "Studying", "Idle"]
                    or (self.left <= 0 and not self.extra and p["after"] != "Continue")
                )
            )
        ):
            if self.question.graded and self.left <= 0 and s.get("online"):
                self.size = self.index
                self.question.submit.setText("Done")
                self.update_pin()
                self.manual = True
            else:
                self.end()
        self.render()
        if action:
            self.force = True
            if action == "brief":
                self.dash.heading.setText("Daily briefing")
                self.open()
            if action == "ask":
                if self.sched.level > 1 and p["popup"]:
                    self.open()
                n = (
                    p["morning"]
                    if self.sched.morning
                    else random.randint(1, p["batch"])
                    if p["randomCount"]
                    else p["batch"]
                )
                self.start(count=n, automatic=True, morning=self.sched.morning)
            if (
                action in ("notify", "complete", "ask")
                and self.sched.status != "Quiet hours"
            ) and (action != "ask" or self.sched.level > 1):
                self.notify(action == "complete")

        self.save()

    @property
    def left(self):
        return max(0, target(self.p, self.s, today()) - self.s.get("done", 0))

    def notify(self, complete):
        p = self.p
        if p["voice"] == "Disabled" or not p["notify"]:
            return
        if complete or self.left:
            self.tray.showMessage(
                "Rad Review",
                message(p, self.sched.data, self.s, self.left),
                QSystemTrayIcon.NoIcon,
                4000,
            )
        else:
            self.tray.showMessage(
                "Rad Review", "Optional review available.", QSystemTrayIcon.NoIcon, 4000
            )
        if p["volume"] and time.time() - self.lastSound >= 60 * p["soundGap"]:
            if not self.sound:
                self.sound = tone(self.folder / "reminder.wav")
            self.sound.setVolume(p["volume"] / 100)
            self.sound.play()
            self.lastSound = time.time()

    def refresh_countdown(self):
        if not self.uid:
            return
        label, seconds = self.sched.countdown(time.time())
        clock = ""
        if seconds is not None:
            minutes, sec = divmod(seconds, 60)
            hours, minutes = divmod(minutes, 60)
            clock = (f"{hours}:" if hours else "") + f"{minutes:02}:{sec:02}"
        self.dash.next_label.setText(label)
        self.dash.clock.setText(clock)
        self.dash.clock.setVisible(bool(clock))
        if seconds == 0 and getattr(self, "_deadline_checked", None) != self.sched.last:
            self._deadline_checked = self.sched.last
            self.web.poll()
        if self.p["style"] == "Countdown":
            self.overlay.title.setText(f"{label}  {clock}".strip())

    def render(self):
        s, p, w = self.s, self.p, self.dash
        sch = self.sched
        online = s.get("online", False)
        done = s.get("done", 0)
        goal = target(p, s, today())
        pct = min(100, int(done * 100 / goal))
        timer = f"{math.ceil(sch.remaining / 60)} min" if sch.remaining else sch.status
        state = (
            "Offline"
            if not online
            else "Complete"
            if not self.left
            else "Paused"
            if sch.status in ("Paused", "Snoozed", "Quiet hours")
            else "Ready"
        )
        self.tray.setIcon(self.icons[state])
        progress = (f"{done} / {goal} today   ·   {self.left} left" if self.left
                    else f"{done} today   ·   Target reached")
        self.tray.setToolTip(f"Rad Review · {sch.status}\n" + progress)
        self.progress.setText(progress if self.uid else "Daily progress")
        w.login.setVisible(not self.uid)
        w.study.setVisible(bool(self.uid))
        w.status.setVisible(bool(self.uid))
        w.cloud.setVisible(bool(self.uid))
        w.separator.setVisible(bool(self.uid))
        dashboard.sync(w, s.get("message", "Connecting…"), online, p["theme"] == "Light")
        w.goal.setText(f"{done} / {goal} today" if self.left else f"{done} today  ✓")
        w.remaining.setText(f"{self.left} left" if self.left else "Target reached")
        w.progress.setValue(pct)
        w.progress.setVisible(bool(self.uid))
        w.now.setEnabled(online)
        w.now.setText("Resume set" if sch.active else "Answer now")
        w.finish.setVisible(bool(self.left and not sch.active))
        w.finish.setText("Finish today’s goal")
        w.finish.setEnabled(online)
        w.pause.setText(
            "Resume" if sch.status in ("Paused", "Snoozed") else "Pause today"
        )
        for b in (w.later, self.question.later):
            b.setEnabled(bool(online and (self.left or p["after"] != "Stop") and sch.snoozable(time.time())))
        if not self.uid:
            w.message.clear()
            self.overlay.hide()
            return
        accuracy = f"{s['right'] / done:.0%}" if done else "—"
        dashboard.refresh(w, s, p, accuracy)
        msg = message(p, sch.data, s, self.left)
        w.message.setText(msg if online else s.get("message", "Connecting…"))
        w.message.setVisible(bool(w.message.text()))
        self.question.goal.setText(
            "Warm-up  ·  answers not recorded"
            if self.sched.active and self.isMorning and not p["credit"]
            else "   ·   ".join(filter(None, (progress, s.get("message"))))
        )
        self.question.progress.setValue(round(100 * self.index / max(1, self.size)))
        o = self.overlay
        if sch.overlay and not sch.active and (not w.isVisible() or w.isMinimized()):
            o.setWindowOpacity(min(1, p["opacity"] / 100 + 0.05 * (sch.level - 1)))
            o.title.setText(
                ("Next  ·  " + timer)
                if p["style"] == "Countdown"
                else f"{progress}  ·  {pct}%"
            )
            o.progress.setValue(pct)
            o.info.setText(
                (f"{s['streak']} day streak   ·   {timer}" if p["details"] else "")
                + ("\n" + msg if p["style"] == "Expanded" or sch.level >= 2 else "")
            )
            o.info.setVisible(
                bool(o.info.text())
                and (sch.level >= 2 or p["style"] not in ("Pill", "Bar", "Edge"))
            )
            o.setFixedWidth(
                (240 if p["style"] == "Edge" else p["width"]) + 12 * (sch.level - 1)
            )
            o.adjustSize()
            if not o.isVisible():
                self.position(o, "overlay", p["display"], p["corner"])
                o.show()
        else:
            o.hide()
        self.refresh_countdown()

    def start(self, count=None, finish=False, automatic=False, morning=False):
        if self.sched.active:
            if self.question.q:
                self.show_question()
            return
        if not self.s.get("online"):
            return self.open()
        if count is None:
            count = self.p["batch"]
        self.manual = not automatic
        self.isMorning = morning
        self.extra = not self.left
        self.finishGoal = finish
        self.size = (
            self.left
            if finish
            else min(count, self.left)
            if automatic and self.left and self.p["after"] != "Continue"
            else count
        )
        if not self.size:
            return
        self.index = 0
        self.sched.active = True
        self.question.progress.setValue(0)
        self.overlay.hide()
        if not self.dash.isVisible():
            self.position(self.dash, "dashboard", self.p["monitor"], self.p["place"])
        self.fetch()

    def fetch(self):
        self.pending += 1
        seq = self.pending
        p = {
            k: self.p[k]
            for k in (
                "gap",
                "cooldown",
                "retry",
                "weak",
                "position",
                "pre",
                "other",
                "care",
                "topic",
                "difficulty",
                "recall",
            )
        }
        if self.p["mode"] == "Exam preparation":
            p["topic"] = self.p["exam"] or p["topic"]
        if self.isMorning:
            p.update(morning_mix(p, self.p["boost"]), difficulty=self.p["early"])
        p["dueOnly"] = not self.manual and self.extra and self.p["after"] == "Due reviews"
        p["stopAtGoal"] = (
            target(self.p, self.s, today())
            if (self.finishGoal or (not self.manual and not self.extra and self.p["after"] != "Continue"))
            else 0
        )
        p["coverage"] = self.coverage
        p["record"] = not self.isMorning or self.p["credit"]

        def received(q):
            if seq != self.pending:
                return
            if not q:
                self.end()
                if self.manual:
                    self.open()
                    self.dash.message.setText(
                        "No questions available. Check Covered material, difficulty or repeat limits."
                    )
                return
            self.question.present(q)

        self.web.call("next", self.uid, p, done=received)

    def advance(self):
        if self.index >= self.size or (self.finishGoal and not self.left):
            again = self.isMorning and self.p["continueNow"] and (self.left or self.p["after"] == "Continue")
            self.end()
            if again:
                self.start(count=self.p["batch"], automatic=True)
        else:
            self.fetch()

    def end(self, dismiss=False):
        self.pending += 1
        if self.sched.active:
            if self.uid:
                self.question.measure()
                key = self.question.q["key"] if self.question.q else None
                self.web.call("finishSet", self.uid, key, self.question.active_ms)
            if dismiss and not self.question.graded:
                self.sched.dismiss(time.time())
            else:
                self.sched.reset(time.time())
        self.sched.active = False
        self.question.q = None
        self.dash.home_page()
        self.update_pin()
        self.force = True
        self.save()

    def quit(self):
        self.app.quit()

    def cleanup(self):
        self.clock_timer.stop()
        self.timer.stop()
        self.end()
        self.tray.hide()
        self.overlay.hide()
        self.save_geometry(self.dash, "dashboard")
        self.web.shutdown()
        self.store.sync()
        if self.p["log"]:
            logging.getLogger("companion").info("Stopped")


def main():
    app = QApplication(sys.argv)
    app.setApplicationName("RadReview")
    app.setApplicationVersion("0.1.0")
    app.setQuitOnLastWindowClosed(False)
    app.setWindowIcon(icon("#80beff"))
    folder = Path(QStandardPaths.writableLocation(QStandardPaths.AppLocalDataLocation))
    folder.mkdir(parents=True, exist_ok=True)
    lock = QLockFile(str(folder / "instance.lock"))
    lock.setStaleLockTime(0)
    if not lock.tryLock(0):
        return QMessageBox.information(
            None, "Rad Review", "Already running. Open Rad Review from the system tray."
        )
    logging.basicConfig(
        handlers=[
            RotatingFileHandler(folder / "app.log", maxBytes=100000, backupCount=1)
        ],
        level=logging.INFO,
        format="%(asctime)s %(message)s",
    )
    app.companion = App(app, folder)
    return app.exec()


if __name__ == "__main__":
    main()
