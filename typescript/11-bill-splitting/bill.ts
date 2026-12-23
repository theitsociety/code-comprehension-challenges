/** A restaurant bill: the dishes, who shared each one, tax, tip and who paid. */

export interface Dish {
  name: string;
  price: number;
  sharedBy: string[];
}

export function roundToCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function sum(amounts: Iterable<number>): number {
  return [...amounts].reduce((total, amount) => total + amount, 0);
}

export class Bill {
  readonly dishes: Dish[];
  readonly taxRate: number; // e.g. 0.0875 for 8.75%
  readonly tipRate: number; // tip is on the food, before tax
  readonly paidBy: string;

  constructor(dishes: Dish[], taxRate: number, tipRate: number, paidBy: string) {
    this.dishes = dishes;
    this.taxRate = taxRate;
    this.tipRate = tipRate;
    this.paidBy = paidBy;
  }

  subtotal(): number {
    return sum(this.dishes.map((dish) => dish.price));
  }

  tax(): number {
    return roundToCents(this.subtotal() * this.taxRate);
  }

  tip(): number {
    return roundToCents(this.subtotal() * this.tipRate);
  }

  /** What was actually charged to the card. */
  total(): number {
    return roundToCents(this.subtotal() + this.tax() + this.tip());
  }

  people(): string[] {
    return [...new Set(this.dishes.flatMap((dish) => dish.sharedBy))];
  }
}
