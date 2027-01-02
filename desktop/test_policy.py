import itertools
import unittest
from datetime import datetime

from policy import DEFAULT, Schedule, tomorrow


class Policy(unittest.TestCase):
    def setUp(self):
        self.t = datetime(2026, 12, 30, 10).timestamp()
        self.p = {
            **DEFAULT,
            "brief": False,
            "grace": 0,
            "minimum": 5,
            "mode": "Daily enforcement",
            "overlay": True,
        }
        self.s = {"online": True, "uid": "a", "goal": 10, "done": 1}
        self.d = {}
        self.sch = Schedule(self.p, self.d, self.t)
        self.tick(0)

    def tick(self, seconds, **kw):
        return self.sch.tick(self.t + seconds, self.s, **kw)

    def test_sleep_and_defer(self):
        self.p["rules"] = {"game": "Defer", "study": "Never"}
        for flag in [
            {"full": True},
            {"exe": "game"},
            {"idle": 500},
            {"studying": True},
        ]:
            self.assertFalse(self.tick(950, **flag))
        self.assertEqual(self.tick(951), "ask")
        self.sch.active = True
        self.assertFalse(self.tick(2100))
        self.sch.active = False
        self.assertFalse(self.tick(2100, exe="study"))
        self.assertFalse(self.tick(2101))

    def test_grace_and_brief(self):
        self.p.update(morning=3, brief=True, grace=10)
        self.assertEqual(self.tick(3), "brief")
        self.assertFalse(self.tick(500))
        self.assertEqual(self.tick(600), "ask")
        self.sch = Schedule(self.p, self.d, self.t + 610)
        self.assertFalse(self.tick(612))
        self.assertTrue(self.d["morning"])

    def test_snooze_escalation(self):
        self.p.update(strikes=1, consecutive=1)
        self.sch.dismiss(self.t + 10, True)
        self.assertFalse(self.sch.snoozable(self.t + 650))
        self.assertFalse(self.tick(500))
        self.assertEqual(self.tick(620), "ask")
        self.assertEqual(self.sch.level, 2)
        self.s["done"] = 2
        self.tick(652)
        self.assertEqual(self.sch.level, 1)

    def test_continue_after_target(self):
        self.p.update(mode="Normal", after="Continue", limit=0)
        self.s["done"] = 10
        self.d["count"] = 50
        self.assertFalse(self.tick(100))
        self.assertEqual(self.sch.countdown(self.t + 101), ("Next set", 299))
        self.assertEqual(self.tick(400), "ask")
        self.s["done"] = 12
        self.assertFalse(self.tick(401))
        self.assertEqual(self.tick(701), "ask")
        self.assertFalse(self.tick(7400, full=True))
        self.assertFalse(self.tick(13 * 3600))

    def test_external_completion(self):
        self.p["after"] = "Stop"
        self.sch.active = True
        self.s["done"] = 10
        self.assertEqual(self.tick(500), "complete")
        self.assertFalse(self.sch.overlay)
        self.assertFalse(self.tick(1800))
        self.sch.active = False
        self.s["goal"] = 11
        self.tick(1900)
        self.assertTrue(self.sch.overlay)

    def test_offline_pause_midnight(self):
        self.s["online"] = False
        self.assertFalse(self.tick(2000))
        self.s["online"] = True
        self.d["pause"] = tomorrow(self.t)
        self.assertFalse(self.tick(2500))
        self.tick(86400)
        self.assertFalse(self.d.get("count"))
        self.assertTrue(self.sch.overlay)

    def test_quiet_and_passive(self):
        self.p.update(mode="Passive", limit=1)
        self.assertEqual(self.tick(1000), "notify")
        self.assertFalse(self.tick(3000))
        self.s["done"] = 10
        self.assertFalse(self.tick(13 * 3600))

    def test_timed(self):
        self.p["rules"] = {"app": "Timed defer"}
        self.assertFalse(self.tick(500, exe="app"))
        self.assertEqual(self.tick(2300, exe="app"), "ask")
        self.assertFalse(self.tick(2301, exe="app"))

    def test_active(self):
        self.p["schedule"] = "Active usage"
        self.tick(3000, idle=550)
        self.assertEqual(self.d["used"], 0)
        self.assertFalse(self.tick(4000))
        self.assertLessEqual(self.d["used"], 10)

    def test_bounds(self):
        self.p.update(limit=5, minimum=2, mode="Strict", floor=5)
        events = [t for t in range(0, 6000, 5) if self.tick(t)]
        self.assertEqual(len(events), 5)
        self.assertTrue(all(b - a >= 300 for a, b in itertools.pairwise(events)))
