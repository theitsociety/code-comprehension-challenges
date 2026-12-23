/** Checkout: shipping quotes for four carts. */

import { Cart, type Item } from './cart.ts';
import type { Zone } from './rates.ts';
import { dollars, quote } from './shipping.ts';

const MUG: Item = { name: 'Mug', priceCents: 1450, weightKg: 0.4, warehouse: 'east' };
const TEE: Item = { name: 'T-shirt', priceCents: 2200, weightKg: 0.25, warehouse: 'east' };
const POSTER: Item = { name: 'Poster', priceCents: 1850, weightKg: 0.3, warehouse: 'west' };
const LAMP: Item = { name: 'Desk lamp', priceCents: 4799, weightKg: 2.8, warehouse: 'west' };

function checkout(customer: string, cart: Cart, zone: Zone): void {
  const q = quote(cart, zone);
  const subtotal = cart.subtotalCents();
  console.log(`${customer}: ${zone}, items ${dollars(subtotal)}, ${cart.weightKg().toFixed(2)} kg`);
  if (q.free) {
    console.log('  shipping free (orders from $50)');
  }
  for (const p of q.parcels) {
    const parcel = `parcel from ${p.warehouse.padEnd(5)} ${p.weightKg.toFixed(2)} kg`;
    console.log(`  ${parcel}  bracket up to ${p.bracketKg} kg  ${dollars(p.costCents).padStart(7)}`);
  }
  console.log(`  total ${dollars(subtotal + q.costCents)}`);
}

function main(): void {
  const noor = new Cart();
  noor.add(MUG, 2);
  noor.add(TEE, 2);
  checkout('Noor', noor, 'local');

  const eli = new Cart();
  eli.add(POSTER);
  checkout('Eli', eli, 'national');

  const hana = new Cart();
  hana.add(LAMP);
  hana.add(MUG);
  checkout('Hana', hana, 'international');

  const gus = new Cart();
  gus.add(MUG);
  gus.add(POSTER);
  checkout('Gus', gus, 'national');
}

main();
