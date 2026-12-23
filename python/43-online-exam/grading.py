"""Scores answers. Multiple-choice gets partial credit: each wrong pick cancels a right one."""

from dataclasses import dataclass

from exam import Exam, Question
from submissions import Submission, late_factor


@dataclass(frozen=True)
class Result:
    student: str
    points: dict[str, float]  # question id -> points earned
    factor: float             # from the late policy

    @property
    def raw(self) -> float:
        return sum(self.points.values())

    @property
    def final(self) -> float:
        return round(self.raw * self.factor, 2)


def score_question(question: Question, given: str) -> float:
    if question.kind == "single":
        return question.points if given.upper() == question.answer else 0.0
    if question.kind == "multi":
        chosen = {c for c in given.upper() if c.isalpha()}
        right = set(question.answer)
        net = len(chosen & right) - len(chosen - right)
        return round(max(0, net) / len(right) * question.points, 2)
    if question.kind == "number":
        try:
            value = float(given.replace(",", "."))
        except ValueError:
            return 0.0
        return question.points if abs(value - float(question.answer)) <= question.tolerance else 0.0
    raise ValueError(f"unknown question kind: {question.kind}")


def grade(exam: Exam, submission: Submission) -> Result:
    points: dict[str, float] = {}
    for question in exam.questions:
        given = submission.answers.get(question.id, "").strip()
        if not given:
            points[question.id] = 0.0  # left blank
            break
        points[question.id] = score_question(question, given)
    return Result(submission.student, points, late_factor(exam, submission))
