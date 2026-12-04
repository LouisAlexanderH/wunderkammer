// Balancing bot v2 (backlog 1.1): looks one action ahead. For every legal action (play a card on each target, ink a card,
// end the turn) it plays the action on a copy of the fight and scores the result: Vitality after the enemies' attacks,
// the work left to end every enemy (force, understanding, or study to Revealed then strike), ink, Works, Doubt, Faith.
// Deterministic: same seed, same choices. Bot v1 (bot.js) stays the regression driver; this one measures balance.
import { choosePick, pickNode as pickNode1, pickReward, decide, purse } from './bot.js';
import { engineAdapter, engineRunAdapter } from './adapter.js';

// mulberry32 with visible state, so a fight can be copied and restored (same numbers as engine/rng.js)
export function crng(seed) {
  const r = () => { r.a = (r.a + 0x6D2B79F5) >>> 0; let t = r.a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.a = (seed >>> 0) || 1; return r;
}
export const adapter2 = (seed, opts = {}) => engineAdapter(seed, { ...opts, rng: crng(seed) });
export const runAdapter2 = (seed, opts = {}) => engineRunAdapter(seed, { ...opts, rng: crng(seed) });

/* ---------- copy and restore a fight ---------- */
const NOSTORE = { get: (k, d) => d, set() {} };
function snapshot(W) {
  const node = W.S.node, defs = W.ES.map(e => e.def);
  W.S.node = null; W.ES.forEach(e => { e.def = null; });
  const data = structuredClone({ S: W.S, P: W.P, ES: W.ES, codex: W.codex, found: W.found, uid: W.uid, a: W.rng.a, run: W.RUN ? { scarabUsed: W.RUN.scarabUsed, curios: W.RUN.curios } : null, nodeCurio: node ? node.curio : undefined });
  W.S.node = node; W.ES.forEach((e, i) => { e.def = defs[i]; });
  return { data, node, defs };
}
function restore(W, s, fresh = true) {
  const d = fresh ? structuredClone(s.data) : s.data;
  W.S = d.S; W.S.node = s.node; W.P = d.P; W.ES = d.ES; W.ES.forEach((e, i) => { e.def = s.defs[i]; });
  W.codex = d.codex; W.found = d.found; W.uid = d.uid; W.rng.a = d.a;
  if (W.RUN && d.run) { W.RUN.scarabUsed = d.run.scarabUsed; W.RUN.curios = d.run.curios; }
  if (s.node) s.node.curio = d.nodeCurio;
}

/* ---------- scoring ---------- */
const isAtk = it => it.k === 'atk' || it.k === 'wave';
export function incoming(A) { let n = 0; for (const e of A.live()) { const it = A.intentOf(e); if (isAtk(it)) n += A.atkValue(e, it); } return n; }
// work left to end one enemy, in damage points (1 Insight = 2 damage, the 1 ink = 6 damage = 3 Insight baseline)
export function effort(W, e) {
  const R = W.R, half = e.def.half ? 0.5 : 1, rev = W.revealed(e);
  const vit = e.vit + e.guard + (e.def.rise && !e.risen ? e.def.rise : 0);
  const force = vit / ((rev ? R.revealMult : 1) * half);
  const und = (e.maxMys - e.mys) * 2;
  let hyb = Infinity;
  if (!rev && R.revealMult > 1) hyb = Math.max(0, Math.ceil(e.maxMys * R.revealAt) - e.mys) * 2 + vit / (R.revealMult * half);
  // soft minimum: the cheapest road counts most, but progress on the others still counts (study now, strike after Revealed)
  const T = 5, lo = Math.min(force, und, hyb);
  return lo - T * Math.log(Math.exp(-(force - lo) / T) + Math.exp(-(und - lo) / T) + (hyb === Infinity ? 0 : Math.exp(-(hyb - lo) / T)));
}
// per-turn value of each Work, measured once per decision by playing its tick on a copy (see workValues)
let WV = new Map();
export function value(A, noWorks = false) {
  const W = A.W, S = W.S, P = W.P;
  if (S.over) return S.won ? 10000 + P.hp * 10 : -10000;
  const hpAfter = P.hp - Math.max(0, incoming(A) - P.guard);
  if (hpAfter <= 0) return -5000 + hpAfter;
  let eff = 0, doubt = 0; for (const e of A.live()) { eff += effort(W, e); doubt += Math.min(e.doubt, 3); }
  // ink only counts up to what a hand can spend: average cost of the cards still in the fight times the hand size
  const pool = [...S.hand, ...S.draw, ...S.disc].map(c => A.CARDS[c.id].cost).filter(k => k !== null && k !== undefined);
  const spend = pool.length ? 5 * pool.reduce((s, k) => s + k, 0) / pool.length : 5;
  const raw = Math.min(10, spend + 0.5, W.R.baseInk + P.inkwell.reduce((s, c) => s + W.inkValue(c), 0));
  const inkW = Math.max(0.5, 4 - 0.5 * S.turn);
  const playable = S.hand.filter(c => !A.playBlock(c)).length;
  // cards that require discipline cards in the inkwell (Altarpiece, Sermon): inking toward the requirement has value while one is in the fight
  let req = 0;
  for (const c of [...S.hand, ...S.draw, ...S.disc]) {
    const mm = /Requires (\d) (\w+) in your inkwell/.exec(A.CARDS[c.id].text || '');
    if (mm) { const need = +mm[1], have = P.inkwell.filter(x => A.CARDS[x.id].disc === mm[2]).length; req = Math.max(req, Math.min(have, need) * 5); }
  }
  // a Work pays out every turn: its measured per-turn value times the turns the fight is likely to last (1 to 4)
  let works = 0;
  if (!noWorks) { const H = Math.max(1, Math.min(4, eff / 14)); for (const w of P.works) works += (WV.has(w.c.uid) ? WV.get(w.c.uid) : 5) * H; }
  return req + 1.5 * hpAfter - eff + raw * inkW + works + doubt * 2 + P.faith * 1.5 - P.hum.filter(h => h >= 5).length * 6 + playable * 0.5;
}

/* ---------- one decision ---------- */
export const DEBUG = { on: false, log: [] };
function options(A) {
  const S = A.S, P = A.P, live = A.live(), out = [];
  for (const c of S.hand) {
    if (!A.playBlock(c)) {
      if (A.CARDS[c.id].tg && live.length > 1) for (const e of live) out.push({ k: 'play', c, t: e.i });
      else out.push({ k: 'play', c, t: live[0] ? live[0].i : null });
    }
    if (P.inkActions > 0 && !A.inkBlock(c)) out.push({ k: 'ink', c });
  }
  return out;
}
const apply = (A, o) => (o.k === 'play' ? A.play(o.c, o.t) : A.ink(o.c));
async function workValues(A) {
  const W = A.W, map = new Map(), base = snapshot(W), store = W.store; W.store = NOSTORE;
  const v0 = value(A, true);
  const measure = async (uid, before) => {
    const w = W.P.works.find(x => x.c.uid === uid); if (!w) return;
    const d = A.CARDS[w.c.id];
    if (d.tick) await W.tickWork(w, false); else if (d.endTick) await d.endTick(W.g, w); else { map.set(uid, 5); return; }
    map.set(uid, Math.max(0, Math.min(40, value(A, true) - before)));
  };
  for (const uid of W.P.works.map(w => w.c.uid)) { restore(W, base); await measure(uid, v0); }
  for (const uid of W.S.hand.filter(c => A.CARDS[c.id].type === 'Work' && !A.playBlock(c)).map(c => c.uid)) {
    restore(W, base); const c = W.S.hand.find(x => x.uid === uid), l = A.live();
    await A.play(c, l[0] ? l[0].i : null); if (!W.S.over) await measure(uid, value(A, true));
  }
  restore(W, base, false); W.store = store; return map;
}
async function decideAction(A) {
  const W = A.W, opts = options(A);
  if (!opts.length) return null;
  WV = await workValues(A);
  const base = snapshot(W), store = W.store; W.store = NOSTORE;
  const v0 = value(A);
  // a play only has to do no harm (a card left in hand is discarded anyway); inking has to gain something
  let best = null, bv = -Infinity;
  const uids = opts.map(o => o.c.uid);
  for (let i = 0; i < opts.length; i++) {
    restore(W, base);
    const o = opts[i], c = W.S.hand.find(x => x.uid === uids[i]);
    await apply(A, { ...o, c });
    const v = value(A) - (o.k === 'play' ? v0 - 0.75 : v0 + 0.25);
    if (DEBUG.on) DEBUG.log.push(`${o.k} ${o.c.id}>${o.t} ${v.toFixed(1)} (now ${v0.toFixed(1)})`);
    if (v > bv) { bv = v; best = i; }
  }
  restore(W, base, false); W.store = store;
  if (best === null || bv <= 0) return null;
  const o = opts[best]; return { ...o, c: A.S.hand.find(x => x.uid === uids[best]) };
}

/* the Candle (v5.6): try the light on each living enemy, play the turn out greedily on a copy, keep the best */
async function chooseCandle(A) {
  const W = A.W; if (!W.candleWhy || !A.live().some(e => !W.candleWhy(e.i))) return null;
  const base = snapshot(W), store = W.store; W.store = NOSTORE;
  const turnValue = async () => { for (let n = 0; n < 30 && !W.S.over; n++) { const o = await decideAction(A); if (!o) break; await apply(A, o); } return W.S.over && W.S.won ? 1e6 : value(A); };
  let best = null, bv = await turnValue();
  for (const e of A.live().map(x => x.i)) { restore(W, base); if (!W.setSpot(e)) continue; const v = await turnValue(); if (v > bv + 0.5) { bv = v; best = e; } }
  restore(W, base, false); W.store = store; return best;
}

// plays one fight; returns result plus measurements
export async function playFight2(A, opts = {}) {
  const m = { unspent: 0, turns3: 0, inkStarter: 0, inkOther: 0 };
  const maxTurns = opts.maxTurns || 40, hp0 = A.P.hp;
  while (!A.S.over && A.S.turn <= maxTurns) {
    if (A.S.spotOn && A.S.curios.includes('candle')) { const e = await chooseCandle(A); if (e !== null) A.W.setSpot(e); }
    for (let n = 0; n < 30 && !A.S.over; n++) {
      const o = await decideAction(A);
      if (!o) break;
      if (o.k === 'ink') { if (A.CARDS[o.c.id].rar === 'Starter') m.inkStarter++; else m.inkOther++; }
      await apply(A, o);
    }
    if (A.S.over) break;
    if (A.S.turn >= 3) { m.unspent += A.P.ink; m.turns3++; }
    await A.end();
  }
  return { won: !!A.S.won, turns: A.S.turn, hp: A.P.hp, max: A.P.max, hpLost: hp0 - A.P.hp, paths: A.ES.map(e => e.path || '-'), st: { ...A.S.st }, m };
}

/* ---------- runs ---------- */
// route style: 'careful' takes elites above 75% Vitality (as bot v1), 'greedy' above 50%
function pickNode(A, style) {
  if (style !== 'greedy') return pickNode1(A);
  const R = A.RUN, ids = A.reachable(), hpr = R.hp / R.max;
  const sc = n => n.type === 'elite' ? (hpr > .5 ? 70 : -50) : n.type === 'refuge' ? (hpr < .5 ? 90 : 15) : { std: 50, easy: 40, event: 46, find: 36, shop: purse(R) >= 35 ? 48 : 8, pal: 30, resto: 38 }[n.type] ?? 100;
  let best = ids[0], bv = -Infinity; for (const id of ids) { const v = sc(R.map[id]); if (v > bv) { bv = v; best = id; } }
  return best;
}
export async function playRun2(A, opts = {}) {
  await A.start(opts.deck);
  const out = { fights: [], elites: 0, act1: false };
  for (let step = 0; step < 60; step++) {
    const R = A.RUN; if (!R || R.over) break;
    const id = pickNode(A, opts.route), n = R.map[id], act = R.act || 1;
    if (n.type === 'elite') out.elites++;
    const kind = await A.travel(id);
    if (kind === 'fight') {
      const f = await playFight2(A, opts);
      out.fights.push({ act, enc: n.enc, tier: n.type, ...f });
      if (!A.S.won) { await A.defeat(); break; }
      const offer = A.offer(); await A.take(pickReward(A, offer));
      const nx = await A.afterFight();
      if (nx === 'transition') { out['act' + act] = true; const o = A.transitionOpts(); await A.transitionTake(o[0]); }
      if (nx === 'complete') { out['act' + act] = true; break; } // a one-act run (RUN_ACTS 1) ends at the Act I Guardian
    } else {
      const d = decide(A, kind, n);
      const res = await A.node(kind, d, n); if (res === 'defeat') break;
    }
  }
  const R = A.RUN;
  return { ...out, won: !!R.won, act: R.act || 1, hp: R.hp, deck: R.deck.length };
}
export { choosePick };
export { snapshot, restore, options, decideAction, apply, chooseCandle, NOSTORE, pickNode, workValues };
// the value with the Works measured in this very position (bot v3 compares positions after different futures, so a Work
// value left over from another position would bias it; found in v5.11: a stale value made it end turns without playing)
export async function valueFresh(A) { if (A.W.S.over) return value(A); WV = await workValues(A); return value(A); }
