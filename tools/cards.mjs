// Card strength screen with bot v2: each launch card replaces one Rebuttal and one Shelter of the starter deck (two copies),
// then plays every Cave and Egypt encounter on fixed seeds. Score = HP lost per fight against the plain starter deck
// (positive = the card saves HP). Cards that need their discipline (Requires, Thesis and Antithesis) are tested twice:
// in the starter shell and in a shell of their own discipline (the budget-6 preset with the card added twice).
//   node tools/cards.mjs [--seeds=4] [--scale=...]
import { adapter2, playFight2 } from './bot2.js';
import { CONTENT } from '../content/index.js';
import { scaled, parseScale } from './report.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => (args.find(a => a.startsWith('--' + k + '=')) || `--${k}=${d}`).split('=').slice(1).join('=');
const SEEDS = +opt('seeds', 4), content = scaled(CONTENT, parseScale(opt('scale', '')));
const C = CONTENT.CARDS;
const ENCS = Object.keys(CONTENT.ENC).filter(k => ['cave', 'egypt'].includes(CONTENT.ENC[k].act));
const POOL = Object.keys(C).filter(id => CONTENT.LAUNCH.includes(C[id].disc) && !['Starter', 'Token'].includes(C[id].rar));

async function measure(cards) {
  let lost = 0, won = 0, n = 0, turns = 0;
  for (const enc of ENCS) for (let s = 0; s < SEEDS; s++) {
    const A = adapter2(50000 + s * 7919 + ENCS.indexOf(enc) * 131, { content });
    await A.newFight({ setup: { deck: 'custom', enc }, custom: cards });
    const r = await playFight2(A);
    n++; if (r.won) won++; lost += r.won ? r.hpLost : r.hpLost + 30; turns += r.turns;
  }
  return { lost: lost / n, won: won / n, turns: turns / n };
}
const starter = { rebuttal: 4, shelter: 3, inquiry: 3 };
const base = await measure(starter);
const shells = { Philosophers: CONTENT.PRESETS.phil6.cards, Artists: CONTENT.PRESETS.art6.cards };
const shellBase = {}; for (const [d, s] of Object.entries(shells)) shellBase[d] = await measure(s);
const rows = [];
for (const id of POOL) {
  const deck = { ...starter, rebuttal: 3, shelter: 2, [id]: 2 };
  const r = await measure(deck);
  const row = { id, name: C[id].name, disc: C[id].disc, rar: C[id].rar, cost: C[id].cost, gain: base.lost - r.lost, won: r.won };
  const d = C[id].disc;
  if (shells[d]) { const s = { ...shells[d] }; s[id] = (s[id] || 0) + 2; const t = await measure(s); row.shell = shellBase[d].lost - t.lost; }
  rows.push(row);
}
rows.sort((a, b) => b.gain - a.gain);
console.log(`starter shell: HP lost per fight ${base.lost.toFixed(1)} (a loss counts 30 extra), won ${Math.round(base.won * 100)}%; ${ENCS.length} encounters x ${SEEDS} seeds`);
console.log('card                  disc          rar        cost   HP saved (starter shell)   in own shell');
for (const r of rows) console.log(`${r.name.slice(0, 21).padEnd(21)} ${r.disc.padEnd(13)} ${r.rar.padEnd(10)} ${String(r.cost).padStart(4)} ${r.gain.toFixed(1).padStart(12)} ${r.shell === undefined ? '' : r.shell.toFixed(1).padStart(22)}`);
