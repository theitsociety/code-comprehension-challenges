/** The marketplace's cut of each sale, by the seller's category. Amounts in cents. */

const RATES = { books: 0.08, electronics: 0.12, clothing: 0.15 };
export type Category = keyof typeof RATES;

export interface Seller {
  readonly id: string;
  readonly name: string;
  readonly category: Category;
}

export function commissionCents(amountCents: number, category: Category): number {
  return Math.round(amountCents * RATES[category]);
}
