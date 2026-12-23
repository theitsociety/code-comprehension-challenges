/** Rides: from taking a bike to docking it again. */

export interface Ride {
  readonly rider: string;
  readonly bike: string;
  readonly member: boolean;
  readonly startStation: string;
  readonly startedAt: Date;
  // Set when the bike is docked:
  endStation?: string;
  endedAt?: Date;
  fareCents?: number;
}

/** Ride length in minutes; a started minute counts as a whole one. */
export function billedMinutes(ride: Ride): number {
  if (!ride.endedAt) {
    throw new Error("ride hasn't ended");
  }
  const seconds = (ride.endedAt.getTime() - ride.startedAt.getTime()) / 1000;
  return Math.ceil(seconds / 60);
}
