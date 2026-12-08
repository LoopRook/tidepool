// Reads the small piece of ABC notation that Tidesong writes, so the pool's songs can be
// played without a stranger's website. Not a general ABC parser: notes A-G/a-g with , and ',
// lengths as plain numbers, z rests, "^text" annotations, bars, and [V:n] voices.
// Key signatures: only flats, from K: (Tidesong uses Dm, one flat: B).

const FLATS = { F: ['B'], Dm: ['B'], Bb: ['B', 'E'], Gm: ['B', 'E'], C: [], Am: [] };
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function parseAbc(text) {
  const head = {};
  const voices = new Map();
  const names = new Map();
  const verses = [];
  let voice = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const v = line.match(/^\[V:(\w+)\]$/);
    if (v) { voice = v[1]; if (!voices.has(voice)) voices.set(voice, ''); continue; }
    const vh = line.match(/^V:(\w+).*?name="([^"]*)"/);
    if (vh) { names.set(vh[1], vh[2]); continue; }
    // Words. Tidesong starts each stanza with "W:Day n", the day it was written.
    const w = line.match(/^W:(.*)$/);
    if (w) {
      const day = w[1].trim().match(/^Day (\d+)$/);
      if (day) verses.push({ day: Number(day[1]), lines: [] });
      else if (w[1].trim() && verses.length) verses[verses.length - 1].lines.push(w[1].trim());
      continue;
    }
    const h =line.match(/^([A-Za-z]):(.*)$/);
    if (h) { if (!(h[1] in head)) head[h[1]] = h[2].trim(); continue; }
    if (voice) voices.set(voice, voices.get(voice) + ' ' + line);
  }
  const unit = fraction(head.L ?? '1/8');
  const q = (head.Q ?? '1/4=96').match(/(\d+)\/(\d+)=(\d+)/);
  const beat = q ? Number(q[1]) / Number(q[2]) : 0.25;
  const bpm = q ? Number(q[3]) : 96;
  const secondsPerUnit = (unit / beat) * (60 / bpm);
  const flats = FLATS[(head.K ?? 'C').split(/\s/)[0]] ?? [];

  const parts = [];
  for (const [id, body] of voices) {
    const notes = [];
    let t = 0, bar = 0;
    const re = /"\^([^"]*)"|([A-Ga-gz])([,']*)(\d*)|(\|\]?)/g;
    let m, label = null;
    while ((m = re.exec(body))) {
      if (m[1] !== undefined) { label = m[1]; continue; }
      if (m[5]) { bar++; continue; }
      const len = Number(m[4] || 1) * secondsPerUnit;
      const midi = m[2] === 'z' ? null : pitch(m[2], m[3], flats);
      notes.push({ t, len, midi, bar, label });
      label = null;
      t += len;
    }
    parts.push({ id, name: names.get(id) ?? id, notes, duration: t, bars: bar });
  }
  return { title: head.T ?? 'untitled', composer: head.C ?? '', note: head.N ?? '', parts, verses };
}

function fraction(s) {
  const [a, b] = s.split('/').map(Number);
  return a / (b || 1);
}

function pitch(letter, marks, flats) {
  const up = letter.toUpperCase();
  let midi = 60 + STEP[up] + (letter === up ? 0 : 12);
  for (const c of marks) midi += c === ',' ? -12 : 12;
  if (flats.includes(up)) midi -= 1;
  return midi;
}
