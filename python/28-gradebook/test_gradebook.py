import unittest

from gradebook import Gradebook
from grading import Assignment, letter_grade, weighted_percent

ASSIGNMENTS = [Assignment("Homework", 10, 40), Assignment("Exam", 100, 60)]


class GradingTest(unittest.TestCase):
    def test_weighted_percent(self):
        self.assertEqual(weighted_percent({"Homework": 10, "Exam": 80}, ASSIGNMENTS), 88.0)

    def test_missing_score_counts_as_zero(self):
        self.assertEqual(weighted_percent({"Exam": 50}, ASSIGNMENTS), 30.0)

    def test_letter_boundaries(self):
        self.assertEqual(letter_grade(93), "A")
        self.assertEqual(letter_grade(89.9), "B+")
        self.assertEqual(letter_grade(59), "F")


class GradebookTest(unittest.TestCase):
    def test_report_and_average(self):
        book = Gradebook(ASSIGNMENTS)
        book.record("ana", "Homework", 5)
        book.record("ana", "Exam", 100)
        book.record("ben", "Homework", 10)
        book.record("ben", "Exam", 70)
        self.assertEqual([line.letter for line in book.report()], ["B-", "B-"])
        self.assertEqual(book.class_average(), 81.0)


if __name__ == "__main__":
    unittest.main()
