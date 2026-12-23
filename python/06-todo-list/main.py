"""Monday morning: catch up on the to-do list and print the daily report."""

from datetime import date

import reports
from tasks import TodoList


def main() -> None:
    today = date(2026, 3, 2)
    todo = TodoList()
    todo.add("Renew passport", due=date(2026, 2, 20))
    todo.add("Pay rent", due=date(2026, 3, 2))
    todo.add("Book dentist appointment", due=date(2026, 3, 4))
    todo.add("Water the plants")
    todo.add("Send tax documents", due=date(2026, 2, 27))
    todo.add("Return library books", due=date(2026, 3, 9))
    todo.complete(5, on=date(2026, 2, 26))

    print(f"To-do list for {today}")
    for task in todo.all():
        print(f"  #{task.id} {task.title:26} {reports.status_line(task, today)}")

    print("\nDue in the next 3 days:")
    for task in reports.due_soon(todo, today):
        print(f"  #{task.id} {task.title} ({task.due})")

    print("\nOverdue:")
    for task in reports.overdue(todo, today):
        print(f"  #{task.id} {task.title}: due {task.due}, {reports.days_late(task, today)} day(s) late")


if __name__ == "__main__":
    main()
