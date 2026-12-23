import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { LRUCache } from './cache.ts';

describe('LRU cache', () => {
  test('hit and miss', () => {
    const cache = new LRUCache(2, 10, () => 0);
    assert.equal(cache.get('a'), undefined);
    cache.put('a', 1);
    assert.equal(cache.get('a'), 1);
    assert.deepEqual([cache.hits, cache.misses], [1, 1]);
  });

  test('entries expire', () => {
    let now = 0;
    const cache = new LRUCache(2, 10, () => now);
    cache.put('a', 1);
    now = 10;
    assert.equal(cache.get('a'), undefined);
  });

  test('evicts the least recently used', () => {
    const cache = new LRUCache(2, 10, () => 0);
    cache.put('a', 1);
    cache.put('b', 2);
    cache.get('a');
    cache.put('c', 3);
    assert.equal(cache.get('b'), undefined);
    assert.equal(cache.get('a'), 1);
  });
});
