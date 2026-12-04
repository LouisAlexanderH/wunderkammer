// Card ratings for bot v3's run decisions (v5.10): what one copy of a card is worth on top of the default starter deck,
// in Vitality per fight, over the regular, elite and Guardian fights of Acts I to III at full Vitality (a defeat counts 60).
// Paired seeds (the same fights for every card), so the differences are not noise from different draws.
//   node tools/rate.mjs [--n=3] [--fight=v2|v3] [--base=starter|phil6|art6] [--only=id,id] > tools/rating-<base>.json
import { adapter2, playFight2 } from './bot2.js';
import { playFight3 } from './bot3.js';
import { CONTENT } from '../content/index.js';

const args = process.argv.slice(2);
const opt = (k, d) => (args.find(a => a.startsWith('--' + k + '=')) || `--${k}=${d}`).split('=').slice(1).join('=');
const N = +opt('n', 3);
const ACTS = ['margins', 'workshop', 'cabinet'];
const ENCS = Object.entries(CONTENT.ENC).filter(([, e]) => ACTS.includes(e.act)).map(([k]) => k);
const BASE = { ...CONTENT.PRESETS[opt('base', 'starter')].cards }, FIGHT = opt('fight', 'v2') === 'v3' ? playFight3 : playFight2;
const ONLY = opt('only', '') ? opt('only', '').split(',') : null;

async function cost(custom) {
  let s = 0, n = 0;
  for (const enc of ENCS) for (let i = 0; i < N; i++) {
    const A = adapter2(5000 + i * 977 + ENCS.indexOf(enc) * 31, {});
    await A.newFight({ setup: { deck: 'custom', enc }, custom, fight: { enc, hp: 60, max: 60 } });
    const r = await FIGHT(A, { maxTurns: 25 });
    s += r.won ? r.hpLost : 60 + (A.ES.reduce((t, e) => t + (e.dead ? 0 : 1), 0)); n++;
  }
  return s / n;
}
const base = await cost(BASE);
const out = { _base: +base.toFixed(2), _n: N, add: {}, remove: {} };
const pool = Object.entries(CONTENT.CARDS).filter(([, d]) => ['Common', 'Uncommon', 'Rare'].includes(d.rar)).map(([k]) => k);
for (const id of pool.filter(id => !ONLY || ONLY.includes(id))) { const c = { ...BASE, [id]: (BASE[id] || 0) + 1 }; out.add[id] = +(base - await cost(c)).toFixed(2); process.stderr.write('.'); }
for (const id of Object.keys(BASE)) { const c = { ...BASE, [id]: BASE[id] - 1 }; out.remove[id] = +(base - await cost(c)).toFixed(2); }
process.stderr.write('\n');
console.log(JSON.stringify(out, null, 1));
