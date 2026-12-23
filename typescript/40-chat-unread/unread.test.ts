import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { badgeFor, label } from './badges.ts';
import { ChatServer } from './chat.ts';
import type { Channel } from './models.ts';

describe('unread', () => {
  let server: ChatServer;
  let general: Channel;

  beforeEach(() => {
    server = new ChatServer();
    general = server.createChannel('C01', 'general', ['ana', 'ben']);
  });

  test('counts messages from others', () => {
    server.post('ben', '#general', 'hi');
    server.post('ben', '#general', 'anyone?');
    server.post('ana', '#general', 'here');
    assert.equal(label(badgeFor(server, 'ben', general)), '1');
    assert.equal(badgeFor(server, 'ana', general).unread, 0);
  });

  test('mentions win over counts', () => {
    server.post('ben', '#general', 'hi');
    server.post('ben', '#general', '@ana ping');
    assert.equal(label(badgeFor(server, 'ana', general)), '@1');
  });

  test('the read marker never moves back', () => {
    const first = server.post('ben', '#general', 'one');
    const second = server.post('ben', '#general', 'two');
    server.readState.markRead('ana', 'C01', second.id);
    server.readState.markRead('ana', 'C01', first.id);
    assert.equal(badgeFor(server, 'ana', general).unread, 0);
  });

  test('opening a channel returns its history', () => {
    server.post('ben', '#general', 'one');
    const history = server.openChannel('ana', 'general');
    assert.deepEqual(history.map((m) => m.text), ['one']);
  });
});
