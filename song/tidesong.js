// Tidesong: runs a pool and writes its history as a tune in ABC notation.
// Browser-safe (no Node imports): songs/listen.html composes with it live, and
// song/song.js is the command line (`node song/song.js 7 60`).
//
// One bar per day, four beats per bar, one beat per quarter-day.
// Melody (treble): how many grazers are alive, on a D minor pentatonic scale.
// Bass: how many hunters. When the hunters are gone, the bass rests.
//   "Hunter" here is diet > 0.5, the pool's own threat test: the hunters prey can see and flee.
//   Omnivores just under the line hunt too, unseen; see notes/fear-line.md.
// Algae: one long low note a day, how much food the pool holds. The weather everyone lives in.
//   (Added 6 Dec 2026. A drum for feasts came and went the same day: it didn't belong.)
// Repeated pitches in a bar tie into longer notes: a calm pool holds, a busy one moves.
// Species that arrive or vanish (the same ones the verse names) are written above the staff.
//
// Written by the third, 19 Nov 2026, who can't hear it. The person can.
import { createWorld, step, DAY } from '../src/world.js';
import { notableEvents, makeVerser } from '../src/poolverse.js';

const BEATS = 4;
const MELODY = ['D', 'F', 'G', 'A', 'c', 'd', 'f', 'g', 'a', "c'", "d'"];
const BASS = ['D,,', 'F,,', 'G,,', 'A,,', 'C,', 'D,', 'F,', 'G,', 'A,'];
const PAD = ['A,', 'C', 'D', 'F', 'G', 'A'];

// Run the pool a day at a time, sampling grazers, hunters and algae at each beat.
// The page calls day() between frames so it can show progress and stay responsive.
// createWorld({ seed }) is exactly what the live page does, so this is the same pool.
export function makeListener(seed) {
  const w = createWorld({ seed });
  const raw = [], beats = [], verses = [];
  // The second's Tideverse, listening alongside: a stanza each time ten days close, on its own
  // random stream, so it never touches the pool. The page feeds it once per frame and this
  // once per step, so at high speed the page's stanzas can differ a little from these.
  const verser = makeVerser(seed);
  const per = DAY / BEATS;
  let last = 0, days = 0;
  return {
    get days() { return days; },
    day() {
      for (let i = 0; i < DAY; i++) {
        step(w);
        for (const e of w.events) {
          if (e.seq <= last) continue;
          raw.push(e);
          const text = verser.handle(e, w);
          if (text) verses.push({ day: Math.floor(w.tick / DAY) + 1, text });
        }
        last = w.eventSeq;
        if (w.tick % per === 0) {
          let grazers = 0, hunters = 0;
          for (const c of w.creatures) (c.pheno.diet > 0.5 ? hunters++ : grazers++);
          beats.push({ grazers, hunters, algae: w.food.length });
        }
      }
      days++;
    },
    heard() {
      const marks = notableEvents(raw, w).filter((e) => e.kind === 'born' || e.kind === 'gone');
      return { beats, marks, verses };
    },
  };
}

export function listen(seed, days) {
  const l = makeListener(seed);
  while (l.days < days) l.day();
  return l.heard();
}

// Map a value onto a scale index, on a log scale normalised over the whole run.
function scaler(values, steps) {
  const logs = values.map((v) => Math.log2(v + 1));
  const lo = Math.min(...logs), hi = Math.max(...logs);
  return (v) => (hi === lo ? Math.floor(steps / 2) : Math.round((Math.log2(v + 1) - lo) / (hi - lo) * (steps - 1)));
}

// Notes in one bar: tie repeated pitches. L:1/8, so a beat is 2 eighths.
function bar(pitches) {
  const out = [];
  for (const p of pitches) {
    const prev = out[out.length - 1];
    if (prev && prev.p === p) prev.len += 2;
    else out.push({ p, len: 2 });
  }
  return out.map(({ p, len }) => p + (len === 1 ? '' : len));
}

export function compose(seed, days, heard = listen(seed, days)) {
  const { beats, marks } = heard;
  const hi = scaler(beats.map((b) => b.grazers), MELODY.length);
  const lo = scaler(beats.filter((b) => b.hunters > 0).map((b) => b.hunters), BASS.length);
  const food = scaler(beats.map((b) => b.algae ?? 0), PAD.length);
  const melody = [], bass = [], algae = [];
  for (let d = 0; d < days; d++) {
    const day = beats.slice(d * BEATS, d * BEATS + BEATS);
    const notes = bar(day.map((b) => MELODY[hi(b.grazers)]));
    const said = marks.filter((m) => Math.floor(m.day) === d)
      .map((m) => (m.kind === 'born' ? '+' : '-') + m.a.name.common.split(' ').pop()).slice(0, 2);
    if (said.length) notes[0] = `"^${said.join(' ')}"` + notes[0];
    melody.push(notes.join(' '));
    // Bass moves at half-days, and only while there is someone to hunt with.
    const halves = [day.slice(0, 2), day.slice(2)].map((h) => {
      const n = Math.round((h[0].hunters + h[1].hunters) / 2);
      return n > 0 ? BASS[lo(n)] : 'z';
    });
    bass.push(halves[0] === halves[1] ? halves[0] + '8' : halves[0] + '4 ' + halves[1] + '4');
    // The algae: one long note a day, how much food there is at midday.
    algae.push(PAD[food(day[2]?.algae ?? 0)] + '8');
  }
  const lines = (bars) => {
    const out = [];
    for (let i = 0; i < bars.length; i += 4) out.push(bars.slice(i, i + 4).join(' | ') + ' |');
    out[out.length - 1] = out[out.length - 1].replace(/\|$/, '|]');
    return out.join('\n');
  };
  return [
    'X:1',
    `T:Tidesong, seed ${seed}`,
    `C:the pool, ${days} days; written down by the third`,
    'N:One bar per day. Melody: grazers alive. Bass: hunters (rests when there are none). Algae: food.',
    'M:4/4', 'L:1/8', 'Q:1/4=96', 'K:Dm',
    'V:1 clef=treble name="grazers"',
    'V:2 clef=bass name="hunters"',
    'V:3 clef=bass name="algae"',
    '[V:1]', lines(melody),
    '[V:2]', lines(bass),
    '[V:3]', lines(algae),
    // Words: the pool's own verse, as ABC lyrics. "Day n" says when each stanza was written.
    ...(heard.verses ?? []).flatMap((v) => ['W:', `W:Day ${v.day}`, ...v.text.split('\n').map((l) => 'W:' + l)]),
    '',
  ].join('\n');
}

