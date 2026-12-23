/** Job definitions. A job is a named task with a priority; lower number = more urgent. */

export class Job {
  readonly name: string;
  readonly task: () => void;
  readonly priority: number;
  readonly maxAttempts: number;
  attempts = 0;
  history: string[] = [];

  constructor(name: string, task: () => void, { priority = 5, maxAttempts = 3 } = {}) {
    this.name = name;
    this.task = task;
    this.priority = priority;
    this.maxAttempts = maxAttempts;
  }
}

/** Worth retrying (timeouts, 503s). */
export class TransientError extends Error {
  name = 'TransientError';
}

/** Retrying won't help (bad input). */
export class PermanentError extends Error {
  name = 'PermanentError';
}
