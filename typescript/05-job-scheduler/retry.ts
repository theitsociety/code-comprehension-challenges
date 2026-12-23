/** Retry policy: exponential backoff, 2s, 4s, 8s... capped at 60s. */

import { type Job, TransientError } from './jobs.ts';

const BASE_DELAY = 2;
const MAX_DELAY = 60;

/** Delay before the retry that follows failed attempt number `attempt` (1-based). */
export function backoff(attempt: number): number {
  return Math.min(MAX_DELAY, BASE_DELAY * 2 ** (attempt - 1));
}

export function shouldRetry(job: Job, error: unknown): boolean {
  return error instanceof TransientError && job.attempts < job.maxAttempts;
}
