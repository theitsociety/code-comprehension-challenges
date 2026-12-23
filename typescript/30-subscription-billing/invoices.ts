/** Invoices and how they are printed. Amounts are in cents. */

export interface InvoiceLine {
  description: string;
  amount: number; // negative for credits
}

export interface Invoice {
  number: string;
  customer: string;
  issued: string;
  lines: InvoiceLine[];
}

export function invoiceTotal(invoice: Invoice): number {
  return invoice.lines.reduce((sum, line) => sum + line.amount, 0);
}

export function renderInvoice(invoice: Invoice): string {
  const row = (label: string, cents: number) => `  ${label.padEnd(46)} ${money(cents).padStart(9)}`;
  return [
    `Invoice ${invoice.number} for ${invoice.customer}, ${invoice.issued}`,
    ...invoice.lines.map((line) => row(line.description, line.amount)),
    row('Total', invoiceTotal(invoice)),
  ].join('\n');
}

function money(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const dollars = (Math.abs(cents) / 100).toLocaleString('en-US', { minimumFractionDigits: 2 });
  return `${sign}$${dollars}`;
}
