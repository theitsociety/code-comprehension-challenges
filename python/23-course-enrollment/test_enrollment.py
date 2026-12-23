import unittest

from catalog import Course, Meeting
from enrollment import EnrollmentError, Registrar, Student
from schedule import meetings_overlap


def course(code, *meetings, capacity=2, prerequisites=()):
    return Course(code, code.title(), capacity, tuple(prerequisites), tuple(Meeting(*m) for m in meetings))


class EnrollmentTest(unittest.TestCase):
    def setUp(self):
        self.registrar = Registrar({
            "CS101": course("CS101", ("Mon", "10:00", "11:15"), capacity=1),
            "CS201": course("CS201", ("Tue", "13:00", "14:15"), prerequisites=["CS101"]),
            "ART105": course("ART105", ("Tue", "13:30", "15:00")),
        })

    def test_missing_prerequisite_is_refused(self):
        with self.assertRaisesRegex(EnrollmentError, "needs CS101"):
            self.registrar.enroll(Student("S1", "Leo"), "CS201")

    def test_full_course_is_refused(self):
        self.registrar.enroll(Student("S1", "Ana"), "CS101")
        with self.assertRaisesRegex(EnrollmentError, "full"):
            self.registrar.enroll(Student("S2", "Ben"), "CS101")

    def test_clashing_course_is_refused(self):
        maya = Student("S1", "Maya", completed={"CS101"})
        self.registrar.enroll(maya, "CS201")
        with self.assertRaisesRegex(EnrollmentError, "clashes with CS201"):
            self.registrar.enroll(maya, "ART105")
        self.assertEqual(maya.enrolled, ["CS201"])

    def test_back_to_back_and_other_days_do_not_clash(self):
        self.assertFalse(meetings_overlap(Meeting("Mon", "10:00", "11:15"), Meeting("Mon", "11:15", "12:30")))
        self.assertFalse(meetings_overlap(Meeting("Mon", "10:00", "11:15"), Meeting("Tue", "10:00", "11:15")))


if __name__ == "__main__":
    unittest.main()
