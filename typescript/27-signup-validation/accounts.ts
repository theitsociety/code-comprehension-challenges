/** Accounts and the sign-up flow. Usernames are case-insensitive: "Alice" and "alice" are the same account. */

import { passwordProblems, usernameProblems } from './rules.ts';

export interface Account {
  username: string; // as the user typed it, for display
  email: string;
  passwordHash: string;
}

export interface SignupResult {
  ok: boolean;
  messages: string[];
}

export class AccountStore {
  private accounts = new Map<string, Account>(); // key: lower-case username

  isTaken(username: string): boolean {
    return this.accounts.has(username);
  }

  add(account: Account): void {
    this.accounts.set(account.username.toLowerCase(), account);
  }

  all(): Account[] {
    return [...this.accounts.values()];
  }
}

/** A short, stable hash (FNV-1a), good enough for this demo. */
export function hashPassword(password: string): string {
  let hash = 0x811c9dc5;
  for (const char of password) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function signUp(store: AccountStore, rawUsername: string, email: string, password: string): SignupResult {
  const username = rawUsername.trim();
  const messages = [...usernameProblems(username), ...passwordProblems(password, username)];
  if (!email.includes('@')) {
    messages.push('Please enter a valid email address.');
  }
  if (messages.length === 0 && store.isTaken(username)) {
    messages.push('That username is already taken.');
  }
  if (messages.length > 0) {
    return { ok: false, messages };
  }
  store.add({ username, email, passwordHash: hashPassword(password) });
  return { ok: true, messages: [`Welcome, ${username}!`] };
}
