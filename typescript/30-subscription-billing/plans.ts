/** The plans customers can subscribe to. Prices are per month, in cents. */

export type PlanCode = 'basic' | 'pro' | 'team';

export interface Plan {
  readonly code: PlanCode;
  readonly name: string;
  readonly monthlyPrice: number;
}

export const PLANS: Record<PlanCode, Plan> = {
  basic: { code: 'basic', name: 'Basic', monthlyPrice: 1_000 },
  pro: { code: 'pro', name: 'Pro', monthlyPrice: 3_000 },
  team: { code: 'team', name: 'Team', monthlyPrice: 9_000 },
};
