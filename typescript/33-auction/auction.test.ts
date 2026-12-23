import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Auction, BidRejected } from './auction.ts';
import { AuctionHouse } from './house.ts';
import { minIncrement } from './increments.ts';

describe('increments', () => {
  test('steps', () => {
    assert.deepEqual([10, 100, 650, 5_000].map(minIncrement), [5, 10, 25, 50]);
  });
});

describe('auction', () => {
  test('a restored auction continues from the high bid', () => {
    const saved = [{ bidder: 'anna', amount: 50 }, { bidder: 'ben', amount: 60 }];
    const auction = new Auction('L1', 'Bike', 50, 120, saved);
    assert.equal(auction.minimumBid(), 65);
    assert.throws(() => auction.place('anna', 62), BidRejected);
  });

  test('reserve not met', () => {
    const auction = new Auction('L1', 'Bike', 50, 120, [{ bidder: 'anna', amount: 100 }]);
    assert.equal(auction.close().reserveMet, false);
  });

  test('a closed lot rejects bids', () => {
    const auction = new Auction('L1', 'Bike', 50, 120, []);
    auction.close();
    assert.throws(() => auction.place('anna', 500), BidRejected);
  });
});

describe('house', () => {
  test('the highest bid wins', () => {
    const house = new AuctionHouse();
    house.openLot('L1', 'Bike', 50, 120);
    house.bid('L1', 'anna', 50);
    house.bid('L1', 'ben', 130);
    const [result] = house.closeAll();
    assert.equal(result.winner, 'ben');
    assert.equal(result.price, 130);
  });
});
