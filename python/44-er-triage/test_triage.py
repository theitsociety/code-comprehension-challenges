import unittest
from datetime import datetime, timedelta

from department import EmergencyDepartment
from escalation import escalate_overdue
from patients import Patient
from triage_queue import TriageQueue

T0 = datetime(2026, 2, 9, 8, 0)


def minutes(n: int) -> datetime:
    return T0 + timedelta(minutes=n)


class TriageQueueTest(unittest.TestCase):
    def test_most_urgent_first_then_earliest(self):
        queue = TriageQueue()
        queue.add(Patient("a", "A", 4, minutes(0)))
        queue.add(Patient("b", "B", 2, minutes(5)))
        queue.add(Patient("c", "C", 4, minutes(1)))
        self.assertEqual([queue.next_patient().id for _ in range(3)], ["b", "a", "c"])
        self.assertIsNone(queue.next_patient())

    def test_patient_who_left_is_skipped(self):
        queue = TriageQueue()
        queue.add(Patient("a", "A", 3, minutes(0)))
        queue.add(Patient("b", "B", 3, minutes(1)))
        queue.remove("a")
        self.assertEqual(queue.next_patient().id, "b")


class EscalationTest(unittest.TestCase):
    def test_overdue_patient_moves_up_one_level(self):
        patient = Patient("a", "A", 4, minutes(0))
        self.assertEqual(escalate_overdue([patient], minutes(60)), [])
        self.assertEqual(escalate_overdue([patient], minutes(61)), [patient])
        self.assertEqual((patient.level, patient.triaged_at), (3, minutes(61)))


class DepartmentTest(unittest.TestCase):
    def test_free_doctor_takes_most_urgent(self):
        ed = EmergencyDepartment(["Dr. A"], opens_at=minutes(0))
        ed.arrive(Patient("a", "A", 4, minutes(0)))
        ed.arrive(Patient("b", "B", 2, minutes(0)))
        ed.tick(minutes(0))
        self.assertEqual([p.seen_by for p in ed.patients], [None, "Dr. A"])


if __name__ == "__main__":
    unittest.main()
