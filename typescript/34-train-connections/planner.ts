/** Earliest-arrival journey planning, by scanning connections in departure order. */

import { Journey } from './journeys.ts';
import { minChange } from './stations.ts';
import type { Connection, Timetable } from './timetable.ts';

export function earliestArrival(
  timetable: Timetable, origin: string, destination: string, readyAt: number,
): Journey | null {
  const arrival = new Map([[origin, readyAt]]); // earliest known arrival per station
  const reachedBy = new Map<string, Connection>(); // the connection that gave that arrival
  const onBoard = new Set<string>(); // trains we can already be sitting on

  for (const c of timetable.connections()) {
    if (c.departs < readyAt) {
      continue;
    }
    const here = arrival.get(c.fromStation);
    let usable = false;
    if (onBoard.has(c.train)) {
      usable = true;
    } else if (here !== undefined) {
      // Starting at the origin needs no change time; any other station does.
      const change = reachedBy.has(c.fromStation) ? minChange(c.fromStation) : 0;
      usable = here + change <= c.departs;
    }
    if (!usable) {
      continue;
    }
    onBoard.add(c.train);
    if (c.arrives < (arrival.get(c.toStation) ?? 24 * 60)) {
      arrival.set(c.toStation, c.arrives);
      reachedBy.set(c.toStation, c);
    }
  }

  // Walk back from the destination. Nothing "reaches" the origin, so the walk ends there.
  const path: Connection[] = [];
  let step = reachedBy.get(destination);
  while (step) {
    path.unshift(step);
    step = reachedBy.get(step.fromStation);
  }
  return path.length > 0 ? Journey.fromConnections(path) : null;
}
