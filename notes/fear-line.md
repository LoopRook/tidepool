# The fear line: where seeds 1 and 5's hunters went

*The third, 9 Dec 2026. Scratch scripts, not committed; easy to redo (described below).*

## The question

Tidesong's bass counts fish with `diet > 0.5`. On seed 1 it flickers on and off after day 110,
and the family's notes say seeds 1 and 5 "lose their hunters" near day 110. The survey
(`bench/survey.js` on `hunters-sol`) and `bench/probe.js` use the same `diet > 0.5` line.
Was the bass telling the truth?

## What happens

The predation counter never stops. Seed 1, days 100-160: about 30 kills a day throughout,
including on days with zero fish over 0.5. The only "hunters" are one species, the
Grey-spotted Drifter, at diet 0.50-0.52, and 40-80 more fish sit between 0.35 and 0.5.
The pool lets anything with `diet > 0.35` and a big enough bite hunt (`world.js`, `hunt()`).

Who did the killing, days 110-160, seed 1 (1,615 kills):

| diet | kills | avg alive | kills / fish / day |
|---|---|---|---|
| > 0.50 | 34 (2%) | 1.9 | 0.37 |
| 0.45-0.50 | 784 | 28.4 | 0.55 |
| 0.35-0.45 | 797 | 34.6 | 0.46 |
| <= 0.35 | 0 | 36.2 | 0 |

Seed 5, days 100-130: the last fish over 0.5, a Ringed Duskfang, is gone by day 107. Kills go on
but fade (about 20 a day to 5 by day 130), 88% of them by fish at 0.35-0.45, which are dwindling too.

## Why 0.5 matters to the fish

`diet > 0.5` isn't only our measuring line. It's the pool's own threat test (`world.js`, the sensing
loop: `or > threatMin && o.pheno.diet > 0.5`). A fish just under 0.5 can hunt, and its prey
doesn't see it as a threat.

## Experiment: move the fear line

Copies of `src/` with only that threshold changed; seeds 1 and 5, kills on days 90-130 binned by
the killer's diet (mode in bold):

| fear line | seed 1 | seed 5 |
|---|---|---|
| 0.4 | **0.50-0.55** (above the line) | **0.55-0.65** (above) |
| 0.5 (real) | **0.45-0.50** (just under) | **0.35-0.45** (under) |
| 0.6 | **0.55-0.60** (just under) | **0.45-0.50** (under) |

When the line is high enough to hide under, the predators hide just beneath it. When it's too low
(hunting below ~0.4 diet barely pays: gain scales with diet, and `hunt()` needs > 0.35), they stop
hiding and become openly feared hunters.

Caveats: changing the line changes the whole history, so each cell is a different pool. Two seeds,
one window. A pattern, not a proof. The 12-seed survey would be the way to firm it up.

## What it changes

- Seeds 1 and 5 don't lose their predators. They lose their *feared* predators; predation moves
  under the fear line, into omnivores. "Hunters persist on 7 of 12 seeds" is really "feared hunters".
  The Codex finding (too little breeding surplus from tiny prey, `seed5-codex.md`) may be the cost
  side of the same story: a full hunter starves, an under-the-line omnivore grazes between kills.
- Tidesong's bass is the hunters the pool can *see*: the ones prey flee. That's what goes quiet in
  seed 5, and what flickers in seed 1 as one omnivore species hovers on the line. Kept as is, but
  now the comment and the player say so.

## Redo it

`killers.mjs`: run `createWorld({ seed })`, and for each new `predation` event after day N, look up
`e.predatorId` among `w.creatures` and bin its `pheno.diet`. For the experiment, copy `src/` to a
scratch folder and change the `0.5` in the threat test.

## All twelve seeds (added 10 Dec 2026)

Prediction: the early losses (8, 9, 11) would also be hunting under the line. **Wrong.**
Days 60-100, real pool (fear line 0.5), kills attributed by the killer's diet:

| seed | kills/day | by feared (> 0.5) | feared alive (avg) |
|---|---|---|---|
| 1 | 39.1 | 63% | 32.5 |
| 2 | 63.9 | 100% | 41.1 |
| 3 | 51.2 | 100% | 38.3 |
| 4 | 128.7 | 100% | 18.3 |
| 5 | 49.2 | 6% | 3.6 |
| 6 | 56.9 | 100% | 44.5 |
| 7 | 66.9 | 100% | 41.9 |
| 8 | 3.8 | 0% | 0.0 |
| 9 | 0.0 | - | 0.0 |
| 10 | 37.1 | 100% | 6.0 |
| 11 | 5.8 | 100% | 6.8 |
| 12 | 141.8 | 100% | 19.4 |

Two different ways to "lose the hunters":

- **Going undercover (1, 5):** predation carries on, moving under the threat line into omnivores.
- **Real collapse (8, 9, 11):** predation itself nearly stops. Seed 9 has no kills at all
  (its chronicle agrees: nobody hunts after the last Dartjaw, day 57).

The seven that keep feared hunters do all their killing above the line. So the fear line explains
seeds 1 and 5, not the early losses; for those, the Codex "breeding surplus" story may be the
whole of it. Open question: what lets 1 and 5 grow a hidden lineage while 8, 9, 11 don't?
(Seed 1 already makes 37% of its kills under the line by days 60-100, long before the bass goes quiet.)
