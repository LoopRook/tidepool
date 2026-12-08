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
  assert.deepEqual(parts.map((p) => p.name), ['grazers', 'hunters', 'algae']);
  for (const p of parts) {
    assert.equal(p.bars, 3, p.name);
    assert.ok(Math.abs(p.duration - 3 * 4 * 60 / 96) < 1e-9, p.name);
  }
});

test('a song\'s words read back as stanzas, each with the day it was written', () => {
  const abc = 'X:1\nK:Dm\n[V:1]\nD8 |]\nW:\nW:Day 11\nW:One line,\nW:Two line.\nW:\nW:Day 21\nW:Three.\n';
  const { verses, parts } = parseAbc(abc);
  assert.deepEqual(verses, [{ day: 11, lines: ['One line,', 'Two line.'] }, { day: 21, lines: ['Three.'] }]);
  assert.equal(parts[0].notes.length, 1);
});
