"""Exercise the real Qt settings without writing Windows preferences."""
import unittest
from unittest.mock import Mock

from PySide6.QtCore import QPoint, Qt, QTime
from PySide6.QtTest import QTest
from PySide6.QtWidgets import QApplication, QPushButton, QWidget

from controls import MIX, percentages
from coverage_picker import MaterialPicker
from PySide6.QtWidgets import QLabel
from policy import DEFAULT, morning_mix, study_windows
from ui import Settings, theme


class Preferences(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = QApplication.instance() or QApplication([])
        cls.app.setStyleSheet(theme(False))

    def setUp(self):
        self.c = Mock(p=DEFAULT.copy(), s={"goal": 10}, dash=QWidget(), uid="demo")
        self.c.dash.status = Mock()
        self.c.dash.status.text.return_value = "Connected"
        self.w = Settings(self.c)
        self.w.show()
        self.addCleanup(self.w.close)

    def page(self, n):
        self.w.nav.setCurrentRow(n)
        self.app.processEvents()

    def test_buttons_and_schedule(self):
        self.page(3)
        fields = self.w.widgets
        self.assertFalse(fields["maximum"].isVisible())
        fields["schedule"].setCurrentIndex(1)
        self.assertTrue(fields["maximum"].isVisible())
        plus = fields["minimum"].findChildren(QPushButton)[1]
        for x in (4, 19, 33):
            QTest.mouseClick(plus, Qt.LeftButton, pos=QPoint(x, 19))
        self.assertEqual(fields["minimum"].read(), 33)
        fields["minimum"].edit.setValue(80)
        self.assertEqual(fields["maximum"].read(), 80)
        fields["schedule"].setCurrentIndex(2)
        self.assertFalse(fields["maximum"].isVisible())
        fields["end"].edit.setTime(QTime(23, 0))
        self.assertIn("23:00", self.w.window_summary.text())
        self.w.breaks.setChecked(True)
        self.assertIn("13:00", self.w.window_summary.text())

    def test_mix_drag_and_save(self):
        self.page(6)
        pie = self.w.mix.pie
        point = next(pie.handles()).toPoint()
        QTest.mousePress(pie, Qt.LeftButton, pos=point)
        QTest.mouseMove(pie, QPoint(98, 175))
        QTest.mouseRelease(pie, Qt.LeftButton, pos=QPoint(98, 175))
        self.assertEqual(pie.values, [50, 25, 15, 10])
        for target in (80, 100, 0, 60):
            self.w.mix.inputs[0].edit.setValue(target)
            self.assertEqual(sum(pie.values), 100)
            self.assertEqual(pie.values[0], target)
        self.assertEqual(sum(percentages([4, 1, 1, 1])), 100)
        focus = self.w.widgets["topic"]
        focus.kind.setCurrentIndex(1)
        focus.choice.setCurrentIndex(focus.choice.findData("rad-105"))
        exam = self.w.widgets["exam"]
        exam.kind.setCurrentIndex(2)
        chapter = exam.read()
        self.assertTrue(chapter)
        self.page(4)
        self.w.widgets["targets"].controls["105"].edit.setValue(8)
        self.w.save()
        prefs = self.c.configure.call_args.args[0]
        self.assertEqual(set(prefs), set(DEFAULT))
        self.assertEqual(prefs["targets"], "105=8")
        self.assertEqual(prefs["topic"], "rad-105")
        self.assertEqual(prefs["exam"], chapter)
        self.c.p = prefs
        again = Settings(self.c)
        self.addCleanup(again.close)
        self.assertEqual({k: f() for k, f in again.fields.items()}, {k:v for k,v in prefs.items() if k!="rules"})

    def test_conditional_fields(self):
        f = self.w.widgets
        self.page(2)
        self.assertFalse(f["early"].isVisible())
        f["morning"].edit.setValue(3)
        self.assertTrue(f["early"].isVisible())
        self.page(5)
        self.assertFalse(f["level"].isVisible())
        f["mode"].setCurrentIndex(3)
        self.assertTrue(f["level"].isVisible())
        self.page(9)
        f["volume"].edit.setValue(10)
        self.assertTrue(f["soundGap"].isVisible())
        f["notify"].setChecked(False)
        self.assertFalse(f["soundGap"].isVisible())

    def test_coverage_search_and_new_material(self):
        rows = [
            dict(key="a", group="position", path=["rad-105", "Arm", "Elbow"], count=6),
            dict(key="b", group="position", path=["rad-105", "Arm", "Hand"], count=4),
            dict(key="c", group="care", path=["rad-107", "Care", ""], count=2),
        ]
        self.c.coverage = None
        picker = MaterialPicker(self.c, QLabel())
        picker.populate(rows)
        self.assertIsNone(picker.selection())
        picker.none_button.click()
        self.assertEqual(picker.selection(), [])
        picker.tree.topLevelItem(0).setCheckState(0, Qt.Checked)
        self.assertEqual(picker.selection(), ["a", "b"])
        picker.search.setText("elbow")
        picker.none_button.click()
        self.assertEqual(picker.selection(), ["b"])
        self.c.coverage = picker.selection()
        again = MaterialPicker(self.c, QLabel())
        again.populate(rows + [dict(key="d", group="position",
                                    path=["rad-105", "Arm", "Wrist"], count=5)])
        self.assertEqual(again.selection(), ["b"])
        self.assertIn("4 of 17", again.status.text())
        again.all_button.click()
        self.assertIsNone(again.selection())

    def test_windows_and_warmup(self):
        self.assertEqual(study_windows("22:00","06:00","00:00","00:00"),
                         [("00:00","06:00"),("22:00","24:00")])
        self.assertEqual(study_windows("08:00","12:00","07:00","13:00"), [])
        self.assertEqual(morning_mix(DEFAULT, 80),
                         dict(position=80, pre=7.5, care=7.5, other=5))
        self.assertEqual(morning_mix(dict(pre=0,care=0,other=0), 0), {"position":100})

