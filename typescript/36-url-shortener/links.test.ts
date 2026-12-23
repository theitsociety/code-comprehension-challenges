import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { AliasTaken, LinkNotFound, LinkStore } from './links.ts';

const NOW = '2026-03-02T09:00';

describe('link store', () => {
  let store = new LinkStore();

  beforeEach(() => {
    store = new LinkStore();
  });

  test('generated codes are unique', () => {
    const a = store.shorten('https://a.example', NOW);
    const b = store.shorten('https://b.example', NOW);
    assert.notEqual(a.code, b.code);
  });

  test('resolve is case-insensitive and counts clicks', () => {
    store.shorten('https://a.example', NOW, { alias: 'promo' });
    assert.equal(store.resolve('PROMO', NOW), 'https://a.example');
    assert.equal(store.resolve('promo', NOW), 'https://a.example');
    assert.equal(store.allLinks()[0].clicks, 2);
  });

  test('an alias cannot be reused', () => {
    store.shorten('https://a.example', NOW, { alias: 'promo' });
    assert.throws(() => store.shorten('https://b.example', NOW, { alias: 'promo' }), AliasTaken);
  });

  test('a link stops working when it expires', () => {
    store.shorten('https://a.example', NOW, { alias: 'promo', expires: '2026-03-03T00:00' });
    assert.throws(() => store.resolve('promo', '2026-03-03T00:00'), LinkNotFound);
  });
});
