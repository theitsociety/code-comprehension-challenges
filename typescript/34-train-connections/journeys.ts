/** A journey is a list of legs: one leg per train you sit on. */

import { stationName } from './stations.ts';
import { formatTime, type Connection } from './timetable.ts';

export interface Leg {
  readonly train: string;
  readonly board: string;
  readonly alight: string;
  readonly departs: number;
  readonly arrives: number;
}

export class Journey {
  readonly legs: Leg[];

  constructor(legs: Leg[]) {
    this.legs = legs;
  }

  /** Joins consecutive connections of the same train into one leg. */
  static fromConnections(connections: Connection[]): Journey {
    const legs: Leg[] = [];
    for (const { train, fromStation, toStation, departs, arrives } of connections) {
      const last = legs.at(-1);
      if (last?.train === train) {
        legs[legs.length - 1] = { ...last, alight: toStation, arrives };
      } else {
        legs.push({ train, board: fromStation, alight: toStation, departs, arrives });
      }
    }
    return new Journey(legs);
  }

  get arrives(): number {
    return this.legs[this.legs.length - 1].arrives;
  }

  render(): string {
    const first = this.legs[0];
    const last = this.legs[this.legs.length - 1];
    const changes = this.legs.length - 1;
    const from = `${stationName(first.board)} ${formatTime(first.departs)}`;
    const to = `${stationName(last.alight)} ${formatTime(last.arrives)}`;
    const out = [`${from} -> ${to}, ${changes} change${changes === 1 ? '' : 's'}`];
    for (const leg of this.legs) {
      const board = `${stationName(leg.board).padEnd(12)} ${formatTime(leg.departs)}`;
      const alight = `${stationName(leg.alight).padEnd(12)} ${formatTime(leg.arrives)}`;
      out.push(`  ${leg.train.padEnd(7)} ${board} -> ${alight}`);
    }
    return out.join('\n');
  }
}
