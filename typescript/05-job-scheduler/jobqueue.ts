/**
 * A time-ordered job queue on top of a binary heap.
 *
 * An entry's key is [runAt, priority, seq]: the earliest runAt goes first, then the lowest priority number. seq is a
 * counter that breaks remaining ties in insertion order, so two entries never have the same key.
 */

import type { Job } from './jobs.ts';

interface Entry {
  key: number[];
  job: Job;
}

export class JobQueue {
  private heap: Entry[] = []; // the entry that runs next is at index 0
  private seq = 0;

  push(job: Job, runAt: number): void {
    heapPush(this.heap, { key: [runAt, job.priority, this.seq++], job });
  }

  pushRetry(job: Job, runAt: number): void {
    // Retries jump ahead of fresh jobs that are due at the same time.
    heapPush(this.heap, { key: [runAt, job.priority - 1], job });
  }

  popDue(now: number): Job | undefined {
    const next = this.nextTime();
    return next !== undefined && next <= now ? heapPop(this.heap)?.job : undefined;
  }

  nextTime(): number | undefined {
    return this.heap[0]?.key[0];
  }

  get size(): number {
    return this.heap.length;
  }
}

/** Compares two keys element by element; the first difference decides. */
function runsBefore(a: Entry, b: Entry): boolean {
  for (let i = 0; i < a.key.length; i++) {
    if (a.key[i] !== b.key[i]) {
      return a.key[i] < b.key[i];
    }
  }
  throw new Error(`can't order ${a.job.name} and ${b.job.name}: same key [${a.key.join(', ')}]`);
}

function heapPush(heap: Entry[], entry: Entry): void {
  let i = heap.push(entry) - 1;
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (!runsBefore(heap[i], heap[parent])) {
      return;
    }
    [heap[i], heap[parent]] = [heap[parent], heap[i]];
    i = parent;
  }
}

function heapPop(heap: Entry[]): Entry | undefined {
  const first = heap[0];
  const last = heap.pop();
  if (!last || heap.length === 0) {
    return last;
  }
  heap[0] = last;
  let i = 0;
  while (2 * i + 1 < heap.length) {
    let child = 2 * i + 1;
    if (child + 1 < heap.length && runsBefore(heap[child + 1], heap[child])) {
      child += 1;
    }
    if (!runsBefore(heap[child], heap[i])) {
      break;
    }
    [heap[i], heap[child]] = [heap[child], heap[i]];
    i = child;
  }
  return first;
}
