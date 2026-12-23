/** Passengers on a flight and their frequent-flyer status. */

export type Cabin = 'business' | 'economy';
export type Status = 'platinum' | 'gold' | 'silver' | 'none';

const STATUS_RANK: Record<Status, number> = { platinum: 3, gold: 2, silver: 1, none: 0 };

export class Passenger {
  readonly name: string;
  readonly bookedCabin: Cabin;
  readonly status: Status;
  cabin: Cabin; // where they actually sit; may change by upgrade
  seat = ''; // set at check-in, may change by upgrade
  checkedInSeq = -1; // 0, 1, 2... in check-in order

  constructor(name: string, bookedCabin: Cabin, status: Status = 'none') {
    this.name = name;
    this.bookedCabin = bookedCabin;
    this.status = status;
    this.cabin = bookedCabin;
  }

  get statusRank(): number {
    return STATUS_RANK[this.status];
  }
}
