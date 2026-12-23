/** Recipes and scaling them to a different number of servings. */

import { pretty, toBase, type Unit } from './units.ts';

export interface Ingredient {
  name: string;
  quantity: number;
  unit: Unit;
}

export function ingredientLine(item: Ingredient): string {
  return `${pretty(...toBase(item.quantity, item.unit)).padStart(8)}  ${item.name}`;
}

export class Recipe {
  readonly name: string;
  readonly servings: number;
  readonly ingredients: Ingredient[];

  constructor(name: string, servings: number, ingredients: Ingredient[]) {
    this.name = name;
    this.servings = servings;
    this.ingredients = ingredients;
  }

  /** The same recipe for `servings` people. The original recipe is left as it is. */
  scaled(servings: number): Recipe {
    const factor = servings / this.servings;
    const ingredients = [...this.ingredients];
    for (const item of ingredients) {
      item.quantity *= factor;
    }
    return new Recipe(this.name, servings, ingredients);
  }

  card(): string {
    const lines = this.ingredients.map((item) => `  ${ingredientLine(item)}`);
    return [`${this.name} (serves ${this.servings})`, ...lines].join('\n');
  }
}
