"""Timetable checks: do two courses meet at the same time?"""

from catalog import Course, Meeting


def meetings_overlap(a: Meeting, b: Meeting) -> bool:
    """Same day and the time ranges overlap. Back-to-back (one ends when the other starts) is fine."""
    return a.day == b.day and a.start < b.end and b.start < a.end


def find_clash(course: Course, timetable: list[Course]) -> Course | None:
    """The first course in the timetable that meets at the same time as `course`, if any."""
    for other in timetable:
        if any(meetings_overlap(m, o) for m in course.meetings for o in other.meetings):
            return other
    return None


def weekly_view(timetable: list[Course]) -> list[tuple[Meeting, Course]]:
    rows = [(m, course) for course in timetable for m in course.meetings]
    return sorted(rows, key=lambda row: row[0].sort_key())
