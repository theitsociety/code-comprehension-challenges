"""Exams and their questions."""

from dataclasses import dataclass
from datetime import datetime, timedelta


@dataclass(frozen=True)
class Question:
    id: str
    kind: str     # "single", "multi" (pick all that apply) or "number"
    points: float
    answer: str   # "B" for single, "ACD" for multi, "0.25" for number
    tolerance: float = 0.0  # numbers only


@dataclass(frozen=True)
class Exam:
    title: str
    questions: list[Question]
    starts_at: datetime
    minutes: int
    grace_minutes: int = 2  # flaky Wi-Fi allowance

    def ends_at(self) -> datetime:
        return self.starts_at + timedelta(minutes=self.minutes)

    def max_points(self) -> float:
        return sum(question.points for question in self.questions)
