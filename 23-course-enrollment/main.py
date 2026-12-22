"""The first morning of registration."""

from catalog import load_catalog
from enrollment import EnrollmentError, Registrar, Student
from schedule import weekly_view


def main() -> None:
    registrar = Registrar(load_catalog())
    maya = Student("S1", "Maya", completed={"CS101"})
    leo = Student("S2", "Leo")
    ana = Student("S3", "Ana")
    ben = Student("S4", "Ben")
    zoe = Student("S5", "Zoe")

    requests = [
        (maya, "CS201"), (maya, "ART105"), (maya, "HIST110"),
        (leo, "CS201"), (leo, "CS101"), (leo, "MATH120"),
        (ana, "CS101"), (ana, "ART105"),
        (ben, "CS101"), (zoe, "CS101"), (zoe, "MATH120"),
    ]
    for student, code in requests:
        try:
            registrar.enroll(student, code)
            print(f"  {student.name:5} {code:8} enrolled")
        except EnrollmentError as e:
            print(f"  {student.name:5} {code:8} refused: {e}")

    print("\nseats left:", ", ".join(f"{code} {registrar.seats_left(code)}" for code in registrar.catalog))
    for student in [maya, leo, zoe]:
        print(f"\n{student.name}'s week:")
        for meeting, course in weekly_view(registrar.timetable(student)):
            print(f"  {meeting}  {course.code:8} {course.title}")


if __name__ == "__main__":
    main()
