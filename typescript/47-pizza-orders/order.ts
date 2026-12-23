/** Pizzas and orders as the till builds them, item by item. */

import { BASE_PRICE, type Size, TOPPING_PRICE, TOPPINGS } from './menu.ts';

export class Pizza {
  readonly size: Size;
  private toppings: string[] = [];

  constructor(size: Size, toppings: string[] = []) {
    this.size = size;
    for (const topping of toppings) {
      this.add(topping);
    }
  }

  add(topping: string): void {
    if (!TOPPINGS.has(topping)) {
      throw new Error(`unknown topping '${topping}'`);
    }
    this.toppings.push(topping);
  }

  price(): number {
    return BASE_PRICE[this.size] + TOPPING_PRICE[this.size] * this.toppings.length;
  }

  describe(): string {
    const extras = this.toppings.length > 0 ? this.toppings.join(', ') : 'plain margherita';
    return `${this.size} pizza (${extras})`;
  }
}

export class Order {
  readonly customer: string;
  readonly pizzas: Pizza[] = [];
  drinks = 0;

  constructor(customer: string) {
    this.customer = customer;
  }

  addPizza(pizza: Pizza): Pizza {
    this.pizzas.push(pizza);
    return pizza;
  }
}
