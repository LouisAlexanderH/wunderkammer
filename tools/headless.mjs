// Headless runs with the same bot and seeds as tools/uicheck.py (ACTS=2 for two acts)
import { playRun } from './bot.js';
import { engineRunAdapter } from './adapter.js';
const out = {};
for (const c of process.argv.slice(2)) { const [deck, seed] = c.split(':'); const A = engineRunAdapter(+seed); if (process.env.ACTS) A.W.store.set('wk-runacts', +process.env.ACTS); const r = await playRun(A, { deck }); out[c] = { log: r.log, won: r.won, act: r.act, frag: A.W.RUN.frag, meta: A.W.META.frag }; }
console.log(JSON.stringify(out));
