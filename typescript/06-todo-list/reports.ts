/** Reports over a to-do list. Every report takes 'today' so it can be run for any day. */

import type { Task, TodoList } from './tasks.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

function daysBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / DAY_MS;
}

/** A task is overdue once its due date has passed and it still isn't done. */
export function isOverdue(task: Task, today: string): boolean {
  if (task.done || task.due === undefined) {
    return false;
  }
  return task.due <= today;
}

export function daysLate(task: Task, today: string): number {
  return task.due === undefined ? 0 : daysBetween(task.due, today);
}

/** Overdue tasks, the oldest due date first. */
export function overdue(todo: TodoList, today: string): Task[] {
  const late = todo.openTasks().filter((task) => isOverdue(task, today));
  return late.sort(byDueDate);
}

/** Open tasks due from today up to `withinDays` days ahead. */
export function dueSoon(todo: TodoList, today: string, withinDays = 3): Task[] {
  const soon = todo.openTasks().filter((task) => {
    if (task.due === undefined) {
      return false;
    }
    const daysLeft = daysBetween(today, task.due);
    return daysLeft >= 0 && daysLeft <= withinDays;
  });
  return soon.sort(byDueDate);
}

export function statusLine(task: Task, today: string): string {
  if (task.done) {
    return `done on ${task.completedOn}`;
  }
  if (isOverdue(task, today)) {
    return `OVERDUE by ${daysLate(task, today)} day(s)`;
  }
  if (task.due === undefined) {
    return 'no due date';
  }
  return `due ${task.due}`;
}

function byDueDate(a: Task, b: Task): number {
  const [dueA, dueB] = [a.due ?? '', b.due ?? ''];
  if (dueA === dueB) {
    return 0;
  }
  return dueA < dueB ? -1 : 1;
}
