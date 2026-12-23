"""The gradebook for one class: assignments, scores per student, and reports."""

from dataclasses import dataclass

from grading import Assignment, letter_grade, weighted_percent


@dataclass
class ReportLine:
    student: str
    percents: dict[str, float]  # per assignment, for the table
    final: float
    letter: str


class Gradebook:
    def __init__(self, assignments: list[Assignment]):
        if sum(a.weight for a in assignments) != 100:
            raise ValueError("assignment weights must add up to 100")
        self.assignments = assignments
        self.scores: dict[str, dict[str, int]] = {}

    def record(self, student: str, assignment_name: str, points: int) -> None:
        assignment = next(a for a in self.assignments if a.name == assignment_name)
        if not 0 <= points <= assignment.max_points:
            raise ValueError(f"{student}: {points} is out of range for {assignment_name}")
        self.scores.setdefault(student, {})[assignment_name] = points

    def report_line(self, student: str) -> ReportLine:
        scores = self.scores.get(student, {})
        percents = {a.name: 100 * scores.get(a.name, 0) / a.max_points for a in self.assignments}
        final = weighted_percent(scores, self.assignments)
        return ReportLine(student, percents, final, letter_grade(final))

    def report(self) -> list[ReportLine]:
        return [self.report_line(student) for student in sorted(self.scores)]

    def class_average(self) -> float:
        lines = self.report()
        return round(sum(line.final for line in lines) / len(lines), 1)
