/** Car classes, their rates, the extras, and the cars on the lot. Money is in cents. */

export interface CarClass {
  readonly name: string;
  readonly dailyCents: number;
  readonly weeklyCents: number;
}

export const CLASSES = {
  compact: { name: 'compact', dailyCents: 39_00, weeklyCents: 210_00 },
  midsize: { name: 'midsize', dailyCents: 52_00, weeklyCents: 290_00 },
  suv: { name: 'suv', dailyCents: 78_00, weeklyCents: 450_00 },
} as const satisfies Record<string, CarClass>;

export type ClassName = keyof typeof CLASSES;

export const EXTRAS_PER_DAY = { gps: 6_00, child_seat: 8_00, extra_driver: 10_00 } as const;

export type Extra = keyof typeof EXTRAS_PER_DAY;

export interface Car {
  readonly plate: string;
  readonly carClass: CarClass;
  available: boolean;
}

export function dollars(cents: number): string {
  return (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
