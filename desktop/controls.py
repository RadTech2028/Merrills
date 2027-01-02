"""Study preferences with explicit units and a normalized course mix."""
import json
import math
from functools import lru_cache
from pathlib import Path

from PySide6.QtCore import Qt, QTime, QPointF, QRectF, Signal
from PySide6.QtGui import QColor, QPainter, QPen
from PySide6.QtWidgets import (
    QAbstractSpinBox, QComboBox, QCompleter, QHBoxLayout, QLabel, QPushButton,
    QSizePolicy, QSpinBox, QTimeEdit, QVBoxLayout, QWidget,
)

MIX = ("position", "pre", "care", "other")
NAMES = ("Positioning", "Exposure", "Patient care", "Other courses")
COLORS = ("#559ff5", "#a68bf5", "#34bdab", "#eea34b")


def percentages(values, total=100):
    """Largest remainder rounding keeps percentages exact after edits."""
    if not any(values):
        values = [1] * len(values)
    parts = [v * total / sum(values) for v in values]
    result = [int(x) for x in parts]
    order = sorted(range(len(parts)), key=lambda i: result[i] - parts[i])
    for i in order[:total - sum(result)]:
        result[i] += 1
    return result


class Stepper(QWidget):
    def __init__(self, label, value, limits=None, suffix="", zero=""):
        super().__init__()
        row = QHBoxLayout(self)
        row.setContentsMargins(0, 0, 0, 0)
        row.setSpacing(5)
        if limits:
            edit = QSpinBox()
            edit.setRange(*limits)
            edit.setSuffix(suffix)
            edit.setSpecialValueText(zero)
            edit.setValue(value)
            self.read = edit.value
            self.changed = edit.valueChanged
        else:
            edit = QTimeEdit(QTime.fromString(value, "HH:mm"))
            edit.setDisplayFormat("HH:mm")
            edit.setWrapping(True)
            self.read = lambda: edit.time().toString("HH:mm")
            self.changed = edit.timeChanged
        self.edit = edit
        edit.setButtonSymbols(QAbstractSpinBox.NoButtons)
        edit.setAlignment(Qt.AlignCenter)
        edit.setAccessibleName(label)
        edit.setKeyboardTracking(False)
        edit.setMinimumWidth(82)
        edit.setSizePolicy(QSizePolicy.Expanding, QSizePolicy.Fixed)
        for symbol, name, action in (("−", "Decrease", edit.stepDown), ("+", "Increase", edit.stepUp)):
            button = QPushButton(symbol)
            button.setObjectName("step")
            button.setFixedSize(38, 38)
            button.setAutoDefault(False)
            button.setAutoRepeat(True)
            button.setFocusPolicy(Qt.TabFocus)
            button.setAccessibleName(f"{name} {label}")
            button.clicked.connect(action)
            row.addWidget(button)
        row.insertWidget(1, edit)


class Pie(QWidget):
    changed = Signal()

    def __init__(self, values):
        super().__init__()
        self.values = percentages(values)
        self.setFixedSize(196, 196)
        self.drag = None
        self.setCursor(Qt.OpenHandCursor)
        self.setAccessibleName("Course mix. Drag a divider or use the percentage controls.")

    def paintEvent(self, event):
        painter = QPainter(self)
        painter.setRenderHint(QPainter.Antialiasing)
        rect = QRectF(21, 21, 154, 154)
        start = 0
        for value, color in zip(self.values, COLORS):
            painter.setPen(QPen(QColor(color), 32, Qt.SolidLine, Qt.FlatCap))
            painter.drawArc(rect, round((90 - start * 3.6) * 16), -round(value * 57.6))
            start += value
        # Keep the numbers upright. Small adjoining slices use the inner ring.
        font = painter.font()
        font.setPixelSize(12)
        font.setBold(True)
        painter.setFont(font)
        start = 0
        small = []
        for value, color in zip(self.values, COLORS):
            angle = (start + value / 2) * math.tau / 100
            start += value
            if not value:
                continue
            if value < 10:
                small.append((value, color, angle))
                continue
            x, y = 98 + 77 * math.sin(angle), 98 - 77 * math.cos(angle)
            painter.setPen(QColor("#071426"))
            painter.drawText(QRectF(x-19, y-10, 38, 20), Qt.AlignCenter, f"{value}%")
        painter.setPen(QPen(QColor("#243249"), 2))
        painter.setBrush(QColor("#ffffff"))
        for point in self.handles():
            painter.drawEllipse(point, 7, 7)
        painter.setPen(self.palette().windowText().color())
        font = painter.font()
        if small:
            for i, (value, color, angle) in enumerate(small):
                y = 98 + (i - (len(small)-1)/2)*21
                painter.setPen(Qt.NoPen)
                painter.setBrush(QColor(color))
                painter.drawRoundedRect(QRectF(78, y-9, 40, 18), 6, 6)
                painter.setPen(QColor("#071426"))
                painter.drawText(QRectF(78, y-9, 40, 18), Qt.AlignCenter, f"{value}%")
            return
        font.setPointSize(15)
        font.setBold(True)
        painter.setFont(font)
        painter.drawText(self.rect(), Qt.AlignCenter, "100%")

    def handles(self):
        for i in range(3):
            angle = sum(self.values[:i+1]) * math.tau / 100
            yield QPointF(98 + 77 * math.sin(angle), 98 - 77 * math.cos(angle))

    def mousePressEvent(self, event):
        if event.button() != Qt.LeftButton:
            return
        distance, i = min(((point - event.position()).manhattanLength(), i)
                          for i, point in enumerate(self.handles()))
        if distance <= 23:
            self.drag = i
        else:
            # Drag anywhere on a slice to grow or shrink it.
            self.drag = next((i for i in range(3)
                              if self.angle(event) < sum(self.values[:i+1])), 2)
        self.setCursor(Qt.ClosedHandCursor)
        self.previous = self.angle(event)
        self.offset = 0
        self.pair = self.values[self.drag:self.drag+2]

    @staticmethod
    def angle(event):
        pt = event.position()
        return math.atan2(pt.x()-98, 98-pt.y()) * 100 / math.tau % 100

    def mouseMoveEvent(self, event):
        if self.drag is None:
            return
        angle = self.angle(event)
        self.offset += (angle - self.previous + 50) % 100 - 50
        self.previous = angle
        delta = round(self.offset)
        total = sum(self.pair)
        value = min(total, max(0, self.pair[0] + delta))
        self.values[self.drag:self.drag+2] = [value, total - value]
        self.changed.emit()

    def mouseReleaseEvent(self, event):
        self.drag = None
        self.setCursor(Qt.OpenHandCursor)


class MixEditor(QWidget):
    def __init__(self, prefs):
        super().__init__()
        row = QHBoxLayout(self)
        row.setContentsMargins(0, 0, 0, 0)
        self.pie = Pie([prefs[k] for k in MIX])
        row.addWidget(self.pie)
        column = QVBoxLayout()
        row.addLayout(column, 1)
        self.inputs = []
        for i, name in enumerate(NAMES):
            line = QHBoxLayout()
            column.addLayout(line)
            dot = QLabel("●")
            dot.setStyleSheet(f"color:{COLORS[i]};font-size:15pt")
            line.addWidget(dot)
            line.addWidget(QLabel(name), 1)
            control = Stepper(name, self.pie.values[i], (0, 100), "%")
            control.edit.setMinimumWidth(64)
            control.setFixedWidth(154)
            line.addWidget(control)
            self.inputs.append(control)
            control.changed.connect(lambda value, index=i: self.adjust(index, value))
        self.pie.changed.connect(self.sync)

    def adjust(self, index, value):
        others = [v for i, v in enumerate(self.pie.values) if i != index]
        values = percentages(others, 100 - value)
        values.insert(index, value)
        self.pie.values = values
        self.sync()

    def sync(self):
        for control, value in zip(self.inputs, self.pie.values):
            control.edit.blockSignals(True)
            control.edit.setValue(value)
            control.edit.blockSignals(False)
        self.pie.update()


@lru_cache(maxsize=1)
def catalog():
    root = Path(__file__).resolve().parent.parent / "data"
    courses, chapters, topics = set(), set(), set()
    for filename in json.loads((root / "banks.json").read_text(encoding="utf8")):
        for q in json.loads((root / filename).read_text(encoding="utf8")):
            courses.add(q.get("courseId") or Path(filename).stem)
            if q.get("reviewStatus") == "pending-source-verification":
                continue
            if q.get("chapterTitle"):
                chapters.add(q["chapterTitle"])
            topic = q.get("topic") or q.get("chapterTitle") or q.get("unit")
            if topic:
                topics.add(topic)
    return tuple(sorted(s, key=str.casefold) for s in (courses, chapters, topics))


class Focus(QWidget):
    def __init__(self, value, fallback):
        super().__init__()
        row = QHBoxLayout(self)
        row.setContentsMargins(0, 0, 0, 0)
        self.kind, self.choice = QComboBox(), QComboBox()
        self.kind.setFixedWidth(164)
        self.kind.addItems([fallback, "Course", "Chapter", "Topic", "Keyword"])
        self.choice.setSizeAdjustPolicy(QComboBox.AdjustToMinimumContentsLengthWithIcon)
        self.choice.setMinimumContentsLength(8)
        self.choice.setMaxVisibleItems(12)
        self.choice.setAccessibleName("Focus selection")
        self.kind.setAccessibleName("Focus type")
        row.addWidget(self.kind)
        row.addWidget(self.choice, 1)
        self.kind.currentIndexChanged.connect(self.populate)
        if value:
            self.kind.setCurrentIndex(next((i for i, group in enumerate(catalog(), 1)
                                            if value in group), 4))
            if self.kind.currentIndex() == 4:
                self.choice.setEditText(value)
            else:
                self.choice.setCurrentIndex(self.choice.findData(value))
        else:
            self.populate(0)

    def populate(self, index):
        self.choice.clear()
        self.choice.setVisible(bool(index))
        self.choice.setEditable(index in (2, 3, 4))
        self.choice.setInsertPolicy(QComboBox.NoInsert)
        if 1 <= index <= 3:
            for item in catalog()[index-1]:
                label = item
                if index == 1:
                    label = item.upper().replace("-", " ") + "   " + COURSES.get(item[-3:], "")
                self.choice.addItem(label, item)
                self.choice.setItemData(self.choice.count()-1, label, Qt.ToolTipRole)
            if index in (2, 3):
                search = self.choice.completer()
                search.setCompletionMode(QCompleter.PopupCompletion)
                search.setFilterMode(Qt.MatchContains)
                search.setCaseSensitivity(Qt.CaseInsensitive)
                self.choice.lineEdit().setPlaceholderText("Search by name")
        elif index == 4:
            self.choice.lineEdit().setPlaceholderText("Type a phrase")

    def read(self):
        if self.choice.isEditable():
            return self.choice.currentText().strip()
        return self.choice.currentData() or ""



LABELS = {
    "brief": "Show my daily briefing", "grace": "Wait after launching",
    "credit": "Count warm-up answers toward my goal", "morning": "Warm-up questions",
    "repeat": "Run the warm-up", "early": "Warm-up difficulty", "boost": "Positioning share",
    "continueNow": "Start a regular session after warm-up",
    "schedule": "Remind me", "minimum": "Time between reminders", "maximum": "Longest interval",
    "batch": "Questions per session", "randomCount": "Vary session length", "start": "Start at",
    "end": "Stop at", "quiet": "Pause from", "wake": "Resume at", "idle": "Consider me away after",
    "limit": "Reminders per day", "accuracy": "Aim for this accuracy",
    "after": "After the target", "examTarget": "Today’s exam goal",
    "mode": "Reminder style", "level": "Highest level", "step": "Raise level after",
    "strikes": "Dismissals to raise level", "floor": "At least this far apart",
    "confirm": "Ask before pausing", "popup": "Open dashboard above level 1",
    "topic": "Prioritize", "exam": "Exam focus", "recall": "Prefer shorter questions",
    "gap": "Skip the last", "cooldown": "Wait before repeating", "retry": "Missed question priority",
    "weak": "Weak topic boost", "snooze": "Remind me no sooner than",
    "snoozes": "Snoozes per day", "consecutive": "Snoozes in a row", "cool": "Wait between snoozes",
    "voice": "Message tone", "notify": "Show Windows notifications", "volume": "Reminder sound",
    "soundGap": "Wait between sounds", "monitor": "Question display", "display": "Overlay display",
    "opacity": "Overlay opacity", "width": "Overlay width", "poll": "Check for updates every",
}
UNITS = {k: " min" for k in "grace minimum maximum idle step floor cooldown defer snooze cool soundGap".split()}
UNITS.update({k: "%" for k in "accuracy boost volume opacity".split()})
UNITS.update(width=" px", poll=" sec", gap=" questions", weak=" / 10", retry=" / 30", level=" / 4")
ZERO = dict(limit="No cap", morning="Off", examTarget="Use profile", snoozes="Off", consecutive="Off",
            volume="Muted", monitor="Primary", display="Primary", grace="No wait", cool="No wait", weak="Off")
CHOICES = {
    "schedule": ["At fixed intervals", "At random intervals", "After active computer use"],
    "mode": ["Notifications only", "Open questions", "Strict", "Increase reminders until goal", "Exam preparation"],
    "after": ["Keep the same schedule", "Stop reminders", "Notifications only", "Notify less often", "Review due questions"],
    "repeat": ["Once a day", "Every launch"],
    "voice": ["Professional", "Encouraging", "Strict", "Aggressive", "Off"],
}
HEADINGS = {
    "brief": "When Rad Review opens", "morning": "Morning warm-up",
    "schedule": "Timing", "batch": "Session size", "start": "Study hours", "quiet": "Quiet hours",
    "idle": "Limits", "accuracy": "Personal targets", "examTarget": "Exam preparation",
    "mode": "How reminders appear", "level": "Escalation", "floor": "Boundaries",
    "topic": "Focus", "recall": "Question format", "gap": "Avoid repeats",
    "retry": "What to review first", "snooze": "Pause reminders", "snoozes": "Limits",
    "voice": "Notifications", "volume": "Sound",
}
HINTS = {
    "grace": "The wait applies to scheduled questions, not the daily briefing.",
    "morning": "Off skips the warm-up. Press + to choose how many questions to start with. Notifications only mode sends a reminder instead of opening questions.",
    "boost": "Starting chance for positioning during warm-up. Other enabled subjects share the rest. Reviews and priority topics can change the final mix.",
    "end": "Use local time. Matching start and stop times allow reminders all day.",
    "wake": "Use this for an extra break inside study hours, such as lunch.",
    "limit": "No cap keeps sessions going during study hours. An optional daily cap resets at midnight.",
    "examTarget": "Only in Exam preparation mode. This replaces your profile goal until midnight.",
    "popup": "Start at level 1. Time without progress and repeated dismissals increase the level. Answering a question resets it.",
    "floor": "This minimum gap still applies when reminders speed up. Esc always dismisses a question.",
    "exam": "Type to search chapters and topics. A focus favors matches but still allows other questions. Exam focus takes over in Exam preparation mode.",
    "difficulty": "Quick limits prompts to 95 characters. Challenge favors longer or multiple-select questions.",
    "cooldown": "A question must clear both limits before it can come back.",
    "weak": "Higher values favor topics you miss more often. Off treats all topics equally.",
    "snooze": "Snoozing pauses reminders and restarts the study timer. The next question may arrive later.",
    "consecutive": "Answer a question to reset consecutive snoozes. Off blocks all snoozing. Daily limits reset at midnight.",
    "cool": "This is the minimum time before you can press Snooze again.",
    "notify": "Turning off notifications or message tone also mutes the sound. Scheduled questions can still open.",
}
MODES_HELP = {
    "Passive": "Send a Windows notification without opening a question.",
    "Normal": "Open a question when a reminder is due. Press Esc to dismiss it.",
    "Strict": "Keep questions on top, including sessions you start yourself. You can require confirmation before pausing.",
    "Daily enforcement": "Increase reminder frequency as time passes or you dismiss questions. Stop escalating once you reach your goal.",
    "Exam preparation": "Shorten the usual interval by 40%. Use your exam focus and today’s exam goal when set.",
}
COURSES = {"101": "Exposure", "103": "Introduction", "105": "Positioning I",
           "106": "Positioning II", "107": "Patient care"}


class Targets(QWidget):
    def __init__(self, value):
        super().__init__()
        goals = {}
        for part in value.split(","):
            course, _, count = part.strip().partition("=")
            if course.isdigit() and count.isdigit():
                goals[course] = int(count)
        self.controls = {}
        layout = QVBoxLayout(self)
        layout.setContentsMargins(0, 0, 0, 0)
        for course in sorted({c[-3:] for c in catalog()[0]} | set(goals)):
            row = QHBoxLayout()
            layout.addLayout(row)
            label = f"RAD {course}   {COURSES.get(course, '')}"
            row.addWidget(QLabel(label), 1)
            control = Stepper(label, goals.get(course, 0), (0, max(500, goals.get(course, 0))), "", "Off")
            control.setFixedWidth(182)
            row.addWidget(control)
            self.controls[course] = control

    def read(self):
        return ",".join(f"{k}={w.read()}" for k, w in self.controls.items() if w.read())

