import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { JobQueue } from './jobqueue.ts';
import { Job, TransientError } from './jobs.ts';
import { backoff } from './retry.ts';
import { Worker } from './worker.ts';

function ok(): void {}

describe('scheduler', () => {
  test('earliest first, then priority', () => {
    const queue = new JobQueue();
    queue.push(new Job('late', ok, { priority: 1 }), 5);
    queue.push(new Job('low', ok, { priority: 9 }), 0);
    queue.push(new Job('high', ok, { priority: 1 }), 0);
    const worker = new Worker(queue);
    worker.runUntilIdle();
    assert.deepEqual(worker.done, ['high', 'low', 'late']);
  });

  test('backoff doubles and is capped', () => {
    assert.deepEqual([1, 2, 3].map(backoff), [2, 4, 8]);
    assert.equal(backoff(20), 60);
  });

  test('gives up after max attempts', () => {
    const alwaysFails = (): void => {
      throw new TransientError();
    };
    const queue = new JobQueue();
    queue.push(new Job('x', alwaysFails, { maxAttempts: 3 }), 0);
    const worker = new Worker(queue);
    worker.runUntilIdle();
    assert.deepEqual(worker.dead, ['x']);
    assert.equal(worker.now, 6); // failed at t=0, retried at 2 and 6
  });
});
