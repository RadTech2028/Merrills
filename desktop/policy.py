"""Local policy only. All durations in settings are minutes unless labeled."""

import math
import random
from datetime import datetime, timedelta

MODES = "Passive|Normal|Strict|Daily enforcement|Exam preparation"
RULES = "Normal|Never|Defer|Timed defer|Faster|Slower|Hide overlay|Subtle"
# key, label, default, choices or integer bounds
GROUPS = {
    "General": [
        ("startup", "Launch at Windows sign-in", False),
        ("alwaysTop", "Always on top for dashboard and questions", False),
        ("tray", "Close dashboard to tray", True),
        ("view", "Open on launch", "Dashboard", "Dashboard|Tray|Website"),
    ],
    "Account and sync": [],
    "Startup and morning": [
        ("brief", "Daily briefing", True),
        ("grace", "Startup grace", 10, (0, 180)),
        ("morning", "Warm-up questions", 0, (0, 50)),
        ("repeat", "Checkpoint", "Daily", "Daily|Every launch"),
        ("early", "Morning difficulty", "Quick", "Any|Quick|Challenge"),
        ("boost", "Morning positioning share", 80, (0, 100)),
        ("credit", "Record morning answers toward goal", True),
        ("continueNow", "Continue after checkpoint", False),
    ],
    "Study schedule": [
        ("schedule", "Interval type", "Fixed", "Fixed|Random|Active usage"),
        ("minimum", "Interval / minimum", 30, (2, 360)),
        ("maximum", "Random maximum", 60, (2, 720)),
        ("batch", "Questions per session", 3, (1, 100)),
        ("randomCount", "Randomize count up to limit", False),
        ("start", "Active from", "08:00"),
        ("end", "Active until", "22:00"),
        ("quiet", "Quiet from", "22:00"),
        ("wake", "Quiet until", "08:00"),
        ("idle", "Idle threshold", 5, (1, 90)),
        ("limit", "Daily reminder limit", 0, (0, 100)),
    ],
    "Progress targets": [
        ("accuracy", "Accuracy target (%)", 80, (1, 100)),
        ("targets", "Course goals (105=5,101=3)", ""),
        ("after", "After goal", "Continue", "Continue|Stop|Passive|Reduced|Due reviews"),
        ("examTarget", "Exam target today (0 uses profile)", 0, (0, 500)),
    ],
    "Enforcement": [
        ("mode", "Reminder mode", "Normal", MODES),
        ("level", "Maximum escalation", 4, (1, 4)),
        ("step", "Minutes per level", 90, (10, 300)),
        ("strikes", "Dismissals per level", 2, (1, 10)),
        ("floor", "Minimum reminder gap", 5, (2, 120)),
        ("confirm", "Confirm ordinary strict pauses", True),
        ("popup", "Dashboard at higher levels", False),
    ],
    "Question selection": [
        ("position", "Positioning weight", 60, (0, 100)),
        ("pre", "Exposure weight", 15, (0, 100)),
        ("care", "Patient care weight", 15, (0, 100)),
        ("other", "Other courses", 10, (0, 100)),
        ("topic", "Priority course, chapter or topic", ""),
        ("exam", "Exam focus", ""),
        ("recall", "Short prompts only", True),
        ("difficulty", "Difficulty", "Any", "Any|Quick|Challenge"),
    ],
    "Spaced repetition": [
        ("gap", "Recent questions to exclude", 3, (1, 50)),
        ("cooldown", "Minimum repeat delay", 10, (1, 1440)),
        ("retry", "Incorrect weight", 9, (1, 30)),
        ("weak", "Weak topic boost", 3, (0, 10)),
    ],
    "Snoozing": [
        ("snooze", "Snooze duration", 10, (1, 180)),
        ("snoozes", "Daily snoozes", 6, (0, 99)),
        ("consecutive", "Consecutive snoozes", 3, (0, 99)),
        ("cool", "Cooldown", 5, (0, 120)),
    ],
    "Accountability": [
        (
            "voice",
            "Personality",
            "Encouraging",
            "Professional|Encouraging|Strict|Aggressive|Disabled",
        ),
        ("notify", "Tray notifications", True),
        ("volume", "Reminder volume (%)", 0, (0, 60)),
        ("soundGap", "Sound cooldown", 30, (5, 300)),
    ],
    "Appearance": [
        ("theme", "Theme", "Dark", "Dark|Light"),
        ("monitor", "Question screen (0 primary)", 0, (0, 12)),
        (
            "place",
            "Question position",
            "Center",
            "Center|Top right|Bottom right|Remember",
        ),
        ("overlay", "Show progress overlay", False),
        ("style", "Overlay style", "Pill", "Pill|Bar|Widget|Expanded|Edge|Countdown"),
        ("display", "Overlay screen (0 primary)", 0, (0, 12)),
        (
            "corner",
            "Overlay position",
            "Top right",
            "Top right|Top left|Bottom right|Bottom left|Remember",
        ),
        ("width", "Overlay width", 300, (220, 520)),
        ("opacity", "Overlay opacity (%)", 85, (30, 100)),
        ("top", "Overlay always on top", True),
        ("through", "Click-through overlay", False),
        ("overFull", "Overlay during fullscreen", False),
        ("details", "Show streak and countdown", True),
    ],
    "Shortcuts": [
        ("laterKey", "Snooze", "Ctrl+Shift+S"),
        ("homeKey", "Dashboard", "Ctrl+Shift+D"),
        ("startKey", "Answer now", "Ctrl+Shift+J"),
    ],
    "Performance and advanced": [
        ("poll", "Check interval (seconds)", 5, (2, 30)),
        ("unload", "Unload website on close", True),
        ("log", "Log lifecycle and errors", True),
    ],
    "Application rules": [
        ("fullscreen", "Defer during fullscreen", True),
        ("defer", "Timed deferral maximum", 30, (1, 360)),
        ("rules", "Executable rules", {}),
    ],
}
DEFAULT = {k: v for group in GROUPS.values() for k, _, v, *_ in group}


def between(t, start, end):
    return start <= t < end if start <= end else t >= start or t < end


def morning_mix(p, share):
    """Keep the enabled non-positioning courses in their usual proportions."""
    rest = ("pre", "care", "other")
    total = sum(p[k] for k in rest)
    if not total:
        return {"position": 100}
    return {"position": share, **{k: p[k] * (100 - share) / total for k in rest}}


def study_windows(start, end, quiet, wake):
    boundaries = sorted({"00:00", "24:00", start, end, quiet, wake})
    windows = []
    for a, b in zip(boundaries, boundaries[1:]):
        if (start == end or between(a, start, end)) and not between(a, quiet, wake):
            if windows and windows[-1][1] == a:
                windows[-1] = (windows[-1][0], b)
            else:
                windows.append((a, b))
    return windows


def tomorrow(now):
    return (
        (datetime.fromtimestamp(now) + timedelta(days=1))
        .replace(hour=0, minute=0, second=0, microsecond=0)
        .timestamp()
    )


def target(p, s, day):
    return (
        p["examTarget"]
        if p["mode"] == "Exam preparation" and p.get("examDay") == day
        else 0
    ) or s.get("goal", 10)


class Schedule:
    def __init__(self, p, store, now):
        self.p, self.data, self.boot = p, store, now
        self.last = now
        self.active = False
        self.first = True
        self.remaining = 0
        self.level = 1
        self.overlay = False
        self.deferred = None
        self.status = "Initializing"
        self.morning = False

    def reset(self, now):
        p = self.p
        n = p["minimum"]
        if p["schedule"] == "Random":
            n = random.randint(n, max(n, p["maximum"]))
        self.data.update(delay=n * 60, anchor=now, used=0)
        self.deferred = None

    def countdown(self, now):
        """Return the next event label and remaining whole seconds, or a blocking state."""
        if self.active:
            return "In session", None
        if self.status in ("Snoozed", "Paused"):
            key = "until" if self.status == "Snoozed" else "pause"
            if not self.data.get("app") and self.data.get(key, 0) > now:
                return "Snooze ends" if key == "until" else "Pause ends", math.ceil(self.data[key] - now)
        if self.remaining > 0:
            label = "Next reminder" if self.p["mode"] == "Passive" else "Next set"
            if self.p["schedule"] == "Active usage":
                label += " · active time"
            return label, max(0, math.ceil(self.remaining - max(0, now - self.last)))
        return {"Idle": "Away", "Studying": "Studying", "Deferred": "Waiting for app",
                "Reminder limit": "Daily cap reached", "Reminder": "Starting…",
                "Daily briefing": "Daily briefing"}.get(self.status, self.status), None

    def snoozable(self, now):
        p, d = self.p, self.data
        return (
            d.get("snoozes", 0) < p["snoozes"]
            and d.get("chain", 0) < p["consecutive"]
            and now >= d.get("snoozed", 0) + 60 * p["cool"]
        )

    def dismiss(self, now, snooze=False):
        d = self.data
        d["ignored"] = d.get("ignored", 0) + 1
        if snooze:
            d.update(
                snoozed=now,
                snoozes=d.get("snoozes", 0) + 1,
                chain=d.get("chain", 0) + 1,
                until=now + 60 * self.p["snooze"],
            )
        self.active = False
        self.reset(now)

    def tick(self, now, s, exe="", full=False, idle=0, studying=False):
        p, d = self.p, self.data
        dt = datetime.fromtimestamp(now)
        day, clock = dt.date().isoformat(), dt.strftime("%H:%M")
        delta = max(0, min(now - self.last, p["poll"] * 2))
        self.last = now
        self.overlay = False
        self.remaining = 0
        self.morning = False

        def stop(label):
            self.status = label
            return ""

        if not s.get("online"):
            return stop("Disconnected" if s.get("uid") else "Sign in to study")
        if d.get("day") != day:
            pause, app = d.get("pause", 0), d.get("app")
            d.clear()
            d.update(day=day, started=now, pause=pause, app=app, lastDone=s["done"])
            self.reset(now)
        goal = target(p, s, day)
        left = goal - s["done"]
        if s["done"] != d.get("lastDone"):
            d.update(lastDone=s["done"], ignored=0, chain=0, started=now)
            self.reset(now)
        quiet = between(clock, p["quiet"], p["wake"]) or (
            p["start"] != p["end"] and not between(clock, p["start"], p["end"])
        )
        rule = p["rules"].get(exe, "Normal")
        ongoing = p["after"] == "Continue"
        if left <= 0 and not ongoing:
            if not d.get("finished"):
                d["finished"] = True
                self.reset(now)
                stop("Goal complete")
                if (
                    quiet
                    or full
                    or rule in ("Never", "Defer", "Timed defer")
                    or studying
                    or now < max(d.get("pause", 0), d.get("until", 0))
                    or d.get("app")
                    or idle >= 60 * p["idle"]
                ):
                    return ""
                return "complete"
            if p["after"] == "Stop":
                return stop("Goal complete")
        else:
            d["finished"] = False
        if now < d.get("pause", 0) or d.get("app"):
            return stop("Paused")
        if now < d.get("until", 0):
            return stop("Snoozed")
        if quiet:
            return stop("Quiet hours")
        if studying or idle >= 60 * p["idle"]:
            return stop("Studying" if studying else "Idle")
        if full and p["fullscreen"]:
            self.overlay = (
                (left > 0 or ongoing)
                and p["overlay"]
                and p["overFull"]
                and rule not in ("Never", "Hide overlay", "Subtle", "Defer")
            )
            return stop("Fullscreen")
        if rule in ("Never", "Defer"):
            if rule == "Never" and now - d["anchor"] >= d["delay"]:
                self.reset(now)
            return stop("Deferred")
        if (
            left > 0
            and p["brief"]
            and not d.get("brief")
            and rule not in ("Subtle", "Timed defer")
        ):
            d["brief"] = True
            stop("Daily briefing")
            return "brief"
        grace = self.boot + 60 * p["grace"] - now
        self.overlay = (
            (left > 0 or ongoing)
            and p["overlay"]
            and rule not in ("Hide overlay", "Subtle", "Timed defer")
        )
        if self.active:
            return stop("Session active")
        if p["limit"] and d.get("count", 0) >= p["limit"]:
            return stop("Reminder limit")
        strict = p["mode"] == "Daily enforcement" and left > 0
        self.level = (
            min(
                p["level"],
                1
                + int((now - d["started"]) // (60 * p["step"]))
                + d.get("ignored", 0) // p["strikes"],
            )
            if strict
            else 1
        )
        factor = {"Faster": 0.5, "Slower": 2}.get(rule, 1)
        if left <= 0 and not ongoing:
            factor *= 3 if p["after"] == "Reduced" else 1
        elif p["mode"] == "Exam preparation":
            factor *= 0.6
        elif strict:
            factor *= (2 - left / goal) / self.level
        if p["schedule"] == "Active usage":
            if grace <= 0:
                d["used"] += delta
        elapsed = d["used"] if p["schedule"] == "Active usage" else now - d["anchor"]
        self.morning = bool(
            left > 0
            and p["morning"]
            and (not d.get("morning") or (self.first and p["repeat"] == "Every launch"))
        )
        self.remaining = max(
            0,
            0 if self.morning else d["delay"] * factor - elapsed,
            d.get("sent", 0) + 60 * p["floor"] - now,
        )
        if grace > 0:
            if p["schedule"] == "Active usage" and not self.morning:
                self.remaining = max(self.remaining, grace + d["delay"] * factor - elapsed)
            else:
                self.remaining = max(self.remaining, grace)
            self.overlay = False
            return stop("Startup grace")
        if self.remaining:
            return stop(
                "Goal complete"
                if left <= 0 and not ongoing
                else ("Escalated" if self.level > 1 else p["mode"])
            )
        if rule == "Timed defer":
            self.deferred = self.deferred or now
            if now - self.deferred < 60 * p["defer"]:
                return stop("Deferred")
        self.first = False
        if self.morning:
            d["morning"] = True
        d.update(sent=now, count=d.get("count", 0) + 1)
        self.reset(now)
        stop("Reminder")
        if (
            rule == "Subtle"
            or (left <= 0 and not ongoing and p["after"] != "Due reviews")
            or p["mode"] == "Passive"
        ):
            d["ignored"] = d.get("ignored", 0) + 1
            return "notify"
        return "ask"
