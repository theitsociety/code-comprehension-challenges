/** Friday evening rush: orders come in, couriers deliver them, freed couriers take waiting orders. */

import { Dispatcher } from './dispatch.ts';
import { Courier, type Order, type Restaurant } from './models.ts';

const ROMA: Restaurant = { name: 'Pizza Roma', location: [1, 0], prepMinutes: 15 };
const KAI: Restaurant = { name: 'Sushi Kai', location: [2, 2], prepMinutes: 20 };
const TACO: Restaurant = { name: 'Taco Loco', location: [5, 4], prepMinutes: 10 };

interface RushEvent {
  time: number;
  kind: 'placed' | 'delivered';
  order: Order;
}

/** '18:05' -> 1085, minutes since midnight. */
function at(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** 1085 -> '18:05' */
function clock(time: number): string {
  return [Math.floor(time / 60), time % 60].map((n) => String(n).padStart(2, '0')).join(':');
}

function main(): void {
  const dispatcher = new Dispatcher([
    new Courier('Ana', [0, 0]), new Courier('Ben', [3, 2]), new Courier('Cem', [5, 5]),
  ]);
  const orders: Order[] = [
    { id: 1, customer: 'Lena', restaurant: ROMA, address: [3, 1], placedAt: at('18:00') },
    { id: 2, customer: 'Max', restaurant: TACO, address: [6, 6], placedAt: at('18:02') },
    { id: 3, customer: 'Lena', restaurant: KAI, address: [3, 1], placedAt: at('18:05') },
    { id: 4, customer: 'Noor', restaurant: ROMA, address: [0, 3], placedAt: at('18:10') },
    { id: 5, customer: 'Omar', restaurant: KAI, address: [1, 4], placedAt: at('18:30') },
  ];
  const events: RushEvent[] = orders.map((order) => ({ time: order.placedAt, kind: 'placed', order }));

  let event = events.shift();
  while (event) {
    const { time: now, kind, order } = event;
    if (kind === 'placed') {
      console.log(`${clock(now)}  #${order.id} ${order.customer} orders from ${order.restaurant.name}`);
    } else {
      console.log(`${clock(now)}  #${order.id} delivered to ${order.customer} by ${order.courier}`);
    }
    const assigned = kind === 'placed' ? dispatcher.place(order, now) : dispatcher.delivered(order, now);
    for (const a of assigned) {
      console.log(`        #${a.id} -> ${a.courier}, pickup ${clock(a.pickupAt)}, ETA ${clock(a.eta)}`);
      events.push({ time: a.eta, kind: 'delivered', order: a });
    }
    if (kind === 'placed' && !order.courier) {
      console.log(`        #${order.id} waits for a courier`);
    }
    events.sort((a, b) => a.time - b.time || a.order.id - b.order.id);
    event = events.shift();
  }

  console.log('\nEnd of the rush:');
  for (const courier of dispatcher.couriers) {
    const state = courier.free ? 'free' : `busy with #${courier.currentOrder}`;
    console.log(`  ${courier.name}: ${state}, at (${courier.location.join(', ')})`);
  }
  const undelivered = orders.filter((o) => o.deliveredAt === undefined).map((o) => o.id);
  console.log(`  orders not delivered: ${undelivered.join(', ') || 'none'}`);
}

main();
