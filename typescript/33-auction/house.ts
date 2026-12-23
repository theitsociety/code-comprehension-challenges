/** The auction house: opens lots, routes bids to them and closes the evening. */

import { Auction, BidRejected, type Result } from './auction.ts';

export class AuctionHouse {
  readonly log: string[] = [];
  private readonly lots = new Map<string, Auction>();

  openLot(lot: string, title: string, startPrice: number, reserve: number): Auction {
    const auction = new Auction(lot, title, startPrice, reserve);
    this.lots.set(lot, auction);
    return auction;
  }

  bid(lot: string, bidder: string, amount: number): boolean {
    const auction = this.lots.get(lot);
    if (!auction) {
      throw new Error(`no such lot: ${lot}`);
    }
    const entry = `${bidder.padEnd(6)} $${String(amount).padEnd(5)} on ${auction.title.padEnd(14)}`;
    try {
      auction.place(bidder, amount);
    } catch (e) {
      if (!(e instanceof BidRejected)) {
        throw e;
      }
      this.log.push(`${entry} rejected: ${e.message}`);
      return false;
    }
    this.log.push(`${entry} accepted`);
    return true;
  }

  closeAll(): Result[] {
    return [...this.lots.values()].map((auction) => auction.close());
  }
}
