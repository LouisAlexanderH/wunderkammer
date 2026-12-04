// Balance report with bot v3 (v5.10). Same seeds as report.mjs, so v2 and v3 compare run for run.
//   node tools/report3.mjs [--runs=40] [--acts=3] [--decks=starter,buy2] [--fight=v3|v2] [--policy=v3|v1] [--from=0] [--json]
// Prints per deck: runs won, each act won (share of all runs), Guardian beaten per act, HP lost per fight per act, turns.
import { runAdapter3, playRun3 } from './bot3.js';
import { POLICY3 } from './policy3.js';
import { CONTENT } from '../content/index.js';
import { scaled, parseScale } from './report.mjs';
import { applyPatches } from './patches.mjs';

const args = process.argv.slice(2);
// the decks a new player has after unlocking two commons in the Wunderkammer (Louis, 2 Dec: "too easy, especially with two cards bought")
export const EXTRA = {
  buy2p: { name: 'Test: starter + 2 Philosopher commons', cards: { rebuttal: 3, shelter: 3, inquiry: 2, thesis: 1, socratic: 1 } },
  buy2a: { name: 'Test: starter + 2 Artist commons', cards: { rebuttal: 3, shelter: 3, inquiry: 2, underdrawing: 1, charcoal: 1 } },
  buy2f: { name: 'Test: starter + Fresco and Scaffold', cards: { rebuttal: 3, shelter: 3, inquiry: 2, cavepainting: 1, scaffold: 1 } },
};
export const withExtra = c => ({ ...c, PRESETS: { ...c.PRESETS, ...EXTRA } });
const opt = (k, d) => (args.find(a => a.startsWith('--' + k + '=')) || `--${k}=${d}`).split('=').slice(1).join('=');

export async function report3({ runs = 40, from = 0, content = CONTENT, decks = null, fight = 'v3', policy = 'v3', route = 'careful', quiet = false } = {}) {
  const ALL = Object.keys(content.PRESETS).filter(k => k !== 'custom');
  const out = {};
  for (const deck of (decks || ALL)) {
    const di = ALL.indexOf(deck);
    const o = out[deck] = { n: 0, won: 0, reach: { 1: 0, 2: 0, 3: 0 }, beat: { 1: 0, 2: 0, 3: 0 }, f: { 1: 0, 2: 0, 3: 0 }, lost: { 1: 0, 2: 0, 3: 0 }, turns: { 1: 0, 2: 0, 3: 0 }, gN: { 1: 0, 2: 0, 3: 0 }, gW: { 1: 0, 2: 0, 3: 0 }, deaths: {} };
    for (let i = from; i < from + runs; i++) {
      const A = runAdapter3(90000 + i * 613 + Math.max(0, di) * 29, { content });
      const r = await playRun3(A, { deck, route, fight, policy: policy === 'v3' ? POLICY3 : {} });
      o.n++; if (r.won) o.won++;
      const acts = new Set(r.fights.map(f => f.act)); for (const a of acts) o.reach[a]++;
      for (const f of r.fights) {
        o.f[f.act]++; o.lost[f.act] += f.hpLost || 0; o.turns[f.act] += f.turns;
        if (f.tier === 'guard') { o.gN[f.act]++; if (f.won) { o.gW[f.act]++; o.beat[f.act]++; } }
        if (!f.won) o.deaths[f.enc] = (o.deaths[f.enc] || 0) + 1;
      }
    }
  }
  if (!quiet) {
    const pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '-', f1 = (a, b) => b ? (a / b).toFixed(1) : '-';
    console.log(`bot v3 (fight ${fight}, policy ${policy}), ${runs} runs per deck from seed index ${from}`);
    console.log('deck      run won | beat G1  G2  G3 (of all runs) | HP lost/fight A1 A2 A3 | turns A1 A2 A3 | most deaths');
    for (const [d, o] of Object.entries(out)) {
      const top = Object.entries(o.deaths).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => k + ' ' + n).join(', ');
      console.log(`${d.padEnd(9)} ${pc(o.won, o.n).padStart(7)} | ${pc(o.beat[1], o.n).padStart(7)} ${pc(o.beat[2], o.n).padStart(4)} ${pc(o.beat[3], o.n).padStart(4)} | ${f1(o.lost[1], o.f[1]).padStart(17)} ${f1(o.lost[2], o.f[2]).padStart(4)} ${f1(o.lost[3], o.f[3]).padStart(4)} | ${f1(o.turns[1], o.f[1]).padStart(8)} ${f1(o.turns[2], o.f[2]).padStart(4)} ${f1(o.turns[3], o.f[3]).padStart(4)} | ${top}`);
    }
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const n = +opt('acts', 0), decks = opt('decks', '') ? opt('decks', '').split(',') : null;
  const r = await report3({ runs: +opt('runs', 40), from: +opt('from', 0), content: withExtra(applyPatches(scaled(n ? { ...CONTENT, RUN_ACTS: n } : CONTENT, parseScale(opt('scale', ''))), opt('patch', '').split(','))), decks, fight: opt('fight', 'v3'), policy: opt('policy', 'v3'), quiet: args.includes('--json') });
  if (args.includes('--json')) console.log(JSON.stringify(r));
}
