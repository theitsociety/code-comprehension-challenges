"""Submissions and the late policy."""

import math
from dataclasses import dataclass
from datetime import datetime

from exam import Exam

LATE_FACTOR = 0.8      # up to LATE_LIMIT minutes late: 80% of the points
LATE_LIMIT = 15        # later than that: not accepted


@dataclass(frozen=True)
class Submission:
    student: str
    answers: dict[str, str]  # question id -> what the student typed or clicked
    submitted_at: datetime


def minutes_late(exam: Exam, submission: Submission) -> int:
    seconds = (submission.submitted_at - exam.ends_at()).total_seconds()
    return max(0, math.ceil(seconds / 60))


def late_factor(exam: Exam, submission: Submission) -> float:
    late = minutes_late(exam, submission)
    if late <= exam.grace_minutes:
        return 1.0
    if late <= LATE_LIMIT:
        return LATE_FACTOR
    return 0.0
