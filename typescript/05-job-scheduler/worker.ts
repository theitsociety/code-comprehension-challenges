/** Runs due jobs from the queue on a simulated clock and handles failures. */

import type { JobQueue } from './jobqueue.ts';
import type { Job } from './jobs.ts';
import { backoff, shouldRetry } from './retry.ts';

export class Worker {
  private queue: JobQueue;
  now = 0;
  readonly done: string[] = [];
  readonly dead: string[] = []; // gave up: permanent error or out of attempts

  constructor(queue: JobQueue) {
    this.queue = queue;
  }

  private runOne(job: Job): void {
    job.attempts += 1;
    try {
      job.task();
    } catch (error) {
      const reason = error instanceof Error ? error.name : String(error);
      job.history.push(`t=${this.now} attempt ${job.attempts} failed: ${reason}`);
      if (shouldRetry(job, error)) {
        this.queue.pushRetry(job, this.now + backoff(job.attempts));
      } else {
        this.dead.push(job.name);
      }
      return;
    }
    job.history.push(`t=${this.now} attempt ${job.attempts} ok`);
    this.done.push(job.name);
  }

  runUntilIdle(): void {
    while (this.queue.size > 0) {
      const job = this.queue.popDue(this.now);
      if (!job) {
        this.now = this.queue.nextTime() ?? this.now; // jump the clock to the next due job
        continue;
      }
      this.runOne(job);
    }
  }
}
