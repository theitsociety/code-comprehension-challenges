import unittest
from datetime import datetime

from exam import Exam, Question
from grading import grade, score_question
from submissions import Submission

EXAM = Exam(
    "test",
    [Question("Q1", "single", 2, "B"), Question("Q2", "multi", 3, "ACD")],
    starts_at=datetime(2026, 4, 17, 10, 0),
    minutes=30,
)


class GradingTest(unittest.TestCase):
    def test_partial_credit(self):
        multi = EXAM.questions[1]
        self.assertEqual(score_question(multi, "ACD"), 3)
        self.assertEqual(score_question(multi, "AC"), 2)
        self.assertEqual(score_question(multi, "ACB"), 1)
        self.assertEqual(score_question(multi, "B"), 0)

    def test_number_tolerance(self):
        question = Question("Q3", "number", 2, "0.25", tolerance=0.01)
        self.assertEqual(score_question(question, "0,255"), 2)
        self.assertEqual(score_question(question, "1/4"), 0)

    def test_on_time_full_marks(self):
        result = grade(EXAM, Submission("ana", {"Q1": "B", "Q2": "AC"}, datetime(2026, 4, 17, 10, 31)))
        self.assertEqual(result.final, 4)

    def test_late_penalty_and_cut_off(self):
        answers = {"Q1": "B", "Q2": "ACD"}
        self.assertEqual(grade(EXAM, Submission("ana", answers, datetime(2026, 4, 17, 10, 40))).final, 4)
        self.assertEqual(grade(EXAM, Submission("ana", answers, datetime(2026, 4, 17, 10, 46))).final, 0)


if __name__ == "__main__":
    unittest.main()
