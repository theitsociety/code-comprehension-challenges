/** Plan definitions: how many requests each customer tier may burst, and how fast they recover. */

export type PlanName = 'free' | 'pro';

export interface Plan {
  readonly name: PlanName;
  readonly capacity: number; // max requests in a burst
  readonly refillPerSec: number; // tokens added back per second
}

export const PLANS: Record<PlanName, Plan> = {
  free: { name: 'free', capacity: 5, refillPerSec: 1 },
  pro: { name: 'pro', capacity: 20, refillPerSec: 5 },
};

// Promise on the pricing page: a free customer never gets more than 5 requests through in one burst.

// Which plan each API key belongs to. Unknown keys fall back to "free".
const CUSTOMERS = new Map<string, PlanName>([
  ['alice', 'free'],
  ['bob', 'free'],
  ['acme', 'pro'],
]);

export function planFor(apiKey: string): Plan {
  return PLANS[CUSTOMERS.get(apiKey) ?? 'free'];
}
