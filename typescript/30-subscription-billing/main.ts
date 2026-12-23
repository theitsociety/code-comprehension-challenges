/** March and April 2027 for three customers. */

import { BillingService } from './billing.ts';
import { renderInvoice } from './invoices.ts';

function main(): void {
  const billing = new BillingService();
  billing.subscribe('Acme Bakery', 'basic');
  billing.subscribe('Bolt Logistics', 'team');
  billing.subscribe('Cleo Studio', 'pro');

  for (const invoice of billing.runBilling('2027-03-01')) {
    console.log(`${renderInvoice(invoice)}\n`);
  }

  billing.changePlan('Acme Bakery', 'pro', '2027-03-16'); // upgrade mid-month
  billing.changePlan('Bolt Logistics', 'pro', '2027-03-31'); // downgrade on the last day
  billing.changePlan('Cleo Studio', 'pro', '2027-03-20'); // same plan: nothing to do

  for (const invoice of billing.runBilling('2027-04-01')) {
    console.log(`${renderInvoice(invoice)}\n`);
  }
}

main();
