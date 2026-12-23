import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Recipe } from './recipes.ts';
import { shoppingList } from './shopping.ts';
import { pretty, toBase } from './units.ts';

describe('units', () => {
  test('toBase', () => {
    assert.deepEqual(toBase(2, 'tbsp'), [30, 'ml']);
    assert.deepEqual(toBase(1.5, 'kg'), [1500, 'g']);
  });

  test('pretty', () => {
    assert.equal(pretty(1500, 'ml'), '1.5 l');
    assert.equal(pretty(62.5, 'g'), '62.5 g');
  });
});

describe('recipes', () => {
  test('scaled doubles the quantities', () => {
    const recipe = new Recipe('Toast', 2, [
      { name: 'bread', quantity: 4, unit: 'pc' },
      { name: 'butter', quantity: 1, unit: 'tbsp' },
    ]);
    const bigger = recipe.scaled(4);
    assert.equal(bigger.servings, 4);
    assert.deepEqual(bigger.ingredients.map((i) => i.quantity), [8, 2]);
  });

  test('the shopping list adds up across units', () => {
    const a = new Recipe('A', 1, [{ name: 'Milk', quantity: 1, unit: 'cup' }]);
    const b = new Recipe('B', 1, [{ name: 'milk', quantity: 0.5, unit: 'l' }]);
    assert.deepEqual(shoppingList([a, b]), ['  740 ml  milk']);
  });
});
