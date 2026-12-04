// Balance comparison with the bot: the same seeds played under two rule sets, side by side.
//   node tools/balance.mjs                         Revealed off (revealMult 1) against the current rules
//   node tools/balance.mjs --fights=10 --runs=40   seeds per deck and encounter, runs per deck
// Numbers measure the bot, not a player: read them as direction and size, not as final win rates.
import { playFight, playRun } from './bot.js';
import { engineAdapter, engineRunAdapter } from './adapter.js';
import { CONTENT } from '../content/index.js';

const args = process.argv.slice(2);
const opt = (k, d) => +(args.find(a => a.startsWith('--' + k + '=')) || `--${k}=${d}`).split('=')[1];
const NF = opt('fights', 10), NR = opt('runs', 40);
const SETS = { off: { revealMult: 1 }, on: {} };
const DECKS = Object.keys(CONTENT.PRESETS).filter(k => k !== 'custom');
const ENCS = Object.keys(CONTENT.ENC);
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
const avg = (a, b) => b ? (a / b).toFixed(1) : '-';

async function fights(rules) {
  const byEnc = {}, byDeck = {};
  for (const deck of DECKS) for (const enc of ENCS) for (let s = 0; s < NF; s++) {
    const A = engineAdapter(20000 + s * 7919 + ENCS.indexOf(enc) * 131 + DECKS.indexOf(deck) * 17, { rules });
    await A.newFight({ setup: { deck, enc } });
    const r = await playFight(A);
    for (const [map, k] of [[byEnc, enc], [byDeck, deck]]) {
      const o = map[k] || (map[k] = { n: 0, won: 0, turns: 0, lost: 0, und: 0, foes: 0, rev: 0 });
      o.n++; if (r.won) o.won++; o.turns += r.turns; o.lost += A.P.max - r.hp;
      const p = r.paths.split(','); o.foes += p.length; o.und += p.filter(x => x === 'understanding').length; o.rev += r.st.revealed || 0;
    }
  }
  return { byEnc, byDeck };
}

async function runs(rules) {
  const out = {};
  for (const deck of DECKS) {
    const o = out[deck] = { n: 0, won: 0, act2: 0, hp: 0 };
    for (let i = 0; i < NR; i++) {
      const A = engineRunAdapter(90000 + i * 613 + DECKS.indexOf(deck) * 29, { rules });
      const r = await playRun(A, { deck });
      o.n++; if (r.won) o.won++; if (r.act >= 2) o.act2++; if (r.won) o.hp += r.hp;
    }
  }
  return out;
}

const F = {}, R = {};
for (const [k, rules] of Object.entries(SETS)) { F[k] = await fights(rules); R[k] = await runs(rules); }

const row = (label, a, b) => `${label.padEnd(14)} win ${pct(a.won, a.n).padStart(4)} > ${pct(b.won, b.n).padStart(4)}   turns ${avg(a.turns, a.n)} > ${avg(b.turns, b.n)}   HP lost ${avg(a.lost, a.n)} > ${avg(b.lost, b.n)}   understood ${pct(a.und, a.foes)} > ${pct(b.und, b.foes)}   reveals/fight ${avg(b.rev, b.n)}`;
console.log(`FIGHTS (${NF} seeds per deck and encounter), Revealed off > on`);
console.log('by encounter');
for (const k of ENCS) console.log('  ' + row(k, F.off.byEnc[k], F.on.byEnc[k]));
console.log('by deck');
for (const k of DECKS) console.log('  ' + row(k, F.off.byDeck[k], F.on.byDeck[k]));
const tot = s => Object.values(F[s].byDeck).reduce((t, o) => { for (const k in o) t[k] = (t[k] || 0) + o[k]; return t; }, {});
console.log('  ' + row('all', tot('off'), tot('on')));
console.log(`\nRUNS (${NR} per deck), Revealed off > on`);
for (const k of DECKS) { const a = R.off[k], b = R.on[k]; console.log(`  ${k.padEnd(10)} cleared ${pct(a.won, a.n).padStart(4)} > ${pct(b.won, b.n).padStart(4)}   reached Act II ${pct(a.act2, a.n).padStart(4)} > ${pct(b.act2, b.n).padStart(4)}`); }
