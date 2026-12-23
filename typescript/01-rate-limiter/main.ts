/** Replays a traffic sample through the gateway and prints what happened. */

import { Gateway } from './gateway.ts';
import { sampleTraffic } from './traffic.ts';

function main(): void {
  const gateway = new Gateway();
  for (const { at, apiKey, path } of sampleTraffic()) {
    const status = gateway.handle(apiKey, path, at);
    console.log(`t=${at.toFixed(2).padStart(6)}  ${apiKey.padEnd(6)} ${path.padEnd(9)} -> ${status}`);
  }

  console.log('\nkey     allowed  rejected');
  for (const { key, allowed, rejected } of gateway.stats.summary()) {
    console.log(`${key.padEnd(7)} ${String(allowed).padStart(7)}  ${String(rejected).padStart(8)}`);
  }
}

main();
