// Tidesong, command line: node song/song.js 7 60 writes songs/seed-7.abc and prints it.
// The composer itself is song/tidesong.js (the player uses it in the browser too).
import { writeFileSync, mkdirSync } from 'node:fs';
import { compose } from './tidesong.js';

export { compose, listen, makeListener } from './tidesong.js';

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('song/song.js')) {
  const seed = Number(process.argv[2] ?? 7);
  const days = Number(process.argv[3] ?? 60);
  const abc = compose(seed, days);
  mkdirSync(new URL('../songs/', import.meta.url), { recursive: true });
  writeFileSync(new URL(`../songs/seed-${seed}.abc`, import.meta.url), abc);
  console.log(abc);
}
