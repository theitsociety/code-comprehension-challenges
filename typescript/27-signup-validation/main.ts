/** Replays a morning of sign-ups for a small community site. */

import { AccountStore, signUp } from './accounts.ts';

function main(): void {
  const store = new AccountStore();
  const attempts: [username: string, email: string, password: string][] = [
    ['alice', 'alice@example.com', 'sunflower42'],
    ['bo', 'bo@example.com', 'short1'],
    ['9lives', 'cats.example.com', 'catsandcats'],
    ['charlie_d', 'charlie@example.com', 'charlie_d2024'],
    ['charlie_d', 'charlie@example.com', 'pianoforte77'],
    ['dana', 'dana@example.com', 'correcthorse9'],
    ['Alice', 'mallory@example.net', 'letmein12345'],
    ['alice', 'alice2@example.com', 'anotherpass8'],
  ];
  for (const [username, email, password] of attempts) {
    const result = signUp(store, username, email, password);
    const status = result.ok ? 'OK  ' : 'FAIL';
    console.log(`${status} ${`'${username}'`.padEnd(12)} ${result.messages.join(' ')}`);
  }

  console.log('\naccounts:');
  for (const account of store.all()) {
    console.log(`  ${account.username.padEnd(10)} ${account.email.padEnd(22)} ${account.passwordHash}`);
  }
}

main();
