/** A personal to-do list: tasks with an optional due date that can be marked done. Dates are 'YYYY-MM-DD' strings. */

export interface Task {
  readonly id: number;
  readonly title: string;
  readonly due?: string;
  done: boolean;
  completedOn?: string;
}

export class TodoList {
  private tasks = new Map<number, Task>();
  private nextId = 1;

  add(title: string, due?: string): Task {
    const task: Task = { id: this.nextId, title, due, done: false };
    this.tasks.set(task.id, task);
    this.nextId += 1;
    return task;
  }

  complete(taskId: number, on: string): void {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`no task #${taskId}`);
    }
    task.done = true;
    task.completedOn = on;
  }

  all(): Task[] {
    return [...this.tasks.values()];
  }

  openTasks(): Task[] {
    return this.all().filter((task) => !task.done);
  }
}
