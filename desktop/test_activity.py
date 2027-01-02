import unittest
from unittest.mock import Mock, patch
from ui import Question


class StudyTime(unittest.TestCase):
    def test_idle_cutoff_and_focus(self):
        prompt = Mock(q={"key": "test"}, busy=False, active_ms=0, sampled=0, interacted=0)
        prompt.window.return_value.isMinimized.return_value = False
        with patch("ui.time.monotonic") as clock:
            for second in range(1, 241):
                clock.return_value = second
                Question.measure(prompt)
            self.assertEqual(prompt.active_ms, 180000)
            prompt.interacted = 240
            prompt.isActiveWindow.return_value = False
            clock.return_value = 241
            Question.measure(prompt)
            self.assertEqual(prompt.active_ms, 180000)
            prompt.isActiveWindow.return_value = True
            clock.return_value = 242
            Question.measure(prompt)
            self.assertEqual(prompt.active_ms, 181000)
