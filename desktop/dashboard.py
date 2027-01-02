"""Native dashboard components using the website's course catalog and Lucide sprite."""
import json
import re
from functools import lru_cache
from pathlib import Path

from PySide6.QtCore import Qt, QSize
from PySide6.QtGui import QIcon, QPainter, QPixmap
from PySide6.QtSvg import QSvgRenderer
from PySide6.QtWidgets import (QFrame, QGridLayout, QHBoxLayout, QLabel,
                               QProgressBar, QScrollArea, QVBoxLayout, QWidget)
from controls import COURSES

ROOT = Path(__file__).resolve().parents[1]
SYMBOLS = dict(re.findall(r'<symbol id="([^"]+)"[^>]*>(.*?)</symbol>',
                          (ROOT / "assets/icons.svg").read_text(encoding="utf8"), re.S))
SYMBOLS.update({
    "external": '<path d="M14 4h6v6m0-6L10 14m0-9H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
    "play": '<path d="M6 4v16l13-8z" fill="currentColor"/>',
    "pause": '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
    "finish": '<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
    "synced": '<path d="M7 19a7 7 0 1 1 7-10h2a5 5 0 1 1 0 10H7M9 13l2 2 4-4"/>',
})
COURSE_STYLE = {number: (icon, color) for _, icon, color, codes in
                json.loads((ROOT / "data/classes.json").read_text(encoding="utf8"))
                for number in codes}


@lru_cache(maxsize=160)
def glyph(name, color, size=18):
    source = SYMBOLS.get(name, SYMBOLS["book-open"]).replace("currentColor", color)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="{color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">{source}</svg>'
    image = QPixmap(size*2, size*2)
    image.fill(Qt.transparent)
    painter = QPainter(image)
    QSvgRenderer(svg.encode()).render(painter)
    painter.end()
    image.setDevicePixelRatio(2)
    return image


def button_icon(button, name, color):
    button.setIcon(QIcon(glyph(name, color)))
    button.setIconSize(QSize(18, 18))


def label(value="", role="muted"):
    widget = QLabel(value)
    widget.setTextFormat(Qt.PlainText)
    widget.setObjectName(role)
    return widget


def build(d, layout):
    d.metrics = []
    row = QHBoxLayout()
    row.setSpacing(9)
    layout.addLayout(row)
    for title in ("Accuracy today", "Day streak", "Due for review"):
        card = QFrame()
        card.setObjectName("metric")
        row.addWidget(card, 1)
        box = QVBoxLayout(card)
        box.setContentsMargins(5, 10, 5, 10)
        box.setSpacing(2)
        line = QHBoxLayout()
        box.addLayout(line)
        line.setSpacing(7)
        line.addStretch()
        icon, number = label(), label("", "metricNumber")
        line.addWidget(icon)
        line.addWidget(number)
        line.addStretch()
        box.addWidget(label(title), 0, Qt.AlignCenter)
        d.metrics.append((icon, number))

    card = QFrame()
    card.setObjectName("activity")
    layout.addWidget(card, 1)
    box = QVBoxLayout(card)
    box.setContentsMargins(14, 11, 14, 10)
    box.setSpacing(6)
    header = QHBoxLayout()
    box.addLayout(header)
    header.addWidget(label("Course activity", "courseTitle"))
    header.addStretch()
    d.review = label()
    header.addWidget(d.review)
    area = QScrollArea()
    area.setWidgetResizable(True)
    area.setHorizontalScrollBarPolicy(Qt.ScrollBarAlwaysOff)
    body = QWidget()
    body.setObjectName("courseBody")
    area.setWidget(body)
    box.addWidget(area, 1)
    d.grid = QGridLayout(body)
    d.grid.setContentsMargins(0, 0, 0, 0)
    d.grid.setHorizontalSpacing(9)
    d.grid.setVerticalSpacing(5)
    d.grid.setColumnStretch(2, 1)
    d.course_keys = None
    d.yesterday = label()
    box.addWidget(d.yesterday)


def sync(d, message, online, light):
    synced = online and message == "Saved to your account"
    color = "#1259ac" if light else "#a8cfff"
    d.cloud.setPixmap(glyph("synced" if synced else "cloud", color, 21))
    pending = "pending" in message or "Saving" in message
    d.status.setText("Synced" if synced else "Saving…" if pending else
                     "Connecting…" if "Connecting" in message else "Check sync" if online else "Offline")
    d.status.setToolTip(message)
    d.status.setAccessibleName(message)
    if getattr(d, "icon_theme", None) != light:
        d.icon_theme = light
        for button, name in ((d.website, "external"), (d.settings_button, "settings"),
                             (d.finish, "finish"), (d.later, "clock")):
            button_icon(button, name, color)
        button_icon(d.now, "play", "#fff" if light else "#0d121a")


def refresh(d, s, p, accuracy):
    light = p["theme"] == "Light"
    for (icon, number), (symbol, color, value) in zip(d.metrics, (
        ("target", "#1259ac" if light else "#80bcff", accuracy),
        ("flame", "#b4550d" if light else "#f69448", s["streak"]),
        ("circle-check", "#7147b3" if light else "#ad8ef9", s["due"]),
    )):
        icon.setPixmap(glyph(symbol, color, 21))
        number.setText(str(value))
    d.metrics[0][1].setToolTip(f'{s["right"]} correct · {p["accuracy"]}% target')
    totals, daily = s["totals"], s["daily"]
    keys = sorted(totals, key=lambda k: (-daily.get(k, 0), k))
    targets = dict(v.strip().split("=") for v in p["targets"].split(",") if v.count("=")==1)
    signature = (keys, light)
    if d.course_keys != signature:
        d.course_keys = signature
        grid = d.grid
        while grid.count():
            old = grid.takeAt(0).widget()
            old.hide()
            old.deleteLater()
        for i in range(grid.rowCount()):
            grid.setRowStretch(i, 0)
            grid.setRowMinimumHeight(i, 0)
        grid.addWidget(label("Course"), 0, 0, 1, 2, Qt.AlignLeft)
        grid.addWidget(label("Today"), 0, 2, 1, 2, Qt.AlignLeft)
        grid.addWidget(label("Confident"), 0, 4, Qt.AlignRight)
        d.courses = {}
        for i, key in enumerate(keys, 1):
            code = key.split("-")[-1]
            symbol, color = COURSE_STYLE.get(code, ("book-open", "#80bcff"))
            badge = label()
            badge.setPixmap(glyph(symbol, color if not light else "#1259ac", 19))
            grid.addWidget(badge, i, 0, Qt.AlignVCenter)
            name = label("RAD " + code, "courseCode")
            name.setToolTip(COURSES.get(code, key))
            grid.addWidget(name, i, 1)
            meter = QProgressBar()
            meter.setTextVisible(False)
            meter.setStyleSheet(f"QProgressBar::chunk{{background:{color};border-radius:4px;}}")
            grid.addWidget(meter, i, 2, Qt.AlignVCenter)
            count, confidence = label("", "courseCode"), label()
            grid.addWidget(count, i, 3, Qt.AlignRight)
            grid.addWidget(confidence, i, 4, Qt.AlignRight)
            grid.setRowMinimumHeight(i, 28)
            grid.setRowStretch(i, 1)
            d.courses[key] = meter, count, confidence
    peak = max([1] + [daily.get(k, 0) for k in keys])
    for key, (meter, count, confidence) in d.courses.items():
        n = daily.get(key, 0)
        target = targets.get(key.split("-")[-1])
        meter.setRange(0, peak)
        meter.setValue(n)
        meter.setToolTip(f"{n} answered today · bars relative to the busiest course")
        count.setText(f"{n} / {target}" if target else str(n))
        t = totals[key]
        confidence.setText(f'{t["good"]:,} / {t["total"]:,}')
    d.review.setText(f'{s["wrong"]} to revisit')
    weak = min((k for k in keys if totals[k]["seen"]),
               key=lambda k: totals[k]["good"]/max(1,totals[k]["total"]), default="")
    yesterday = f'Yesterday   {s["correct"]} / {s["previous"]} correct' if s["previous"] else ""
    suggestion = "Review " + weak.upper().replace("-", " ") if weak else ""
    d.yesterday.setText("     ·     ".join(filter(None, [yesterday, suggestion])))
    d.yesterday.setVisible(bool(d.yesterday.text()))
