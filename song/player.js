// Plays a parsed Tidesong (song/abc.js) through Web Audio.
//
// Notes are handed to the browser a few seconds ahead, never all at once. The first version
// scheduled a whole song up front: thousands of oscillators, and the audio engine fell behind.
// Measured 18 Dec 2026: seed 5 played at about 0.4x speed and seed 1 at 0.23x. (the third)

export const AHEAD = 3;        // seconds of music handed over in advance
const EVERY = 250;             // ms between top-ups; hidden tabs slow timers to about 1 s
const LEAD = 0.15;             // a breath before the first note
export const TAIL = 2;         // seconds for the last notes and the echo to fade

// A plucked string: triangle body, a quiet octave shimmer, fast attack, long fall.
function pluck(ctx, out, midi, at, len, loud, bright) {
  const f = 440 * 2 ** ((midi - 69) / 12);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(loud, at + 0.01);
  env.gain.exponentialRampToValueAtTime(loud * 0.35, at + Math.min(len, 0.6));
  env.gain.exponentialRampToValueAtTime(0.0001, at + len + 1.2);
  env.connect(out);
  let o;
  for (const [type, mult, amt] of [['triangle', 1, 1], ['sine', 2, bright]]) {
    o = ctx.createOscillator();
    const a = ctx.createGain();
    o.type = type; o.frequency.value = f * mult; a.gain.value = amt;
    o.connect(a).connect(env);
    o.start(at); o.stop(at + len + 1.3);
  }
  o.onended = () => env.disconnect();
}

// The algae: a slow swell of two slightly detuned sines, under everything.
function swell(ctx, out, midi, at, len) {
  const f = 440 * 2 ** ((midi - 69) / 12);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(0.06, at + len * 0.5);
  env.gain.linearRampToValueAtTime(0, at + len * 1.15);
  env.connect(out);
  let o;
  for (const d of [-3, 3]) {
    o = ctx.createOscillator();
    o.frequency.value = f; o.detune.value = d;
    o.connect(env); o.start(at); o.stop(at + len * 1.2);
  }
  o.onended = () => env.disconnect();
}

export function sound(ctx, out, kind, note, at) {
  if (kind === 'algae') swell(ctx, out, note.midi, at, note.len);
  else if (kind === 'hunters') pluck(ctx, out, note.midi, at, note.len, 0.3, 0.04);
  else pluck(ctx, out, note.midi, at, note.len, 0.22, 0.12);
}

// A little water: a soft echo, filtered so it sinks.
export function makeOutput(ctx) {
  const master = ctx.createGain(); master.gain.value = 0.5;
  const end = ctx.createGain(); end.gain.value = 1;
  const echo = ctx.createDelay(2); echo.delayTime.value = 0.42;
  const fb = ctx.createGain(); fb.gain.value = 0.32;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
  master.connect(end);
  master.connect(echo); echo.connect(lp).connect(fb).connect(echo); lp.connect(end);
  end.connect(ctx.destination);
  return { in: master, end };
}

// Every sounding note of a song in time order, each with the voice it belongs to.
export function noteList(song) {
  return song.parts
    .flatMap((p, i) => p.notes.filter((n) => n.midi !== null).map((n) => ({ kind: p.name ?? ['grazers', 'hunters', 'algae'][i], note: n })))
    .sort((a, b) => a.note.t - b.note.t);
}

export function makePlayer(song, makeContext = () => new AudioContext()) {
  const notes = noteList(song);
  const duration = Math.max(0, ...song.parts.map((p) => p.duration));
  let ctx = null, out = null, start = 0, next = 0, timer = null;

  function topUp() {
    const until = ctx.currentTime - start + AHEAD;
    while (next < notes.length && notes[next].note.t < until) {
      const { kind, note } = notes[next++];
      sound(ctx, out.in, kind, note, Math.max(ctx.currentTime, start + note.t));
    }
  }

  return {
    duration,
    get playing() { return timer !== null; },
    get time() { return ctx ? Math.max(0, ctx.currentTime - start) : 0; },
    get scheduled() { return next; },
    play() {
      this.stop();
      ctx = ctx ?? makeContext();
      ctx.resume();
      out = makeOutput(ctx);
      start = ctx.currentTime + LEAD;
      next = 0;
      topUp();
      timer = setInterval(topUp, EVERY);
    },
    topUp,
    stop() {
      if (timer === null) return;
      clearInterval(timer);
      timer = null;
      const { end } = out; // a short fade, so stopping doesn't click
      end.gain.setValueAtTime(1, ctx.currentTime);
      end.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.08);
      setTimeout(() => end.disconnect(), 200);
    },
    close() { this.stop(); const c = ctx; ctx = null; if (c) setTimeout(() => c.close(), 300); },
  };
}
