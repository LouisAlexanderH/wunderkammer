// Balance report with bot v2 (backlog 1.1): per start deck and act, the numbers the G1 gate asks for.
//   node tools/report.mjs [--runs=40] [--route=careful|greedy] [--acts=2] [--scale=cave:vit=1.2,mys=1.1,atk=1.1;egypt:atk=1.2]
// --acts: how many acts a run plays (content RUN_ACTS; 2 adds Act II, The Workshop)
// Act I won: share of runs that beat the Act I Guardian. Paths: how enemies ended (understanding / force).
// Unspent ink: ink left at the end of a turn with no playable card in hand, from turn 3.
import { runAdapter2, playRun2 } from './bot2.js';
import { CONTENT } from '../content/index.js';

const args = process.argv.slice(2);
const opt = (k, d) => (args.find(a => a.startsWith('--' + k + '=')) || `--${k}=${d}`).split('=').slice(1).join('=');
const N = +opt('runs', 40), ROUTE = opt('route', 'careful');
const ACT_OF = {}; for (const e of Object.values(CONTENT.ENC)) for (const f of e.foes) ACT_OF[f] = e.act;

// enemy numbers scaled per act (or per enemy key, which wins), for tuning: vit (Vitality, Guard, rise), mys (Mystery, Obscure), atk (attacks and their boosts)
export function scaled(content, spec) {
  if (!spec) return content;
  const FOES = {};
  for (const [k, d0] of Object.entries(content.FOES)) {
    const s = spec[k] || spec[ACT_OF[k]] || {}, v = s.vit || 1, m = s.mys || 1, a = s.atk || 1, r = x => Math.max(1, Math.round(x));
    const d = { ...d0, vit: r(d0.vit * v), mys: r(d0.mys * m) };
    if (d0.rise) d.rise = r(d0.rise * v); if (d0.startGuard) d.startGuard = r(d0.startGuard * v);
    d.pattern = d0.pattern.map(it => {
      const o = { ...it };
      if (['atk', 'roar', 'esc', 'howl', 'pest'].includes(it.k) && it.n) o.n = r(it.n * a);
      if (['guard', 'lurk'].includes(it.k) && it.n) o.n = r(it.n * v);
      if (it.k === 'lurk' && it.b) o.b = r(it.b * a);
      if (it.k === 'obscure' && it.n) o.n = r(it.n * m);
      return o;
    });
    FOES[k] = d;
  }
  return { ...content, FOES };
}
export function parseScale(str) {
  if (!str) return null; const out = {};
  for (const part of str.split(';')) { const [act, kv] = part.split(':'); out[act] = {}; for (const p of kv.split(',')) { const [k, v] = p.split('='); out[act][k] = +v; } }
  return out;
}

export async function report({ runs = N, route = ROUTE, content = CONTENT, quiet = false, decks = null } = {}) {
  const DECKS = Object.keys(content.PRESETS).filter(k => k !== 'custom');
  const out = {};
  for (const deck of DECKS) {
    if (decks && !decks.includes(deck)) continue;
    const A0 = () => ({ f: 0, w: 0, lost: 0, turns: 0, und: 0, foes: 0, guardW: 0, guardN: 0 });
    const o = out[deck] = { n: 0, act1: 0, act2: 0, won: 0, elites: 0, acts: { 1: A0(), 2: A0(), 3: A0() }, un: 0, t3: 0 };
    for (let i = 0; i < runs; i++) {
      const r = await playRun2(runAdapter2(90000 + i * 613 + DECKS.indexOf(deck) * 29, { content }), { deck, route });
      o.n++; if (r.act1) o.act1++; if (r.act2) o.act2++; if (r.won) o.won++; o.elites += r.elites;
      for (const f of r.fights) {
        const a = o.acts[f.act]; if (!a) continue;
        a.f++; if (f.won) a.w++; a.lost += f.max === undefined ? 0 : (f.won ? 0 : 0); a.turns += f.turns;
        a.foes += f.paths.length; a.und += f.paths.filter(p => p === 'understanding').length;
        a.lost += f.hpLost || 0;
        if (f.tier === 'guard') { a.guardN++; if (f.won) a.guardW++; }
        o.un += f.m.unspent; o.t3 += f.m.turns3;
      }
    }
  }
  if (!quiet) {
    const pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '-', f1 = (a, b) => b ? (a / b).toFixed(1) : '-';
    console.log(`bot v2, ${runs} runs per deck, route ${route}`);
    console.log('deck      Act I won  run won | Act I: turns  HP lost  understood  Guardian | Act II: turns  HP lost  understood  Guardian | elites/run  unspent ink');
    const tot = { act1: 0, won: 0, n: 0, und: 0, foes: 0 };
    for (const [d, o] of Object.entries(out)) {
      const a1 = o.acts[1], a2 = o.acts[2];
      console.log(`${d.padEnd(9)} ${pc(o.act1, o.n).padStart(9)} ${pc(o.won, o.n).padStart(8)} | ${f1(a1.turns, a1.f).padStart(12)} ${f1(a1.lost, a1.f).padStart(8)} ${pc(a1.und, a1.foes).padStart(11)} ${pc(a1.guardW, a1.guardN).padStart(9)} | ${f1(a2.turns, a2.f).padStart(13)} ${f1(a2.lost, a2.f).padStart(8)} ${pc(a2.und, a2.foes).padStart(11)} ${pc(a2.guardW, a2.guardN).padStart(9)} | ${f1(o.elites, o.n).padStart(10)} ${f1(o.un, o.t3).padStart(12)}`);
      tot.act1 += o.act1; tot.won += o.won; tot.n += o.n; tot.und += a1.und + a2.und; tot.foes += a1.foes + a2.foes;
    }
    console.log(`all       ${pc(tot.act1, tot.n).padStart(9)} ${pc(tot.won, tot.n).padStart(8)} | enemies ended by understanding: ${pc(tot.und, tot.foes)}`);
    if (Object.values(out).some(o => o.acts[3].f)) {
      console.log('deck      Act II won | Act III: turns  HP lost  understood  Guardian | Act III won of runs reaching it');
      for (const [d, o] of Object.entries(out)) { const a3 = o.acts[3]; console.log(`${d.padEnd(9)} ${pc(o.act2, o.n).padStart(10)} | ${f1(a3.turns, a3.f).padStart(14)} ${f1(a3.lost, a3.f).padStart(8)} ${pc(a3.und, a3.foes).padStart(11)} ${pc(a3.guardW, a3.guardN).padStart(9)} | ${pc(o.won, o.act2).padStart(10)}`); }
    }
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) { const c = scaled(CONTENT, parseScale(opt('scale', ''))), n = +opt('acts', 0); await report({ content: n ? { ...c, RUN_ACTS: n } : c }); }
