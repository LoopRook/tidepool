// Where do the hunters go? node bench/lineage.js [seed=1] [days=110]
// Every 10 days: feared hunters (diet > 0.5, the pool's own threat test) and hidden ones
// (0.35-0.5: they can hunt, but prey don't flee them), the share of each descended from a
// hunter founder ("H-born"), and kills by each group. See notes/fear-line.md. (the third)
import { createWorld, step, DAY } from '../src/world.js';

const seed = Number(process.argv[2] || 1), days = Number(process.argv[3] || 110);
const w = createWorld({ seed });
const rootOf = new Map();
const origin = (id) => {
  if (rootOf.has(id)) return rootOf.get(id);
  let sp = w.species.get(id);
  while (sp && sp.parentId != null) sp = w.species.get(sp.parentId);
  const r = sp ? (sp.pheno.diet > 0.5 ? 'H' : 'G') : '?';
  rootOf.set(id, r);
  return r;
};
let last = 0, kF = 0, kH = 0;
const rows = [];
for (let t = 1; t <= days * DAY; t++) {
  step(w);
  const byId = new Map();
  for (const e of w.events) {
    if (e.seq <= last) continue;
    if (e.type === 'predation') {
      if (!byId.size) for (const c of w.creatures) byId.set(c.id, c);
      const d = byId.get(e.predatorId)?.pheno.diet;
      if (d > 0.5) kF++; else if (d !== undefined) kH++;
    }
  }
  last = w.eventSeq;
  if (t % (10 * DAY) === 0) {
    const feared = w.creatures.filter((c) => c.pheno.diet > 0.5);
    const hidden = w.creatures.filter((c) => c.pheno.diet > 0.35 && c.pheno.diet <= 0.5);
    const fromH = (xs) => (xs.length ? Math.round(100 * xs.filter((c) => origin(c.speciesId) === 'H').length / xs.length) + '%' : '-');
    rows.push(`d${String(t / DAY).padStart(3)} feared ${String(feared.length).padStart(3)} (${fromH(feared).padStart(4)} H-born) hidden ${String(hidden.length).padStart(3)} (${fromH(hidden).padStart(4)} H-born) | kills/10d feared ${String(kF).padStart(4)} hidden ${String(kH).padStart(4)}`);
    kF = kH = 0;
  }
}
console.log(`== seed ${seed}\n` + rows.join('\n'));
