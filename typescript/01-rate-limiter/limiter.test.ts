import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { TokenBucketLimiter } from './limiter.ts';

describe('token bucket', () => {
  test('allows a burst up to capacity', () => {
    const limiter = new TokenBucketLimiter(5, 1);
    const results = Array.from({ length: 7 }, () => limiter.allow('k', 0));
    assert.deepEqual(results, [true, true, true, true, true, false, false]);
  });

  test('refills over time', () => {
    const limiter = new TokenBucketLimiter(5, 1);
    for (let i = 0; i < 5; i++) {
      limiter.allow('k', 0);
    }
    assert.equal(limiter.allow('k', 0.5), false);
    assert.equal(limiter.allow('k', 1.5), true);
  });

  test('keys are independent', () => {
    const limiter = new TokenBucketLimiter(1, 1);
    assert.equal(limiter.allow('a', 0), true);
    assert.equal(limiter.allow('b', 0), true);
    assert.equal(limiter.allow('a', 0), false);
  });
});
