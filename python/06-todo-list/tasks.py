"""A personal to-do list: tasks with an optional due date that can be marked done."""

from dataclasses import dataclass
from datetime import date


@dataclass
class Task:
    id: int
    title: str
    due: date | None = None
    done: bool = False
    completed_on: date | None = None


class TodoList:
    def __init__(self) -> None:
        self._tasks: dict[int, Task] = {}
        self._next_id = 1

    def add(self, title: str, due: date | None = None) -> Task:
        task = Task(id=self._next_id, title=title, due=due)
        self._tasks[task.id] = task
        self._next_id += 1
        return task

    def complete(self, task_id: int, on: date) -> None:
        task = self._tasks[task_id]
        task.done = True
        task.completed_on = on

    def all(self) -> list[Task]:
        return list(self._tasks.values())

    def open_tasks(self) -> list[Task]:
        return [task for task in self._tasks.values() if not task.done]
