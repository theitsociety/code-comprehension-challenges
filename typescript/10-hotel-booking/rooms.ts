/** The hotel's rooms. */

export type RoomKind = 'double' | 'suite';

export interface Room {
  readonly number: string;
  readonly kind: RoomKind;
  readonly nightlyRateCents: number;
}

export const ROOMS: Room[] = [
  { number: '101', kind: 'double', nightlyRateCents: 12000 },
  { number: '102', kind: 'double', nightlyRateCents: 12000 },
  { number: '201', kind: 'suite', nightlyRateCents: 26000 },
];
