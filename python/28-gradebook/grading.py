"""Grading rules: weighted percentages and the letter-grade scale."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Assignment:
    name: str
    max_points: int
    weight: int  # share of the final grade, in percent; all weights add up to 100


# (lowest percentage, letter), best first
LETTER_SCALE = [
    (93, "A"), (90, "A-"), (87, "B+"), (83, "B"), (80, "B-"),
    (77, "C+"), (73, "C"), (70, "C-"), (60, "D"), (0, "F"),
]


def weighted_percent(scores: dict[str, int], assignments: list[Assignment]) -> float:
    """Final percentage, 0-100. A missing score counts as zero."""
    total = 0
    for assignment in assignments:
        points = scores.get(assignment.name, 0)
        total += points * assignment.weight // assignment.max_points
    return float(total)


def letter_grade(percent: float) -> str:
    for lowest, letter in LETTER_SCALE:
        if percent >= lowest:
            return letter
    return "F"
