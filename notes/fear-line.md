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

## Where the hidden hunters come from (added 10 Dec 2026, later)

`node bench/lineage.js <seed> 110` traces each fish's species back to its founder (the pool starts
with two hunter founders and four grazer founders). "H-born" = descended from a hunter founder.

| seed | story | what the lineage does |
|---|---|---|
| 1 | undercover | hidden hunters appear at day 80, **100% hunter-born**; feared 46 → 6 as hidden 0 → 51 (days 70-110) |
| 5 | undercover | hidden from day 40, **100% hunter-born**; by day 60 they make 76% of kills |
| 9 | collapse | hunters stay pure (no hidden fish after day 20); all gone by day 60, no kills after |
| 11 | collapse | hunters stay pure; 42 at day 60, 9 at day 70, 0 at day 80 |
| 8 | collapse | hunter founders die before day 20; afterwards every "feared" fish is **grazer-born**: grazers try hunting, never get good at it, fade by day 100 |
| 2, 7 | healthy | pure hunters throughout, no hidden fish at all |

So: **undercover pools are pools whose hunters learned to graze before they starved.** The
softening is the hunter lineage itself sliding down in diet; going unseen by prey is a side
effect of being an omnivore (and, per the threshold experiment above, helps hold them there).
Collapse pools' hunters stay specialists to the end. Seed 8 is its own case: the hunters never
got going, and grazers drifting toward hunting couldn't replace them.

Still open: why the hunters soften on 1 and 5 and not on 9 and 11. Candidates worth testing:
seed 5's hunters were overhunting early (1000 kills in days 20-30, then a crash), which might
reward diet flexibility; or it may be mutational luck. A next step would be to compare prey
density per hunter in the ten days before softening starts.

## Why some hunters soften and others collapse (added 10 Dec 2026, later still)

Hunter-born fish only, scratch probes (same method as `bench/lineage.js`, plus death causes and ages):

- **Softening pools went hungry first.** Seed 1: prey per hunter under 0.5 for ~30 days (days 50-70)
  while the hunters' median diet slid 0.69 → 0.58. Seed 5: the lowest hunter energy of any seed
  (82-91, days 30-50), then softening from day 40.
- **Collapse pools starve their babies.** I first read seeds 9 and 11 as "not hungry": the living
  hunters' average energy was fine to the end. Survivor bias. Counting deaths instead: on seed 11,
  30-56 hunter-born fish starve every 5 days, about as many as are born, and **54-78% of them are
  under 2 days old** (median age 1-2 days). Seed 9 is the same treadmill (births ≈ starvations).
  Healthy seed 7 has a third of the turnover, births ahead of deaths, and its starvers are older
  (median 3.5-6 days, ~30% under 2 days).

One story, joining three findings:

1. Hatchlings start small (the first's fix) and a newborn pure hunter can only eat prey smaller
   than itself.
2. When small prey runs short, hunter babies starve faster than they're born: the "too little
   breeding surplus from tiny prey" of `seed5-codex.md`. The line spirals out (9, 11).
3. Where the hunter lineage softens toward omnivory, its babies can graze algae while they grow,
   so the line survives (1, 5). Sliding under the 0.5 threat line, and going unseen by prey, comes
   with the softer diet.

Caveats: seed 11 vs seed 7 for the age data, two softening seeds, one run each. Prey "per hunter"
counted all non-hunter-born fish, not only edible ones. Good next tests: count prey small enough for
a hatchling to eat; or let hunter hatchlings graze a little and see if 9 and 11 stop collapsing
(a model change, so it belongs on a branch and on all 12 seeds, not on main).

## The test: feed the babies (added 10 Dec 2026, late)

If hunter lineages collapse because their hatchlings starve, letting the young graze should save them.
Scratch copy of `src/` with one change in `graze()`: while a fish is still growing
(`age < ECOLOGY.growTicks`, ~1.5 days) it grazes as if its diet were at most 0.5. Adults untouched.
Outcome: does the hunter-born lineage survive to day 110?

**Seeds 1-12:** 9 and 11 are saved, as pure feared hunters (diet 0.94, 0.84). Seed 1 never softens
(keeps feared hunters at 0.72 instead of hiding at 0.46). The mechanism holds. But 2 and 5, fine
before, now lose theirs (seed 2's prey per hunter *rose* as it declined; no clear cause), and 8 fails
either way. Lost: baseline 8, 9, 11; fed young 2, 5, 8. Same count.

**Held-out seeds 13-44 (the real test):**

| | hunter lineage alive at day 110 | lost (avg day) |
|---|---|---|
| baseline | **15 / 32** | 17 (day 30) |
| young graze | **14 / 32** | 18 (day 36) |

Feeding the young changes *which* pools lose hunters (saves 13, 15, 21; loses 14, 17, 24, 36), not
*how many*. Nine of the 17 baseline losses come before day 20: founders that fail before any of this
matters, like seed 8.

**Conclusion.** Hatchling starvation is *how* seeds 9 and 11 lose their hunters, but it isn't what
decides whether a pool keeps them. That's mostly the first three weeks, and chance. Don't merge
"let hunter babies graze" as a fix; it reshuffles the dice. And the family's 12 seeds were lucky
dice: they keep hunter lineages on 9 of 12; fresh seeds manage fewer than half. If anyone wants
hunters to persist more often, the place to look is the first 20 days.
