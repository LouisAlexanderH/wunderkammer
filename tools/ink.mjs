// Ink economy check (backlog 1.2): the same seeds under several ink rules and two inking styles.
//   node tools/ink.mjs [--fights=6] [--runs=30] [--only=base,cap3]
// Per variant: fights won, turns, HP lost, unspent ink per turn from turn 3, Starters still in hand from turn 4,
// cards left in the draw cycle at turn 5, and runs cleared. Numbers measure the bot; read them as direction and size.
import { playFight, playRun } from './bot.js';
import { engineAdapter, engineRunAdapter } from './adapter.js';
import { CONTENT } from '../content/index.js';

const args = process.argv.slice(2);
const opt = (k, d) => (args.find(a => a.startsWith('--' + k + '=')) || `--${k}=${d}`).split('=')[1];
const NF = +opt('fights', 6), NR = +opt('runs', 30);
const V18 = { baseInk: 2, starterInk: 1, curseInk: true };   // ink rules of v1.8 and earlier
export const VARIANTS = {
  'v1.8': V18,
  'v1.9': {},                                               // today's rules (content/rules.js)
  'starter½': { ...V18, starterInk: 0.5 },
  'good+1': { ...V18, goodCostPlus: 1 },
  'start0': { ...V18, starterInk: 0, curseInk: false },
  'noStart b3': { starterInk: null, baseInk: 3, curseInk: false },
  'noStart b2': { starterInk: null, baseInk: 2, curseInk: false },
  'start½ nc': { ...V18, starterInk: 0.5, curseInk: false },
  cap3: { ...V18, inkwellMax: 3, curseInk: false },
  cap4: { ...V18, inkwellMax: 4, curseInk: false },
  nocurse: { ...V18, curseInk: false },
  'v1.9 start0': { starterInk: 0 },                         // Louis (29 Nov): Starters add no ink
  'v1.9 noStart': { starterInk: null },                     // Starters cannot be inked at all
};
const only = opt('only', '') ? opt('only', '').split(',') : Object.keys(VARIANTS);
const DECKS = Object.keys(CONTENT.PRESETS).filter(k => k !== 'custom');
const ENCS = Object.keys(CONTENT.ENC);
const isStarter = c => CONTENT.CARDS[c.id].rar === 'Starter';

async function fights(rules, ink) {
  const m = { n: 0, won: 0, turns: 0, lost: 0, unspent: 0, uT: 0, st: 0, stT: 0, cyc: 0, cycN: 0, und: 0, foes: 0 };
  for (const deck of DECKS) for (const enc of ENCS) for (let s = 0; s < NF; s++) {
    const A = engineAdapter(30000 + s * 7919 + ENCS.indexOf(enc) * 131 + DECKS.indexOf(deck) * 17, { rules });
    await A.newFight({ setup: { deck, enc } });
    const r = await playFight(A, {
      ink,
      onTurn: A => {
        if (A.S.turn >= 4) { m.st += A.S.hand.filter(isStarter).length; m.stT++; }
        if (A.S.turn === 5) { m.cyc += A.S.draw.length + A.S.disc.length + A.S.hand.length; m.cycN++; }
      },
      onEnd: A => { if (A.S.turn >= 3) { m.unspent += A.P.ink; m.uT++; } },
    });
    m.n++; if (r.won) m.won++; m.turns += r.turns; m.lost += A.P.max - r.hp;
    const p = r.paths.split(','); m.foes += p.length; m.und += p.filter(x => x === 'understanding').length;
  }
  return m;
}

async function runs(rules, ink) {
  const o = { cyc: 0, cycN: 0, st: 0, stT: 0, deck: 0 };
  const fight = {
    ink,
    onTurn: A => {
      if (A.S.turn >= 4) { o.st += A.S.hand.filter(isStarter).length; o.stT++; }
      if (A.S.turn === 5) { o.cyc += A.S.draw.length + A.S.disc.length + A.S.hand.length; o.cycN++; o.deck += A.RUN.deck.length; }
    },
  };
  for (const deck of DECKS) {
    o[deck] = 0;
    for (let i = 0; i < NR; i++) {
      const r = await playRun(engineRunAdapter(90000 + i * 613 + DECKS.indexOf(deck) * 29, { rules }), { deck, fight });
      if (r.won) o[deck]++; if (r.act >= 2) o.act2 = (o.act2 || 0) + 1;
    }
  }
  return o;
}

const f1 = (a, b) => b ? (a / b).toFixed(1) : '-', pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
console.log(`ink economy: ${NF} seeds per deck and encounter (${DECKS.length * ENCS.length * NF} fights), ${NR} runs per deck`);
console.log('variant      style    won  turns  HP lost  unspent  starters  cycle t5  underst. | in runs: deck  cycle t5  starters | Act I won | runs cleared: ' + DECKS.join(' '));
for (const v of only) for (const ink of ['careful', 'greedy']) {
  const m = await fights(VARIANTS[v], ink), r = await runs(VARIANTS[v], ink);
  console.log(`${v.padEnd(12)} ${ink.padEnd(8)} ${pc(m.won, m.n).padStart(4)} ${f1(m.turns, m.n).padStart(6)} ${f1(m.lost, m.n).padStart(8)} ${f1(m.unspent, m.uT).padStart(8)} ${f1(m.st, m.stT).padStart(9)} ${f1(m.cyc, m.cycN).padStart(9)} ${pc(m.und, m.foes).padStart(9)} | ${f1(r.deck, r.cycN).padStart(13)} ${f1(r.cyc, r.cycN).padStart(9)} ${f1(r.st, r.stT).padStart(9)} | ${pc(r.act2, NR * DECKS.length).padStart(9)} | ${DECKS.map(d => pc(r[d], NR).padStart(4)).join(' ')}`);
}
