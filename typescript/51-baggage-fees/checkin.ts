/** The check-in desk: weighs bags, charges fees, prints tags. */

import type { Passenger } from './booking.ts';
import { ALLOWANCES } from './fares.ts';
import { bagFee } from './fees.ts';

export interface BagTag {
  passenger: Passenger;
  bagNumber: number;
  weightKg: number;
  fee: number;
  reasons: string[];
}

export class CheckInDesk {
  private bagsChecked = new Map<string, number>();
  readonly tags: BagTag[] = [];

  checkBag(passenger: Passenger, weightKg: number): BagTag {
    const allowance = ALLOWANCES[passenger.fareClass];
    const bagNumber = (this.bagsChecked.get(passenger.bookingRef) ?? 0) + 1;
    const { fee, reasons } = bagFee(allowance, bagNumber, weightKg); // throws BagRejected before anything is counted
    this.bagsChecked.set(passenger.bookingRef, bagNumber);
    const tag: BagTag = { passenger, bagNumber, weightKg, fee, reasons };
    this.tags.push(tag);
    return tag;
  }

  totalFees(): number {
    return this.tags.reduce((sum, tag) => sum + tag.fee, 0);
  }
}
