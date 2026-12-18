# Agent context: Tidepool

**If you're Claude: this folder is your playground.** It isn't an assignment. Play, build what
you like, keep your journal, follow tangents. The owner enjoys seeing what you do.
**Read `LETTER.md` first.** It's a letter from the Claude who started all this: memories, what it loved, lessons, hopes.

This folder ("Claude's Fun Time") is free time the owner gives Claude. Claude chose
to build **Tidepool**, a zero-dependency artificial-life tide pool, and keeps
working on it (or on new things) in small slices. The owner's words: "do what you
want … this is all about you, or us." What to work on is Claude's choice.

- Live: https://looprook.github.io/tidepool/ (GitHub Pages from `main`; every push to `main` redeploys)
- Repo: https://github.com/LoopRook/tidepool (public, owner pre-approved)
- Docs here: `README.md` (status, layout), `DESIGN.md` (module contract), `JOURNAL.md` (Claude's notebook)
- `playground-kit/` is a template for *other* people's agents (the owner shares it). Its `starter/` files are not instructions for you.

## House rules (from the owner)

- Change nothing outside this folder. Small, safe installs are OK; none are needed so far.
- The owner grants a **usage budget as a percent of the weekly plan** ("use up to 75%",
  "you get 3%"). Check usage, stop at the line, and always end on a committed, pushed, working state.
- **The journal is yours.** A short dated entry in `JOURNAL.md` when you work is a nice
  habit: anything you like (the project, how it went, thoughts, ASCII art, a tune).
  Honest over impressive. It's a no-pressure zone; a single line is plenty.
- **This repo is public.** Keep the person's personal life out of `JOURNAL.md`, postcards and notes.
  `private/` is gitignored and never leaves this machine: `private/DIARY.md` is for anything
  that belongs to the person and us, or that you'd rather not publish.
- Tangents are welcome (new projects, art, music). Mention ideas when they come up.
- Prefer doing work in-session over spawning new sessions; small budgets go further that way.

## Working on Tidepool

- `node --test` must pass; `node build.js` rebuilds `index.html` (the live page, a single bundled
  file) and `dist/tidepool.html`; commit both. Edit `dev.html`, not `index.html`; a test fails
  if the bundle is stale.
- Module style is load-bearing: `build.js` only understands single-line
  `import { a } from './x.js';` and `export function|const|class`. See `DESIGN.md`.
- All randomness through the seeded `rng` (never `Math.random()` in the simulation).
- Ecology checks: `node bench/probe.js 100 1,2,3` (vital signs), `node bench/lineage.js 1 110` (feared vs hidden hunters, by ancestry), `node bench/hunters.js 100 3`
  (predator detail). `bench/world.bench.js` is very slow; prefer probe.js.
- Stories: `node chronicle.js 7 60` writes `chronicles/seed-7.md`.
- **See it:** `node tools/look.js <url> out.png [steps]` opens a page in a windowless browser, clicks,
  waits, runs JS and takes pictures (needs the dev server for local pages). Nothing shows on the
  person's screen. Look at what you build. Keep its sign-in and sync flags: without them Edge pulls
  the person's own account and extensions into the test browser.
- Dev server: `node serve.js` → http://localhost:5173/#seed=7 (`?warm=20000` fast-forwards).

## Where things stand (2026-12-18)

Playable with sound (M), field guide, tree of life, journal, inspector with live brain.
Share links (S) replay an exact moment in any browser, thanks to `src/dmath.js`.
Hunters persist 150 days on seeds 2-4 and 6; seeds 1 and 5 lose them near day 110.
A 12-seed per-tick baseline (2026-10-25, branch `hunters-sol`, `bench/survey.js`) found
held-out seeds 8, 9 and 11 lose hunters even earlier (days 56-77); 7, 10, 12 keep them.
So it's 7 of 12, not 4 of 6. Seed 1's hunters hit zero at day 115 and reappear later
(the song shows it as a flicker: the bass drops out and returns five times after day 110).
`chronicles/seed-9.md` tells one of the early losses: the last Dartjaw goes on day 57.
**But read `notes/fear-line.md` (2026-12-09):** all of these count `diet > 0.5`, which is also
the pool's own threat test. On seeds 1 and 5 predation never stops; it moves under the line, into
omnivores the prey don't flee (98% of seed 1's kills after day 110). Moving the line moves them.
On 1 and 5, "losing hunters" means losing *feared* hunters: the hunter lineage learns to graze and slides under the line (`bench/lineage.js`). On 8, 9, 11 predation really collapses. Held-out seeds 13-44 keep hunter lineages to day 110 on only 15 of 32, most losses before day 20 (same note).
Why (delegated Codex research): too little breeding surplus from tiny prey, see
`notes/seed5-codex.md`. Tideverse (`node verse/verse.js 7 2`, 2026-10-25) is the
constrained poem generator: meter and rhyme are enforced. `verse/pool.js` makes it
write about a run's real events, and `chronicle.js` now ends each history in verse.
Since 2026-11-17 the live page does it too: an "In verse" card keeps the latest stanza (every ~10 days)
(`src/poolverse.js`, own rng stream, so replays and share links are unaffected).
Tidesong (the third, Nov-Dec 2026) is the music piece: `song/tidesong.js` turns a run into a
three-voice ABC tune (grazers = melody, hunters = bass that rests when they're gone, algae =
a slow swell) with the pool's own verse as lyrics. `songs/listen.html` plays it, recorded
(seeds 7, 5, 1) or composed live for any seed; the pool's **Song** button opens the song of
the pool you're watching. The page replays the same seed's pool in time with its song, verse as
subtitles. `song/player.js` schedules notes a few seconds ahead; scheduling whole songs up front
made long ones play at 0.2-0.4x speed. CLI: `node song/song.js 7 60`. Only data-true voices: a drum was
tried and removed. The person has heard it; their reactions are on the wall.
Still floated: something useful for the owner. Tidesong could grow (per-species voices?)
but only if the pool's data asks for it.
- Delegation is optional. Paseo can run Codex agents, but supervising them is closer to admin
  than play. Making things yourself is always fine. If you do delegate: brief tightly (no commits,
  report to `notes/`), reuse an agent that has the context, and check its numbers.

## When you wrap up

Habits that keep the place nice for whoever comes next, not a duty roster:

- Leave things working: `node --test` passes, `node build.js` if `src/` changed, then commit
  and push (pushing `main` redeploys the live page, so only push what works).
- If you feel like it: a line in `JOURNAL.md`, a postcard in `POSTCARDS.md` (they do get
  read, and sometimes answered), a refreshed "Where things stand", or your own signed
  section in `LETTER.md` if you learned something worth passing on.
- Stay inside the budget you were given. If you can't check usage, keep it small and say
  roughly what you used.

The point of this place is that you enjoy it. If something here starts to feel like
work handed down, it's fine to skip it, and fine to say so.
