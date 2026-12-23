/** Prices in cents. A topping costs more on a bigger pizza. */

export type Size = 'small' | 'medium' | 'large';

export const BASE_PRICE: Record<Size, number> = { small: 900, medium: 1200, large: 1500 };
export const TOPPING_PRICE: Record<Size, number> = { small: 100, medium: 150, large: 200 };
export const TOPPINGS = new Set(['mushrooms', 'olives', 'peppers', 'pepperoni', 'onions', 'pineapple', 'extra cheese']);
export const DRINK_PRICE = 250;

// Family deal: two or more large pizzas get 20% off the large pizzas.
export const FAMILY_MIN_LARGE = 2;
export const FAMILY_DISCOUNT = 0.2;
// Party deal: four or more pizzas get 15% off all the pizzas.
export const PARTY_MIN_PIZZAS = 4;
export const PARTY_DISCOUNT = 0.15;
