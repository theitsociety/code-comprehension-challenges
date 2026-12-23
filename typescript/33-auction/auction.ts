/** One lot's auction: bids, the minimum next bid, and closing. */

import { minIncrement } from './increments.ts';

export class BidRejected extends Error {}

export interface Bid {
  readonly bidder: string;
  readonly amount: number;
}

export interface Result {
  readonly lot: string;
  readonly title: string;
  readonly winner: string | null;
  readonly price: number | null;
  readonly reserveMet: boolean;
}

const NO_BIDS: Bid[] = [];

export class Auction {
  readonly lot: string;
  readonly title: string;
  readonly startPrice: number;
  readonly reserve: number;
  readonly bids: Bid[];
  private open = true;

  /** `bids` is for restoring an auction that was saved while it was running. */
  constructor(lot: string, title: string, startPrice: number, reserve: number, bids: Bid[] = NO_BIDS) {
    this.lot = lot;
    this.title = title;
    this.startPrice = startPrice;
    this.reserve = reserve;
    this.bids = bids;
  }

  get highBid(): Bid | undefined {
    return this.bids.at(-1);
  }

  minimumBid(): number {
    const high = this.highBid;
    if (!high) {
      return this.startPrice;
    }
    return high.amount + minIncrement(high.amount);
  }

  place(bidder: string, amount: number): void {
    if (!this.open) {
      throw new BidRejected(`lot ${this.lot} is closed`);
    }
    if (amount < this.minimumBid()) {
      throw new BidRejected(`minimum bid is $${this.minimumBid()}`);
    }
    this.bids.push({ bidder, amount });
  }

  close(): Result {
    this.open = false;
    const { lot, title, highBid: high } = this;
    if (!high || high.amount < this.reserve) {
      return { lot, title, winner: null, price: null, reserveMet: false };
    }
    return { lot, title, winner: high.bidder, price: high.amount, reserveMet: true };
  }
}
