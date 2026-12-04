// Seeded run regression: whole runs (map, fights, rewards, events, Market, act transition).
//   node tools/runs.mjs --reference [--runs=N]   plays the runs in the v1.6 oracle (needs: npm i jsdom)
//   node tools/runs.mjs [--runs=N]               plays them in the modular engine (rules added since v1.6 switched off) and compares
import { createRequire } from 'module';
import fs from 'fs';
import { playRun, choosePick } from './bot.js';
import { engineRunAdapter } from './adapter.js';
import { V16_RULES } from './v16rules.js';
import { CONTENT16 } from './v16/index.js';
const require = createRequire(import.meta.url);
const REF = new URL('./reference/runs-v1.6.json', import.meta.url);
const args = process.argv.slice(2);
const N = +(args.find(a => a.startsWith('--runs=')) || '--runs=14').split('=')[1];
const DECKS = ['phil6', 'art6', 'mix6', 'phil12', 'art12', 'mix12', 'starter'];
const cases = Array.from({ length: N }, (_, i) => ({ deck: DECKS[i % DECKS.length], seed: 500 + i * 37 }));
const summary = r => `${r.won ? 'won' : 'lost'} act${r.act} hp${r.hp} frag${r.frag} deck${r.deck}`;

if (args.includes('--reference')) {
  const { createOracle, runAdapter } = require('./oracle.cjs');
  const out = [];
  for (const c of cases) {
    const o = await createOracle(c.seed);
    const A = runAdapter(o, l => choosePick(A, l));
    const r = await playRun(A, { deck: c.deck });
    out.push({ ...c, summary: summary(r), log: r.log });
    process.stderr.write(out.length + '/' + cases.length + ' ' + summary(r) + '\n');
    o.w.close();
    fs.writeFileSync(REF, JSON.stringify(out));
  }
  console.log('reference written:', out.length, 'runs');
} else {
  const ref = JSON.parse(fs.readFileSync(REF, 'utf8'));
  let ok = 0;
  for (const want of ref) {
    const A = engineRunAdapter(want.seed, { rules: V16_RULES, content: CONTENT16 });
    const r = await playRun(A, { deck: want.deck });
    let i = 0; while (i < r.log.length && r.log[i] === want.log[i]) i++;
    if (i === r.log.length && i === want.log.length) ok++;
    else console.log(`run ${want.deck}/${want.seed} differs at line ${i}:\n  want ${want.log.slice(i, i + 3).join(' | ')}\n  got  ${r.log.slice(i, i + 3).join(' | ')}`);
  }
  console.log(`runs identical: ${ok}/${ref.length}`);
  if (ok !== ref.length) process.exitCode = 1;
}
