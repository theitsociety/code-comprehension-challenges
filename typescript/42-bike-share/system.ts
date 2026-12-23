/** The bike-share system: stations plus the rides in progress. */

import { fareCents } from './pricing.ts';
import { billedMinutes, type Ride } from './rentals.ts';
import type { Station } from './stations.ts';

export class BikeShare {
  readonly stations: Map<string, Station>;
  readonly active = new Map<string, Ride>(); // key: rider
  readonly finished: Ride[] = [];

  constructor(stations: Station[]) {
    this.stations = new Map(stations.map((station) => [station.name, station]));
  }

  rent(rider: string, stationName: string, at: Date, member = false): Ride {
    if (this.active.has(rider)) {
      throw new Error(`${rider} already has a bike`);
    }
    const bike = this.station(stationName).takeBike();
    const ride: Ride = { rider, bike, member, startStation: stationName, startedAt: at };
    this.active.set(rider, ride);
    return ride;
  }

  /** Docks the rider's bike. Throws StationFull and keeps the ride going if there's no free dock. */
  giveBack(rider: string, stationName: string, at: Date): Ride {
    const ride = this.active.get(rider);
    if (!ride) {
      throw new Error(`${rider} has no bike`);
    }
    this.station(stationName).dock(ride.bike);
    this.active.delete(rider);
    ride.endStation = stationName;
    ride.endedAt = at;
    ride.fareCents = fareCents(billedMinutes(ride), ride.member);
    this.finished.push(ride);
    return ride;
  }

  private station(name: string): Station {
    const station = this.stations.get(name);
    if (!station) {
      throw new Error(`no station ${name}`);
    }
    return station;
  }
}
