/** Thursday evening at a charity auction. */

import { AuctionHouse } from './house.ts';

function main(): void {
  const house = new AuctionHouse();
  house.openLot('L1', 'Road bicycle', 50, 120);
  house.openLot('L2', 'Brass lamp', 20, 30);
  house.openLot('L3', 'Signed poster', 10, 200);

  const bids: [lot: string, bidder: string, amount: number][] = [
    ['L1', 'anna', 50],
    ['L1', 'ben', 60],
    ['L1', 'anna', 62],
    ['L1', 'anna', 130],
    ['L2', 'cara', 25],
    ['L2', 'dev', 35],
    ['L3', 'ben', 15],
  ];
  for (const [lot, bidder, amount] of bids) {
    house.bid(lot, bidder, amount);
  }
  for (const line of house.log) {
    console.log(line);
  }

  console.log('\nresults:');
  for (const { lot, title, winner, price, reserveMet } of house.closeAll()) {
    const outcome = reserveMet ? `sold to ${winner} for $${price}` : 'not sold (reserve not met)';
    console.log(`  ${lot} ${title.padEnd(14)} ${outcome}`);
  }
}

main();
