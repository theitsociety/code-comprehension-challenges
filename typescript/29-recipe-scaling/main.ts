/** Planning a weekend: brunch for 8 on Saturday, a quiet breakfast for 2 on Sunday, soup on Sunday night. */

import { Recipe } from './recipes.ts';
import { shoppingList } from './shopping.ts';

function main(): void {
  const pancakes = new Recipe('Pancakes', 4, [
    { name: 'flour', quantity: 250, unit: 'g' },
    { name: 'milk', quantity: 2, unit: 'cup' },
    { name: 'eggs', quantity: 2, unit: 'pc' },
    { name: 'butter', quantity: 3, unit: 'tbsp' },
    { name: 'sugar', quantity: 1, unit: 'tbsp' },
  ]);
  const soup = new Recipe('Lentil soup', 6, [
    { name: 'red lentils', quantity: 0.5, unit: 'kg' },
    { name: 'onion', quantity: 2, unit: 'pc' },
    { name: 'butter', quantity: 2, unit: 'tbsp' },
    { name: 'stock', quantity: 1.5, unit: 'l' },
  ]);

  const plan = [
    { day: 'Saturday brunch', recipe: pancakes.scaled(8) },
    { day: 'Sunday breakfast', recipe: pancakes.scaled(2) },
    { day: 'Sunday dinner', recipe: soup.scaled(3) },
  ];
  for (const { day, recipe } of plan) {
    console.log(`== ${day}: ${recipe.card()}\n`);
  }

  console.log('== shopping list');
  for (const line of shoppingList(plan.map(({ recipe }) => recipe))) {
    console.log(`  ${line}`);
  }
}

main();
