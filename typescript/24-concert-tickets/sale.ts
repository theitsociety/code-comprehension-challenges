/** Sale phases and rules: presale with a code first, then general sale. */

export class SaleError extends Error {}

export interface SaleConfig {
  readonly presaleOpens: number;
  readonly generalOpens: number;
  readonly presaleCodes: ReadonlySet<string>;
  readonly perCustomerLimit: number;
  readonly holdMinutes: number;
}

export type Phase = 'closed' | 'presale' | 'general';

export function phaseAt(config: SaleConfig, time: number): Phase {
  if (time < config.presaleOpens) return 'closed';
  if (time < config.generalOpens) return 'presale';
  return 'general';
}

export function checkAccess(config: SaleConfig, time: number, code?: string): void {
  const phase = phaseAt(config, time);
  if (phase === 'closed') {
    throw new SaleError("the sale hasn't started");
  }
  if (phase === 'presale' && (code === undefined || !config.presaleCodes.has(code))) {
    throw new SaleError('presale needs a valid fan-club code');
  }
}
