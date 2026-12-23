import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { Playlist } from './playlist.ts';
import { formatDuration, parseDuration } from './songs.ts';

describe('playlist', () => {
  let playlist: Playlist;

  beforeEach(() => {
    playlist = new Playlist('test');
    playlist.add('One', 'A', '3:00');
    playlist.add('Two', 'B', '4:30');
    playlist.add('Three', 'C', '2:45');
  });

  test('durations', () => {
    assert.equal(parseDuration('3:45'), 225);
    assert.equal(formatDuration(3725), '1:02:05');
    assert.equal(playlist.totalDuration(), '10:15');
  });

  test('shuffle keeps every song once', () => {
    const shuffled = playlist.shuffled(1);
    assert.equal(shuffled.length, 3);
    assert.deepEqual(new Set(shuffled), new Set(playlist.songs));
  });

  test('same seed, same order', () => {
    assert.deepEqual(playlist.shuffled(3), playlist.shuffled(3));
  });

  test('one artist only still plays everything', () => {
    const solo = new Playlist('solo');
    solo.add('X', 'A', '1:00');
    solo.add('Y', 'A', '1:00');
    assert.equal(solo.shuffled(1).length, 2);
  });
});
