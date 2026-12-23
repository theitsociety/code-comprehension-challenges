/** Token-bucket rate limiter, one bucket per API key. */

interface Bucket {
  tokens: number;
  lastRefill: number;
}

export class TokenBucketLimiter {
  readonly capacity: number;
  readonly refillPerSec: number;
  private buckets = new Map<string, Bucket>();

  constructor(capacity: number, refillPerSec: number) {
    this.capacity = capacity;
    this.refillPerSec = refillPerSec;
  }

  private bucketFor(key: string, now: number): Bucket {
    // A key we have never seen starts with a full bucket.
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = { tokens: this.capacity, lastRefill: now };
      this.buckets.set(key, bucket);
    }
    return bucket;
  }

  private refill(bucket: Bucket, now: number): void {
    const elapsed = now - bucket.lastRefill;
    if (elapsed <= 0) {
      return;
    }
    bucket.tokens = bucket.tokens + elapsed * this.refillPerSec;
    bucket.lastRefill = now;
  }

  allow(key: string, now: number): boolean {
    const bucket = this.bucketFor(key, now);
    this.refill(bucket, now);
    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      return true;
    }
    return false;
  }

  remaining(key: string): number {
    const bucket = this.buckets.get(key);
    return bucket ? Math.floor(bucket.tokens) : this.capacity;
  }
}
