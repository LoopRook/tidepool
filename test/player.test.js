import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseAbc } from '../song/abc.js';
import { makePlayer, noteList, AHEAD } from '../song/player.js';

const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime(v) { assert.ok(v > 0); } });
function fakeContext() {
  const ctx = { currentTime: 0, starts: [], destination: {}, resume() {}, close() {} };
  const node = (extra) => () => ({ connect: (n) => n, disconnect() {}, ...extra() });
  ctx.createGain = node(() => ({ gain: param() }));
  ctx.createDelay = node(() => ({ delayTime: param() }));
  ctx.createBiquadFilter = node(() => ({ frequency: param() }));
  ctx.createOscillator = node(() => ({ frequency: param(), detune: param(), start: (t) => ctx.starts.push(t), stop() {} }));
  return ctx;
}
const song = parseAbc(readFileSync(new URL('../songs/seed-1.abc', import.meta.url), 'utf8'));

test('the player hands over only the next few seconds, however long the song', () => {
  const ctx = fakeContext();
  const p = makePlayer(song, () => ctx);
  p.play();
  const total = noteList(song).length;
  assert.ok(total > 600);
  assert.ok(p.scheduled > 0 && p.scheduled < 30, `${p.scheduled} notes at the start`);
  assert.ok(Math.max(...ctx.starts) < AHEAD + 1);
  p.stop();
});

test('by the end every note has been played once, none of them late', () => {
  const ctx = fakeContext();
  const p = makePlayer(song, () => ctx);
  p.play();
  const total = noteList(song).length;
  for (; ctx.currentTime < p.duration + 1; ctx.currentTime += 1) { // a hidden tab: one top-up a second
    const before = ctx.starts.length;
    p.topUp();
    for (const t of ctx.starts.slice(before)) assert.ok(t > ctx.currentTime);
  }
  assert.equal(p.scheduled, total);
  assert.equal(ctx.starts.length, total * 2); // two oscillators each
  p.stop();
  assert.equal(p.playing, false);
});
