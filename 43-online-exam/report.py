"""The grade sheet a teacher downloads."""

from exam import Exam
from grading import Result
from submissions import Submission, minutes_late


def grade_sheet(exam: Exam, rows: list[tuple[Submission, Result]]) -> list[str]:
    ids = [question.id for question in exam.questions]
    lines = [f"{exam.title}  (max {exam.max_points():g} points, ends {exam.ends_at():%H:%M})",
             f"{'student':8} {'answered':>8}  " + " ".join(f"{qid:>4}" for qid in ids)
             + f"  {'raw':>5} {'late':>5} {'final':>6}"]
    for submission, result in rows:
        answered = sum(1 for qid in ids if submission.answers.get(qid, "").strip())
        cells = " ".join(f"{result.points.get(qid, 0.0):4g}" for qid in ids)
        late = minutes_late(exam, submission)
        lines.append(f"{submission.student:8} {answered:>6}/{len(ids)}  {cells}  {result.raw:5g}"
                     f" {str(late) + 'm' if late else '-':>5} {result.final:6g}")
    return lines
