import time

import psutil
import dashboard
from PySide6.QtCore import QEvent, Qt, QTime, QTimer
from PySide6.QtGui import QColor, QIcon, QKeySequence, QPainter, QPainterPath, QPen, QPixmap, QShortcut
from PySide6.QtWidgets import (
    QAbstractSpinBox,
    QCheckBox,
    QComboBox,
    QDialog,
    QFormLayout,
    QHBoxLayout,
    QKeySequenceEdit,
    QLabel,
    QLineEdit,
    QListWidget,
    QMessageBox,
    QProgressBar,
    QPushButton,
    QRadioButton,
    QScrollArea,
    QStackedWidget,
    QTabWidget,
    QVBoxLayout,
    QWidget,
)

from coverage_picker import MaterialPicker
from controls import (
    MIX, CHOICES, HEADINGS, HINTS, LABELS, MODES_HELP, UNITS, ZERO,
    Focus, MixEditor, Stepper, Targets,
)
from policy import GROUPS, RULES, study_windows


def theme(light):
    bg, panel, ink, line, accent, muted = (
        ("#f4f8fc", "#ffffff", "#132437", "#c6d4e3", "#2368ad", "#415f7c")
        if light
        else ("#0d121a", "#18212d", "#f3f7ff", "#2a394d", "#80beff", "#a8c3df")
    )
    good, bad, hard = ("#087749", "#ad2339", "#895500") if light else ("#64d8a5", "#ff8898", "#e5b25f")
    return f"""
 QWidget{{background:{bg};color:{ink};font:10pt "Segoe UI";}}
 QLabel{{background:transparent;}}
 QFrame#metric,QFrame#activity{{background:{panel};border:1px solid {line};border-radius:12px;}}
 QFrame#activity QScrollArea,QWidget#courseBody{{background:{panel};}}
 QLabel#metricNumber{{font-size:16pt;font-weight:700;}}
 QLabel#courseTitle{{font-size:13pt;font-weight:650;}}
 QLabel#courseCode{{font-weight:600;}}
 QPushButton#headerLink{{border:0;background:transparent;color:{ink};padding:6px;}}
 QPushButton#headerLink:hover{{background:{panel};color:{accent};}}
 QLabel#divider{{color:{line};}}
 QWidget#nextSet,QWidget#signin{{background:{panel};border:1px solid {line};border-radius:14px;}}
 QLabel#clock{{font: bold 18pt "Consolas";color:{accent};}}
 QLabel#title{{font-size:17pt;font-weight:650;}}
 QPushButton#step{{font-size:15pt;padding:0;background:{line};}}
 QLabel#section{{font-size:11pt;font-weight:650;color:{accent};padding-top:6px;}}
 QComboBox QAbstractItemView{{background:{panel};color:{ink};selection-background-color:{accent};selection-color:{bg};}}
 QLabel#muted{{color:{muted};}}
 QLabel#accent{{font-weight:650;color:{accent};}}
 QPushButton,QComboBox,QSpinBox,QLineEdit,QTimeEdit,QKeySequenceEdit,QListWidget,QRadioButton,QCheckBox#choice{{background:{panel};border:1px solid {line};border-radius:7px;padding:8px;}}
 QPushButton{{color:{accent};font-weight:600;}}
 QPushButton#primary,QListWidget::item:selected{{background:{accent};color:{bg};border-radius:6px;}}
 QListWidget::item{{padding:6px;}}
 QPushButton:hover,QPushButton:focus,QRadioButton:checked,QCheckBox#choice:checked{{border:1px solid {accent};}}
 QPushButton:disabled{{color:{muted};background:{panel};}}
 QProgressBar{{background:{line};border:0;border-radius:4px;max-height:8px;min-height:8px;}}
 QProgressBar::chunk{{background:{accent};border-radius:4px;}}
 QScrollArea{{border:0;}}
 QScrollBar:vertical{{background:{bg};width:8px;}}
 QScrollBar::handle:vertical{{background:{line};border-radius:4px;min-height:30px;}}
 QScrollBar::add-line:vertical,QScrollBar::sub-line:vertical{{height:0;}}
 QCheckBox::indicator,QRadioButton::indicator{{width:14px;height:14px;border:1px solid {muted};border-radius:3px;background:{bg};}}
 QRadioButton::indicator{{border-radius:8px;}}
 QCheckBox::indicator:checked,QRadioButton::indicator:checked{{background:{accent};border:2px solid {ink};}}
 QWidget#practice{{background:{panel};border:1px solid {line};border-radius:14px;}}
 QWidget#practice QScrollArea, QWidget#practice QScrollArea QWidget#prompt{{background:{panel};}}
 QLabel#promptTitle{{font-size:15pt;font-weight:650;}}
 QRadioButton#choice,QCheckBox#choice{{background:{bg};border-radius:10px;padding:10px;}}
 QRadioButton#choice:hover,QCheckBox#choice:hover,QRadioButton#choice:checked,QCheckBox#choice:checked{{border-color:{accent};}}
 QWidget#choice[mark="right"],QWidget#choice[mark="wrong"]{{border-width:2px;}}
 QWidget#choice[mark="right"]{{border-color:{good};}}
 QWidget#choice[mark="wrong"]{{border-color:{bad};}}
 QLabel#right,QWidget#choice[mark="right"] QLabel,QPushButton#Good{{color:{good};}}
 QLabel#wrong,QWidget#choice[mark="wrong"] QLabel,QPushButton#Again{{color:{bad};}}
 QPushButton#Hard{{color:{hard};}}
 QPushButton[rating="true"]{{background:{bg};font-weight:650;padding:6px 2px;border-radius:9px;}}
 QPushButton[rating="true"]:hover{{border-color:{accent};background:{panel};}}
 QTabWidget::pane{{border:0;}}
 QTabBar::tab{{padding:9px 16px;color:{muted};border-bottom:2px solid {line};}}
 QTabBar::tab:selected{{border-bottom:2px solid {accent};color:{accent};font-weight:600;}}
 QTreeWidget{{border:1px solid {line};border-radius:8px;background:{panel};}}
 QTreeWidget::item{{padding:6px 4px;}}
 QTreeWidget::item:hover{{background:{line};}}
 QTreeWidget::indicator{{width:16px;height:16px;}}
 QHeaderView::section{{background:{bg};color:{muted};border:0;padding:8px;}}
 QMenu::item{{padding:6px 24px;}}QMenu::item:selected{{background:{panel};color:{accent};}}
 """


def text(box, s="", role=""):
    label = QLabel(s)
    label.setTextFormat(Qt.PlainText)
    label.setWordWrap(True)
    label.setObjectName(role)
    box.addWidget(label)
    return label


def row(box):
    h = QHBoxLayout()
    box.addLayout(h)
    return h


def btn(box, title, fn, primary=False):
    b = QPushButton(title)
    b.clicked.connect(lambda: fn())
    if primary:
        b.setObjectName("primary")
    box.addWidget(b)
    return b


def bar(box):
    b = QProgressBar()
    b.setTextVisible(False)
    box.addWidget(b)
    return b


def scroll(box):
    content = QWidget()
    area = QScrollArea()
    area.setWidgetResizable(True)
    area.setWidget(content)
    box.addWidget(area, 1)
    return content


def shortcut(host, key, fn):
    s = QShortcut(QKeySequence(key), host)
    s.activated.connect(fn)
    s.setAutoRepeat(False)
    return s


class Dashboard(QWidget):
    def __init__(self, c):
        super().__init__()
        self.c = c
        self.setWindowTitle("Rad Review · Today")
        self.resize(610, 655)
        self.stack = QStackedWidget(self)
        shell = QVBoxLayout(self)
        shell.setContentsMargins(0, 0, 0, 0)
        shell.addWidget(self.stack)
        self.home = QWidget()
        self.stack.addWidget(self.home)
        layout = QVBoxLayout(self.home)
        layout.setContentsMargins(20, 18, 20, 18)
        layout.setSpacing(12)
        head = row(layout)
        self.heading = text(head, "Rad Review", "courseTitle")
        head.addStretch()
        self.cloud = dashboard.label()
        head.addWidget(self.cloud)
        self.status = dashboard.label("Connecting…", "courseCode")
        head.addWidget(self.status)
        self.separator = dashboard.label("│", "divider")
        head.addWidget(self.separator)
        self.website = btn(head, "Website", c.web.show)
        head.addWidget(dashboard.label("│", "divider"))
        self.settings_button = btn(head, "Settings", c.settings)
        for button in (self.website, self.settings_button):
            button.setObjectName("headerLink")
            button.setCursor(Qt.PointingHandCursor)
        self.login = QWidget()
        panel = QVBoxLayout(self.login)
        panel.setContentsMargins(4, 0, 4, 0)
        panel.addStretch()
        card = QWidget()
        card.setObjectName("signin")
        panel.addWidget(card)
        box = QVBoxLayout(card)
        box.setContentsMargins(26, 28, 26, 28)
        box.setSpacing(14)
        self.welcome = text(box, "", "title")
        self.hint = text(box, "", "muted")
        box.addSpacing(6)
        self.google = btn(box, "Continue with Google", c.web.google, True)
        self.email = btn(box, "Sign in with email", lambda: c.web.show("#profile"))
        self.cancel = btn(box, "Cancel sign-in", c.web.cancel_login)
        for button in (self.google, self.email, self.cancel):
            button.setMinimumHeight(42)
        self.busy = bar(box)
        self.busy.setRange(0, 0)
        self.note = text(panel, "Use the same account you use on the Rad Review website.", "muted")
        self.note.setAlignment(Qt.AlignCenter)
        panel.setSpacing(18)
        panel.addStretch()
        self.sign_in_state("")
        layout.addWidget(self.login, 1)
        self.study = QWidget()
        layout.addWidget(self.study, 1)
        layout = QVBoxLayout(self.study)
        layout.setContentsMargins(0, 0, 0, 0)
        layout.setSpacing(12)
        strip = row(layout)
        self.goal = text(strip, "", "title")
        self.remaining = text(strip, "", "muted")
        strip.addStretch()
        self.next_label = text(strip, "Next set", "muted")
        self.next_label.setAlignment(Qt.AlignRight | Qt.AlignVCenter)
        self.clock = dashboard.label("", "clock")
        strip.addWidget(self.clock)
        self.progress = bar(layout)
        dashboard.build(self, layout)
        self.message = text(layout, "", "muted")
        actions = row(layout)
        self.now = btn(actions, "Answer now", c.start, True)
        self.finish = btn(
            actions, "Finish today’s goal", lambda: c.start(finish=True)
        )
        for button in (self.now, self.finish):
            button.setMinimumHeight(42)
        r = row(layout)
        self.later = btn(r, "Snooze", c.snooze)
        self.pause = btn(r, "Pause", c.toggle_pause)
        btn(r, "Emergency pause", c.emergency)
        btn(r, "Exit", c.quit)
        shortcut(self, "Escape", self.escape)

    def escape(self):
        if self.stack.currentWidget() is self.home:
            self.close()
        else:
            self.c.end(True)

    def home_page(self):
        self.setWindowTitle("Rad Review · Today")
        self.stack.setCurrentWidget(self.home)
        self.now.setText("Resume set" if self.c.sched.active else "Answer now")
        self.finish.setVisible(bool(self.c.left and not self.c.sched.active))

    def sign_in_state(self, stage, message=""):
        waiting = stage == "waiting"
        self.google.setVisible(not stage)
        self.email.setVisible(not stage)
        self.cancel.setVisible(waiting)
        self.busy.setVisible(bool(stage))
        self.note.setVisible(not stage)
        if waiting:
            title = "Continue in your browser"
            detail = "Choose your Google account in the browser window. Rad Review will sign you in automatically when you finish."
        elif stage:
            title = "Signing you in…"
            detail = "Connecting to your Rad Review account and loading your progress."
        else:
            title = "Sign in to study"
            detail = message or "Pick up where you left off. Your answers, progress and daily goal sync across devices."
        self.welcome.setText(title)
        self.hint.setText(detail)

    def closeEvent(self, event):
        if self.c.sched.active:
            self.c.end(True)
        self.c.save_geometry(self, "dashboard")
        if not self.c.p["tray"]:
            self.c.quit()
        event.accept()


def flag_icon(marked, light):
    pixmap = QPixmap(48, 48)
    pixmap.setDevicePixelRatio(2)
    pixmap.fill(Qt.transparent)
    painter = QPainter(pixmap)
    painter.setRenderHint(QPainter.Antialiasing)
    color = QColor(("#ad2339" if light else "#ff8898") if marked else
                   ("#2368ad" if light else "#80beff"))
    painter.setPen(QPen(color, 1.7, Qt.SolidLine, Qt.RoundCap, Qt.RoundJoin))
    path = QPainterPath()
    path.moveTo(5, 4)
    path.cubicTo(10, 1, 14, 7, 20, 4)
    path.lineTo(20, 14)
    path.cubicTo(14, 17, 10, 11, 5, 14)
    path.closeSubpath()
    if marked:
        painter.fillPath(path, color)
    painter.drawPath(path)
    painter.drawLine(5, 4, 5, 21)
    painter.end()
    return QIcon(pixmap)


class Question(QWidget):
    def __init__(self, c):
        super().__init__(c.dash.stack)
        c.dash.stack.addWidget(self)
        self.c = c
        self.q = None
        self.busy = self.graded = False
        self.buttons = []
        self.active_ms = 0
        self.sampled = self.interacted = time.monotonic()
        self.activity = QTimer(self)
        self.activity.timeout.connect(self.measure)
        self.activity.start(1000)
        layout = QVBoxLayout(self)
        layout.setContentsMargins(16, 14, 16, 12)
        layout.setSpacing(10)
        top = row(layout)
        btn(top, "‹  Dashboard", c.open)
        self.count = text(top, "", "accent")
        self.count.setAlignment(Qt.AlignCenter)
        self.star = btn(top, "Bookmark", self.bookmark)
        self.flag = btn(top, "", self.toggle_flag)
        self.flag.setFixedSize(36, 36)
        self.flag.setStyleSheet("padding: 4px;")
        self.flag.setIconSize(self.flag.size() * 0.6)
        self.flag.setCursor(Qt.PointingHandCursor)
        self.flag.hide()
        self.flag_pending = False
        self.flag_generation = 0
        self.progress = bar(layout)
        panel = QWidget()
        panel.setObjectName("practice")
        layout.addWidget(panel, 1)
        card = QVBoxLayout(panel)
        card.setContentsMargins(14, 12, 14, 12)
        content = scroll(card)
        content.setObjectName("prompt")
        self.body = QVBoxLayout(content)
        self.body.setContentsMargins(3, 4, 7, 6)
        self.body.setSpacing(10)
        self.topic = text(self.body, "", "muted")
        self.title = text(self.body, "", "promptTitle")
        self.options = QVBoxLayout()
        self.options.setSpacing(8)
        self.body.addLayout(self.options)
        self.result = text(self.body, "", "accent")
        self.why = text(self.body)
        self.body.addStretch()
        self.submit = btn(card, "Check answer", self.enter, True)
        self.submit.setMinimumHeight(40)
        self.ratings = QWidget()
        self.ratings.setStyleSheet("QWidget#ratings { background: transparent; }")
        self.ratings.setObjectName("ratings")
        buttons = QHBoxLayout(self.ratings)
        buttons.setContentsMargins(0, 0, 0, 0)
        buttons.setSpacing(6)
        self.rating_buttons = []
        for label in ("Again", "Hard", "Good", "Easy"):
            button = btn(buttons, label, lambda name=label: self.rate(name))
            button.setProperty("rating", True)
            button.setObjectName(label)
            button.setMinimumHeight(60)
            self.rating_buttons.append(button)
        card.addWidget(self.ratings)
        self.goal = text(layout, "", "muted")
        bottom = row(layout)
        self.later = btn(bottom, "Snooze", c.snooze)
        btn(bottom, "Pause now", c.emergency)
        btn(bottom, "Dismiss", lambda: c.end(True))
        for i in range(9):
            shortcut(self, str(i+1), lambda n=i: self.number(n))
            shortcut(self, chr(65+i), lambda n=i: self.choose(n))
        for key in ("Return", "Enter"):
            shortcut(self, key, self.enter)

    def measure(self):
        now = time.monotonic()
        if (self.q and not self.busy and self.isVisible() and self.isActiveWindow()
                and not self.window().isMinimized()):
            # Match the website's inactivity cutoff. Never charge time asleep.
            elapsed = min(now, self.interacted + 180) - self.sampled
            self.active_ms += round(1000 * min(2, max(0, elapsed)))
        self.sampled = now

    def eventFilter(self, obj, event):
        if self.q and event.type() in (QEvent.KeyPress, QEvent.MouseButtonPress,
                                       QEvent.Wheel, QEvent.Shortcut, QEvent.WindowActivate):
            self.measure()
            self.interacted = self.sampled
        return False

    def number(self, n):
        if self.graded and self.ratings.isVisible():
            if n < 4:
                self.rating_buttons[n].click()
        else:
            self.choose(n)

    def choose(self, n):
        if self.q and n < len(self.buttons) and not self.graded and not self.busy:
            self.buttons[n].click()

    def refresh_flag(self, state):
        if self.flag_pending or not self.q:
            return
        if state and state["key"] != self.q["key"]:
            return
        self.flag_generation += 1
        generation = self.flag_generation
        if not state:
            self.flag.hide()
            return

        def display(student):
            if generation != self.flag_generation or not self.q or self.flag_pending:
                return
            self.flag.setVisible(not student)
            if student:
                return
            marked = state["marked"]
            self.q["questionFlag"] = state
            title = "Remove flag" if marked else "Flag question"
            self.flag.setAccessibleName(title)
            self.flag.setToolTip(title)
            self.flag.setIcon(flag_icon(marked, self.c.p["theme"] == "Light"))

        self.c.web.check_student_view(display)

    def toggle_flag(self):
        if not self.q or self.flag_pending or not self.q.get("questionFlag"):
            return
        key, user = self.q["key"], self.c.uid
        marked = not self.q["questionFlag"]["marked"]
        self.flag_pending = True
        self.flag.setEnabled(False)

        def saved(state):
            if not self.q or self.q["key"] != key:
                return
            self.flag_pending = False
            self.flag.setEnabled(True)
            self.refresh_flag(state)
            self.c.web.poll()

        def checked(student):
            if not self.q or self.q["key"] != key:
                return
            if student or self.c.uid != user:
                return saved(None)
            self.c.web.call("setQuestionFlag", user, key, marked, done=saved)

        self.c.web.check_student_view(checked)

    def bookmark(self):
        if not self.q:
            return
        self.c.web.call("bookmark", self.c.uid, self.q["key"])
        self.q["star"] = not self.q["star"]
        self.star.setText("Bookmarked" if self.q["star"] else "Bookmark")

    def present(self, q):
        self.q = q
        self.flag_pending = False
        self.flag.setEnabled(True)
        self.flag.hide()
        self.refresh_flag(q.get("questionFlag"))
        self.sampled = self.interacted = time.monotonic()
        self.active_ms = 0
        self.busy = self.graded = False
        self.topic.setText(
            q["course"].upper().replace("-", " ")
            + "   /   "
            + str(q.get("topic") or "Review")
        )
        self.title.setText(
            q["title"] + ("  ·  Select all that apply" if q["multi"] else "")
        )
        self.count.setText(f"{self.c.index + 1} of {self.c.size}")
        self.star.setText("Bookmarked" if q["star"] else "Bookmark")
        self.result.clear()
        self.result.hide()
        self.why.hide()
        self.ratings.hide()
        self.submit.setVisible(q["multi"])
        while self.options.count():
            w = self.options.takeAt(0).widget()
            w.hide()
            w.deleteLater()
        self.buttons = []
        for choice in q["choices"]:
            b = (QCheckBox if q["multi"] else QRadioButton)()
            b.setObjectName("choice")
            b.setAccessibleName(choice)
            h = QHBoxLayout(b)
            h.setContentsMargins(40, 6, 14, 6)
            label = text(h, choice)
            mark = text(h, "")
            h.setStretch(0, 1)
            mark.setWordWrap(False)
            mark.setAttribute(Qt.WA_TransparentForMouseEvents)
            mark.hide()
            b.mark_label = mark
            if not q["multi"]:
                b.clicked.connect(self.enter)
            label.setAttribute(Qt.WA_TransparentForMouseEvents)
            b.setMinimumHeight(46)
            b.hitButton = lambda pos, widget=b: widget.rect().contains(pos)
            self.buttons.append(b)
            self.options.addWidget(b)
        # Scope input tracking to this prompt. An application-wide Python
        # event filter also intercepts Qt WebEngine's internal objects.
        for control in [self, *self.findChildren(QWidget), *self.findChildren(QShortcut)]:
            control.installEventFilter(self)
        self.wrap_options()
        self.submit.setText("Check answer")
        self.submit.setEnabled(True)
        self.findChild(QScrollArea).verticalScrollBar().setValue(0)
        if self.c.index == 0:
            self.c.show_question()
        if self.isVisible():
            self.buttons[0].setFocus(Qt.OtherFocusReason)

    def resizeEvent(self, event):
        super().resizeEvent(event)
        self.wrap_options()

    def wrap_options(self):
        for b in getattr(self, "buttons", []):
            label = b.findChild(QLabel)
            b.setMinimumHeight(
                max(46, label.heightForWidth(max(100, self.width() - 170)) + 26)
            )

    def verdict(self, message, role):
        self.result.setText(message)
        self.result.setObjectName(role)
        self.result.style().unpolish(self.result)
        self.result.style().polish(self.result)
        self.result.show()

    def enter(self):
        if self.busy or not self.q:
            return
        if self.graded:
            if self.ratings.isHidden():
                self.busy = True
                self.c.advance()
            return
        selected = [i for i, b in enumerate(self.buttons) if b.isChecked()]
        if not selected:
            return self.verdict("Select an answer first.", "muted")
        self.measure()
        self.busy = True
        key = self.q["key"]
        for button in self.buttons:
            button.setEnabled(False)

        def feedback(r):
            if not self.q or self.q["key"] != key:
                return
            self.busy = False
            if not r:
                for button in self.buttons:
                    button.setEnabled(True)
                self.submit.show()
                return self.verdict("Couldn’t check this answer. Try again when connected.", "wrong")
            self.graded = True
            self.sampled = time.monotonic()
            for button, right in zip(self.buttons, r["right"]):
                if not right and not button.isChecked():
                    continue
                button.setProperty("mark", "right" if right else "wrong")
                button.mark_label.setText("✓" if right else "✕")
                button.mark_label.show()
                for widget in (button, *button.findChildren(QLabel)):
                    widget.style().unpolish(widget)
                    widget.style().polish(widget)
            self.c.index += 1
            self.progress.setValue(round(100 * self.c.index / self.c.size))
            self.verdict("✓  Correct" if r["correct"] else "✕  Incorrect",
                         "right" if r["correct"] else "wrong")
            self.why.setText(r["why"])
            self.why.setVisible(bool(r["why"]))
            intervals = r.get("intervals")
            self.submit.setVisible(not intervals)
            if intervals:
                for button in self.rating_buttons:
                    label = button.objectName()
                    minutes = intervals[label] // 60000
                    delay = f"{minutes} min" if minutes < 1440 else f"{minutes // 1440}d"
                    button.setText(f"{delay}\n{label}")
                self.ratings.setEnabled(True)
                self.ratings.show()
            else:
                self.submit.setText("Done" if self.c.index >= self.c.size else "Next question")
            self.c.web.poll()
            def reveal_feedback():
                if self.q and self.q["key"] == key:
                    area = self.findChild(QScrollArea)
                    last = self.why if r["why"] else self.result
                    if last.geometry().bottom() - self.result.y() < area.viewport().height():
                        area.verticalScrollBar().setValue(area.verticalScrollBar().maximum())
                    else:
                        area.ensureWidgetVisible(self.result)
            QTimer.singleShot(30, reveal_feedback)

        self.c.web.call("answer", self.c.uid, key, selected, self.active_ms, done=feedback)

    def rate(self, label):
        if self.busy or not self.q or not self.graded or self.ratings.isHidden():
            return
        self.measure()
        self.busy = True
        self.ratings.setEnabled(False)
        key = self.q["key"]

        def saved(ok):
            if not self.q or self.q["key"] != key:
                return
            if not ok:
                self.busy = False
                self.ratings.setEnabled(True)
                self.verdict("Rating not saved. Check your connection and try again.", "wrong")
                return
            self.c.web.poll()
            self.c.advance()

        self.c.web.call("rate", self.c.uid, key, label, self.active_ms, done=saved)


class Overlay(QWidget):
    def __init__(self, c):
        super().__init__()
        self.c = c
        self.setAttribute(Qt.WA_ShowWithoutActivating)
        box = QVBoxLayout(self)
        self.title = text(box, "", "accent")
        self.progress = bar(box)
        self.info = text(box)
        self.action = btn(box, "Answer now", c.start)

    def configure(self):
        p = self.c.p
        flags = Qt.Tool | Qt.FramelessWindowHint | Qt.WindowDoesNotAcceptFocus
        if p["top"]:
            flags |= Qt.WindowStaysOnTopHint
        if p["through"]:
            flags |= Qt.WindowTransparentForInput
        self.setWindowFlags(flags)
        self.action.setVisible(
            not p["through"] and p["style"] in ("Expanded", "Widget")
        )
        self.progress.setVisible(p["style"] not in ("Pill", "Countdown"))

    def mousePressEvent(self, e):
        if e.button() == Qt.LeftButton:
            self.windowHandle().startSystemMove()

    def mouseDoubleClickEvent(self, e):
        self.c.start()

    def mouseReleaseEvent(self, e):
        self.c.save_geometry(self, "overlay")


class Settings(QDialog):
    def __init__(self, c):
        super().__init__(c.dash)
        self.c = c
        self.setWindowTitle("Rad Review · Settings")
        self.resize(958, 718)
        self.setMinimumSize(810, 540)
        box = QVBoxLayout(self)
        box.setContentsMargins(18, 16, 18, 16)
        box.setSpacing(12)
        h = row(box)
        h.setSpacing(16)
        nav = QListWidget()
        nav.setFixedWidth(215)
        h.addWidget(nav)
        pages = QStackedWidget()
        h.addWidget(pages, 1)
        nav.currentRowChanged.connect(pages.setCurrentIndex)
        self.fields = {}
        self.widgets = {}
        self.tips = {}
        self.headers = {}
        self.forms = {}
        self.nav = nav
        self.rules = dict(c.p["rules"])
        for group, items in GROUPS.items():
            nav.addItem({"Enforcement": "Reminder behavior", "Accountability": "Tone and sound",
                         "Startup and morning": "Morning routine"}.get(group, group))
            page = QWidget()
            pages.addWidget(page)
            layout = QVBoxLayout(page)
            layout.setContentsMargins(4, 0, 0, 0)
            text(layout, nav.item(nav.count()-1).text(), "title")
            if group == "Question selection":
                self.selection_tabs = QTabWidget()
                layout.addWidget(self.selection_tabs)
                mix_page = QWidget()
                self.selection_tabs.addTab(mix_page, "Question mix")
                summary = self.label("Sign in to choose covered material.", "accent")
                self.materials = MaterialPicker(c, summary)
                self.selection_tabs.addTab(self.materials, "Covered material")
                layout = QVBoxLayout(mix_page)
                layout.setContentsMargins(0, 10, 0, 0)
                layout.addWidget(summary)
            form = QFormLayout(scroll(layout))
            form.setVerticalSpacing(10)
            form.setHorizontalSpacing(18)
            form.setFieldGrowthPolicy(QFormLayout.AllNonFixedFieldsGrow)
            if group == "Progress targets":
                goal = c.s.get("goal")
                heading = f"Website target   ·   {goal} questions per day" if goal else "Website target"
                form.addRow(self.label(heading, "section"))
                r = QHBoxLayout()
                form.addRow(r)
                btn(r, "Edit daily goal on the website", lambda: c.web.show("#edit"))
                form.addRow(self.label("The website target tracks daily progress. Keep the same schedule to continue past it. Accuracy and course targets are optional and never stop questions."))
            if group == "Question selection":
                form.addRow(self.label("Drag a white handle to shift the split between neighbors, or adjust any percentage. The others rebalance automatically."))
                self.mix = MixEditor(c.p)
                form.addRow(self.mix)
                for index, name in enumerate(MIX):
                    self.fields[name] = lambda i=index: self.mix.pie.values[i]
                form.addRow(self.label("These are starting chances. Priority topics, due mistakes and available questions can change the actual mix. Set a course to 0% to exclude it from regular sessions."))
            form.setRowWrapPolicy(QFormLayout.WrapLongRows)
            if group == "Progress targets":
                items = sorted(items, key=lambda item: item[0] != "after")
            for key, label, default, *options in items:
                if key in MIX:
                    continue
                val = c.p[key]
                label = LABELS.get(key, label)
                if key == "quiet":
                    self.breaks = QCheckBox("Add a quiet break during study hours")
                    self.breaks.setChecked(val != c.p["wake"] and not (
                        c.p["start"] == c.p["wake"] and c.p["end"] == val))
                    self.new_break = not self.breaks.isChecked()
                    form.addRow(self.breaks)
                if key in HEADINGS:
                    self.headers[key] = self.label(HEADINGS[key], "section")
                    form.addRow(self.headers[key])
                if key == "rules":
                    self.list = QListWidget()
                    form.addRow(self.list)
                    self.exe = QComboBox()
                    self.exe.setEditable(True)
                    self.exe.addItems(
                        sorted(
                            {
                                p.info["name"].lower()
                                for p in psutil.process_iter(["name"])
                                if p.info["name"]
                            }
                        )
                    )
                    self.rule = QComboBox()
                    self.rule.addItems(RULES.split("|"))
                    form.addRow("Running app or .exe", self.exe)
                    form.addRow("Rule", self.rule)
                    r = QHBoxLayout()
                    form.addRow(r)
                    btn(r, "Add or update", self.add)
                    btn(r, "Remove", self.remove)
                    self.refresh()
                    continue
                if key in ("topic", "exam"):
                    w = Focus(val, "No priority" if key == "topic" else "Use regular priority")
                    read = w.read
                elif key == "targets":
                    form.addRow(self.label("Course targets", "section"))
                    w = Targets(val)
                    read = w.read
                elif isinstance(default, bool):
                    w = QCheckBox(label)
                    w.setChecked(val)
                    read = w.isChecked
                elif isinstance(default, int):
                    w = Stepper(label, val, options[0], UNITS.get(key, ""), ZERO.get(key, ""))
                    w.setMaximumWidth(238)
                    read = w.read
                elif options:
                    w = QComboBox()
                    values = options[0].split("|")
                    for display, stored in zip(CHOICES.get(key, values), values):
                        w.addItem(display, stored)
                    w.setCurrentIndex(max(0, w.findData(val)))
                    read = w.currentData
                elif key.endswith("Key"):
                    w = QKeySequenceEdit(QKeySequence(val))
                    w.setMaximumSequenceLength(1)
                    read = lambda w=w: w.keySequence().toString()
                elif ":" in default:
                    w = Stepper(label, val)
                    w.setMaximumWidth(238)
                    read = w.read
                else:
                    w = QLineEdit(val)
                    read = w.text
                w.setAccessibleName(label)
                if isinstance(w, (QCheckBox, Targets)):
                    form.addRow(w)
                else:
                    form.addRow(label, w)
                self.fields[key] = read
                self.widgets[key] = w
                if key == "wake":
                    self.window_summary = self.label("", "accent")
                    form.addRow(self.window_summary)
                self.forms[key] = form
                if key in HINTS or key in ("schedule", "mode", "retry", "after", "start"):
                    tip = self.label(HINTS.get(key, ""))
                    form.addRow(tip)
                    self.tips[key] = tip
            if group == "Account and sync":
                form.addRow(QLabel(c.s.get("message") or c.dash.status.text()))
                r = QVBoxLayout()
                form.addRow(r)
                btn(r, "Profile and sign-in", lambda: c.web.show("#profile"))
                btn(r, "Google sign-in", c.web.google).setEnabled(not c.uid)
                btn(r, "Sign out", lambda: c.web.call("logout"))
            notes = {
                "General": "Launch uses your Windows sign-in settings. Exit stops reminders until your next launch.",
                "Application rules": "Foreground process names, idle time and screen bounds stay on this device. Timed defer permits a reminder after the maximum. Fullscreen deferral wins.",
                "Shortcuts": "Only active inside Rad Review. Use 1–9 or A–I to select, Enter to submit, Esc to dismiss.",
                "Performance and advanced": "Checks read local state. Firestore uses Rad Review’s existing account listener. Logs contain no answers or tokens.",
                "Appearance": "Double-click the overlay to study. Drag to move it. Select Remember for the saved location. Click-through disables mouse actions.",
            }
            if group in notes:
                text(layout, notes[group], "muted")
        for widget in self.widgets.values():
            if isinstance(widget, Stepper):
                widget.changed.connect(self.update_options)
            elif isinstance(widget, QComboBox):
                widget.currentIndexChanged.connect(self.update_options)
            elif isinstance(widget, QCheckBox):
                widget.toggled.connect(self.update_options)
        for control in self.findChildren(QAbstractSpinBox) + self.findChildren(QComboBox):
            control.installEventFilter(self)
        self.breaks.toggled.connect(self.toggle_break)
        self.update_options()
        nav.setCurrentRow(0)
        r = row(box)
        r.addStretch()
        btn(r, "Cancel", self.reject)
        btn(r, "Save settings", self.save, True).setDefault(True)

    @staticmethod
    def label(value, role="muted"):
        label = QLabel(value)
        label.setObjectName(role)
        label.setWordWrap(True)
        return label

    def eventFilter(self, watched, event):
        if event.type() == QEvent.Wheel and isinstance(watched, (QAbstractSpinBox, QComboBox)):
            # Scroll the page without silently editing the field under the pointer.
            event.ignore()
            return True
        return super().eventFilter(watched, event)

    def toggle_break(self, checked):
        if checked and self.new_break:
            self.new_break = False
            self.widgets["quiet"].edit.setTime(QTime(12, 0))
            self.widgets["wake"].edit.setTime(QTime(13, 0))
        self.update_options()

    def update_options(self):
        def value(key):
            return self.fields[key]()

        def show(keys, visible):
            for key in keys.split():
                form = self.forms[key]
                form.setRowVisible(self.widgets[key], visible)
                for extra in (self.headers.get(key), self.tips.get(key)):
                    if extra is not None:
                        form.setRowVisible(extra, visible)

        def rename(key, title):
            self.forms[key].labelForField(self.widgets[key]).setText(title)

        mode = value("mode")
        notifications = value("notify") and value("voice") != "Disabled"
        self.tips["mode"].setText(
            "Notifications are off. Enable them under Tone and sound to receive reminders."
            if mode == "Passive" and not notifications else MODES_HELP[mode]
        )
        show("level step strikes popup", mode == "Daily enforcement")
        show("confirm", mode in ("Strict", "Daily enforcement"))
        show("credit repeat early boost continueNow", value("morning") > 0)
        show("quiet wake", self.breaks.isChecked())
        windows = study_windows(value("start"), value("end"), value("quiet"),
                                value("wake") if self.breaks.isChecked() else value("quiet"))
        self.window_summary.setText("Reminders allowed   " + "   ·   ".join(
            f"{a} – {b}" for a, b in windows) if windows else "No reminders fit these hours. Shorten the quiet break.")
        schedule = value("schedule")
        random = schedule == "Random"
        show("maximum", random)
        rename("minimum", "Shortest interval" if random else "Time between reminders")
        low = value("minimum")
        if random:
            self.widgets["maximum"].edit.setMinimum(low)
        high = value("maximum")
        self.tips["schedule"].setText({
            "Fixed": f"Use a {low}-minute timer. If you’re away when it ends, reminders wait until you return.",
            "Random": f"Pick a new interval from {low} to {high} minutes each time the timer restarts.",
            "Active usage": f"Count {low} minutes of active computer use. Away time and quiet hours don’t count.",
        }[schedule])
        rename("batch", "Choose between 1 and" if value("randomCount") else "Questions per session")
        self.tips["start"].setText("Times use the 24-hour clock. Select hours or minutes, then use − or +.")
        self.tips["after"].setText({
            "Continue": "Regular sets continue during study hours, even after you reach your target.",
            "Stop": "No more scheduled reminders today.",
            "Passive": "Keep the same timing, with notifications only.",
            "Reduced": "Send notifications at three times the usual interval.",
            "Due reviews": "Use due questions for extra sessions. Notifications only mode still won’t open questions.",
        }[value("after")])
        retry = value("retry")
        self.tips["retry"].setText(f"When missed questions are due, about {retry/(retry+20):.0%} of picks are reserved for them. They can also appear in the regular mix.")
        show("consecutive cool", value("snoozes") > 0)
        show("volume", notifications)
        show("soundGap", notifications and value("volume") > 0)


    def refresh(self):
        self.list.clear()
        self.list.addItems([f"{k}   ·   {v}" for k, v in self.rules.items()])

    def add(self):
        name = self.exe.currentText().strip().lower()
        if name:
            self.rules[name] = self.rule.currentText()
            self.refresh()

    def remove(self):
        n = self.list.currentRow()
        if n >= 0:
            del self.rules[list(self.rules)[n]]
            self.refresh()

    def save(self):
        p = {k: f() for k, f in self.fields.items()}
        if not self.breaks.isChecked():
            if (p["quiet"], p["wake"]) != (p["end"], p["start"]):
                p["wake"] = p["quiet"]
        keys = [v for k, v in p.items() if k.endswith("Key")]
        if len(set(keys)) != 3 or any(
            not k
            or k in ["Return", "Enter", "Esc"]
            or (len(k) == 1 and k in "123456789ABCDEFGHI")
            for k in keys
        ):
            return QMessageBox.warning(
                self, "Shortcuts", "Choose three distinct, unreserved shortcuts."
            )
        if not any(p[k] for k in ["position", "care", "pre", "other"]):
            return QMessageBox.warning(
                self, "Courses", "Enable at least one course weight."
            )
        if self.materials.ready:
            selection = self.materials.selection()
            if self.c.uid != self.materials.uid:
                return QMessageBox.warning(self, "Account changed", "Reopen Settings for the current account.")
            if selection is not None:
                if not any(p[self.materials.leaves[key][2]] for key in selection):
                    self.nav.setCurrentRow(list(GROUPS).index("Question selection"))
                    self.selection_tabs.setCurrentIndex(1)
                    return QMessageBox.warning(self, "Choose material",
                                               "Check at least one topic with a nonzero course percentage.")
            p["coverage"] = selection
        p["rules"] = self.rules
        if self.c.configure(p):
            self.accept()

