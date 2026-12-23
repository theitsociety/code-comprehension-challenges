/** Docking stations. Each dock holds one bike. */

export class NoBikes extends Error {}

export class StationFull extends Error {}

export class Station {
  readonly name: string;
  readonly capacity: number;
  readonly bikes: string[];

  constructor(name: string, capacity: number, bikes: string[] = []) {
    this.name = name;
    this.capacity = capacity;
    this.bikes = [...bikes];
  }

  freeDocks(): number {
    return this.capacity - this.bikes.length;
  }

  takeBike(): string {
    const bike = this.bikes.shift();
    if (bike === undefined) {
      throw new NoBikes(this.name);
    }
    return bike;
  }

  dock(bike: string): void {
    if (this.freeDocks() <= 0) {
      throw new StationFull(this.name);
    }
    this.bikes.push(bike);
  }
}
