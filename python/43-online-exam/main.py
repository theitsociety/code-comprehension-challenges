"""Grades the Friday quiz."""

from datetime import datetime

from exam import Exam, Question
from grading import grade
from report import grade_sheet
from submissions import Submission

QUIZ = Exam(
    "Week 6 quiz: probability",
    [
        Question("Q1", "single", 2, "B"),
        Question("Q2", "multi", 3, "ACD"),
        Question("Q3", "number", 2, "0.25", tolerance=0.01),
        Question("Q4", "single", 1, "D"),
        Question("Q5", "multi", 2, "BC"),
    ],
    starts_at=datetime(2026, 4, 17, 10, 0),
    minutes=30,
)


def submitted(clock: str) -> datetime:
    hour, minute, second = map(int, clock.split(":"))
    return datetime(2026, 4, 17, hour, minute, second)


SUBMISSIONS = [
    Submission("ayse", {"Q1": "B", "Q2": "ACD", "Q3": "0.25", "Q4": "D", "Q5": "BC"}, submitted("10:24:10")),
    Submission("burak", {"Q1": "b", "Q2": "AC", "Q3": "0.3", "Q4": "D", "Q5": "BCD"}, submitted("10:29:59")),
    Submission("deniz", {"Q1": "B", "Q2": "", "Q3": "0,25", "Q4": "D", "Q5": "BC"}, submitted("10:27:30")),
    Submission("emre", {"Q1": "B", "Q2": "A, C, D", "Q3": "0.25", "Q4": "A", "Q5": "BC"}, submitted("10:36:20")),
    Submission("fatma", {"Q1": "B", "Q2": "ACD", "Q3": "0.25", "Q4": "D", "Q5": "BC"}, submitted("10:48:00")),
]


def main() -> None:
    rows = [(submission, grade(QUIZ, submission)) for submission in SUBMISSIONS]
    for line in grade_sheet(QUIZ, rows):
        print(line)


if __name__ == "__main__":
    main()
