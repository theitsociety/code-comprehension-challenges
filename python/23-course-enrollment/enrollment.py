"""The registrar: checks prerequisites, seats and clashes before enrolling a student."""

from dataclasses import dataclass, field

from catalog import Course
from schedule import find_clash


class EnrollmentError(Exception):
    pass


@dataclass
class Student:
    id: str
    name: str
    completed: set[str] = field(default_factory=set)
    enrolled: list[str] = field(default_factory=list)


class Registrar:
    def __init__(self, catalog: dict[str, Course]):
        self.catalog = catalog
        self.rosters: dict[str, list[str]] = {code: [] for code in catalog}

    def seats_left(self, code: str) -> int:
        return self.catalog[code].capacity - len(self.rosters[code])

    def enroll(self, student: Student, code: str) -> None:
        course = self.catalog[code]
        if code in student.enrolled:
            raise EnrollmentError(f"already enrolled in {code}")
        missing = [p for p in course.prerequisites if p not in student.completed]
        if missing:
            raise EnrollmentError(f"{code} needs {', '.join(missing)} first")
        if self.seats_left(code) <= 0:
            raise EnrollmentError(f"{code} is full")
        clash = find_clash(course, [self.catalog[c] for c in student.enrolled])
        if clash:
            raise EnrollmentError(f"{code} clashes with {clash.code}")
        self.rosters[code].append(student.id)
        student.enrolled.append(code)

    def drop(self, student: Student, code: str) -> None:
        student.enrolled.remove(code)
        self.rosters[code].remove(student.id)

    def timetable(self, student: Student) -> list[Course]:
        return [self.catalog[c] for c in student.enrolled]
