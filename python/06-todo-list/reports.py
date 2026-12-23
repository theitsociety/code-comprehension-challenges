"""Reports over a to-do list. Every report takes 'today' so it can be run for any day."""

from datetime import date, timedelta

from tasks import Task, TodoList


def is_overdue(task: Task, today: date) -> bool:
    """A task is overdue once its due date has passed and it still isn't done."""
    if task.done or task.due is None:
        return False
    return task.due <= today


def days_late(task: Task, today: date) -> int:
    return (today - task.due).days


def overdue(todo: TodoList, today: date) -> list[Task]:
    """Overdue tasks, the oldest due date first."""
    late = [task for task in todo.open_tasks() if is_overdue(task, today)]
    return sorted(late, key=lambda task: task.due)


def due_soon(todo: TodoList, today: date, within_days: int = 3) -> list[Task]:
    """Open tasks due from today up to `within_days` days ahead."""
    horizon = today + timedelta(days=within_days)
    soon = [task for task in todo.open_tasks() if task.due and today <= task.due <= horizon]
    return sorted(soon, key=lambda task: task.due)


def status_line(task: Task, today: date) -> str:
    if task.done:
        return f"done on {task.completed_on}"
    if is_overdue(task, today):
        return f"OVERDUE by {days_late(task, today)} day(s)"
    if task.due is None:
        return "no due date"
    return f"due {task.due}"
