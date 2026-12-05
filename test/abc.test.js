import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAbc } from '../song/abc.js';
import { compose } from '../song/song.js';

test('pitches, octaves, rests, the key\'s flats and lengths', () => {
  const abc = 'X:1\nT:t\nL:1/8\nQ:1/4=120\nK:Dm\n[V:1]\nD2 d c\' z4 B, | "^hello"A,,8 |]\n';
  const { parts, title } = parseAbc(abc);
  assert.equal(title, 't');
  const n = parts[0].notes;
  assert.deepEqual(n.map((x) => x.midi), [62, 74, 84, null, 58, 45]);
  assert.equal(n[0].len, 0.5);        // two eighths at 120 crotchets a minute
  assert.equal(n[4].bar, 0);
  assert.equal(n[5].bar, 1);
  assert.equal(n[5].label, 'hello');
  assert.equal(n[4].label, null);
});

test('a Tidesong reads back with both voices the same length, one bar per day', () => {
  const { parts } = parseAbc(compose(3, 3));
  assert.equal(parts.length, 2);
  assert.equal(parts[0].bars, 3);
  assert.equal(parts[1].bars, 3);
  assert.ok(Math.abs(parts[0].duration - parts[1].duration) < 1e-9);
  assert.ok(Math.abs(parts[0].duration - 3 * 4 * 60 / 96) < 1e-9);
});
