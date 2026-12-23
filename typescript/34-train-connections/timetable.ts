/**
 * The timetable, stored as connections: one train going from one station to the next stop.
 * Times are minutes after midnight.
 */

export interface Connection {
  readonly train: string;
  readonly fromStation: string;
  readonly toStation: string;
  readonly departs: number;
  readonly arrives: number;
}

export type Stop = [station: string, arrives: string | null, departs: string | null];

export function parseTime(text: string): number {
  const [hours, minutes] = text.split(':').map(Number);
  return hours * 60 + minutes;
}

export function formatTime(minutes: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

export class Timetable {
  private readonly byTrain = new Map<string, Connection[]>();
  private sorted: Connection[] | null = null;

  /** `stops` are in order; the first stop has no arrival, the last no departure. */
  addTrain(train: string, stops: Stop[]): void {
    const connections: Connection[] = [];
    for (let i = 1; i < stops.length; i++) {
      const [fromStation, , departs] = stops[i - 1];
      const [toStation, arrives] = stops[i];
      if (!departs || !arrives) {
        throw new Error(`${train}: missing time between ${fromStation} and ${toStation}`);
      }
      connections.push({ train, fromStation, toStation, departs: parseTime(departs), arrives: parseTime(arrives) });
    }
    this.byTrain.set(train, connections);
    this.sorted = null;
  }

  cancel(train: string): boolean {
    return this.byTrain.delete(train);
  }

  trains(): string[] {
    return [...this.byTrain.keys()].sort();
  }

  /** Every connection, ordered by departure time: the order the planner scans them in. */
  connections(): Connection[] {
    if (!this.sorted) {
      const everything = [...this.byTrain.values()].flat();
      this.sorted = everything.sort((a, b) => a.departs - b.departs || a.arrives - b.arrives);
    }
    return this.sorted;
  }
}
