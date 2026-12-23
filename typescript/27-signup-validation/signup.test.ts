import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { AccountStore, signUp } from './accounts.ts';
import { passwordProblems, usernameProblems } from './rules.ts';

describe('rules', () => {
  test('a good username', () => {
    assert.deepEqual(usernameProblems('dana_k'), []);
  });

  test('username rules', () => {
    assert.equal(usernameProblems('9!').length, 3);
  });

  test('the password cannot contain the username', () => {
    assert.ok(passwordProblems('Dana2024xyz', 'dana').includes("Password can't contain your username."));
  });
});

describe('sign up', () => {
  test('the same name again is taken', () => {
    const store = new AccountStore();
    assert.ok(signUp(store, 'dana', 'dana@example.com', 'correcthorse9').ok);
    const second = signUp(store, 'dana', 'other@example.com', 'batterystaple1');
    assert.equal(second.ok, false);
    assert.deepEqual(second.messages, ['That username is already taken.']);
    assert.equal(store.all().length, 1);
  });
});
