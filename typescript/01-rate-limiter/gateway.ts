/** The API gateway: decides whether each incoming request may pass. */

import { TokenBucketLimiter } from './limiter.ts';
import { type Plan, type PlanName, PLANS, planFor } from './plans.ts';
import { Stats } from './stats.ts';

function limiterFor(plan: Plan): TokenBucketLimiter {
  return new TokenBucketLimiter(plan.capacity, plan.refillPerSec);
}

export class Gateway {
  // One limiter per plan; each limiter keeps a bucket per API key.
  private limiters: Record<PlanName, TokenBucketLimiter> = {
    free: limiterFor(PLANS.free),
    pro: limiterFor(PLANS.pro),
  };
  readonly stats = new Stats();

  /** Returns an HTTP status code: 200 if the request passes, 429 if it is rate limited. */
  handle(apiKey: string, path: string, now: number): number {
    const plan = planFor(apiKey);
    const limiter = this.limiters[plan.name];
    const allowed = limiter.allow(apiKey, now);
    this.stats.record(apiKey, allowed);
    return allowed ? 200 : 429;
  }
}
