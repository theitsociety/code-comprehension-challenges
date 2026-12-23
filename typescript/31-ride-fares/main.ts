/** Three rides on a Friday night. */

import { money, renderReceipt } from './receipts.ts';
import { RideService } from './rides.ts';

function main(): void {
  const service = new RideService();
  const trips = [
    { rider: 'Ana', estKm: 6.0, estMinutes: 14, surge: 1.0, code: null, km: 6.4, minutes: 15 },
    { rider: 'Ben', estKm: 9.5, estMinutes: 22, surge: 1.5, code: 'welcome20', km: 9.8, minutes: 24 },
    { rider: 'Cem', estKm: 1.2, estMinutes: 4, surge: 1.0, code: 'NIGHTOWL', km: 1.3, minutes: 5 },
  ];
  for (const { rider, estKm, estMinutes, surge, code, km, minutes } of trips) {
    const ride = service.book(rider, estKm, estMinutes, surge, code);
    console.log(`${rider} books ${ride.id}: estimate ${money(ride.estimate.total)}`);
    const receipt = service.complete(ride.id, km, minutes);
    console.log(`${renderReceipt(receipt)}\n`);
  }
}

main();
