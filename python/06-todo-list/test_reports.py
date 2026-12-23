import unittest
from datetime import date

import reports
from tasks import TodoList

TODAY = date(2026, 3, 2)


class ReportsTest(unittest.TestCase):
    def setUp(self):
        self.todo = TodoList()

    def test_past_due_task_is_overdue(self):
        task = self.todo.add("Renew passport", due=date(2026, 2, 20))
        self.assertTrue(reports.is_overdue(task, TODAY))
        self.assertEqual(reports.days_late(task, TODAY), 10)

    def test_done_task_is_never_overdue(self):
        task = self.todo.add("Send tax documents", due=date(2026, 2, 27))
        self.todo.complete(task.id, on=date(2026, 2, 26))
        self.assertEqual(reports.overdue(self.todo, TODAY), [])

    def test_task_without_due_date_is_not_overdue(self):
        task = self.todo.add("Water the plants")
        self.assertFalse(reports.is_overdue(task, TODAY))

    def test_due_soon_skips_tasks_far_ahead(self):
        self.todo.add("Book dentist", due=date(2026, 3, 4))
        self.todo.add("Return library books", due=date(2026, 3, 9))
        self.assertEqual([t.title for t in reports.due_soon(self.todo, TODAY)], ["Book dentist"])


if __name__ == "__main__":
    unittest.main()
