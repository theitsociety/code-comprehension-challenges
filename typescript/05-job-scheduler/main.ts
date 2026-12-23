/** Nightly batch: a few jobs, some of which fail at first. Prints what ran and what gave up. */

import { JobQueue } from './jobqueue.ts';
import { Job, PermanentError, TransientError } from './jobs.ts';
import { Worker } from './worker.ts';

/** A task that throws TransientError the first `failTimes` calls, then succeeds. */
function flaky(failTimes: number): () => void {
  let calls = 0;
  return () => {
    calls += 1;
    if (calls <= failTimes) {
      throw new TransientError('upstream timeout');
    }
  };
}

function badInput(): void {
  throw new PermanentError('invoice has no customer id');
}

function main(): void {
  const queue = new JobQueue();
  queue.push(new Job('send-invoices', flaky(1), { priority: 2 }), 0);
  queue.push(new Job('sync-crm', flaky(1), { priority: 2 }), 0);
  queue.push(new Job('rebuild-search-index', flaky(0), { priority: 5 }), 1);
  queue.push(new Job('import-orders', badInput, { priority: 1 }), 3);
  queue.push(new Job('email-digest', flaky(0), { priority: 4 }), 2);

  const worker = new Worker(queue);
  worker.runUntilIdle();

  console.log(`done: ${worker.done.join(', ')}`);
  console.log(`dead: ${worker.dead.join(', ')}`);
}

main();
