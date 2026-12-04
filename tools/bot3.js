// Balancing bot v3 (v5.10, Louis: "the bot is probably just bad"): a stronger player, so the numbers measure a good human.
// Fights: for every legal action (and ending the turn now) it plays the rest of the turn out with bot v2's greedy policy on a
// copy, lets the enemies act, and scores the position at the start of the next turn with bot v2's value. So it sees exactly
// what the enemies will do to it this turn (statuses, steals, Wither, the Spotlight) instead of estimating it.
// Runs: picks rewards by a card rating and the deck's needs, skips weak cards, scrapes starters, upgrades early.
// Deterministic: same seed, same choices.
import { snapshot, restore, options, decideAction, apply, value, valueFresh, NOSTORE, pickNode as pickNode2, choosePick } from './bot2.js';
import { decide as decide1, purse } from './bot.js';
import { engineRunAdapter } from './adapter.js';
import { crng } from './bot2.js';
export const runAdapter3 = (seed, opts = {}) => engineRunAdapter(seed, { ...opts, rng: crng(seed) });

/* ---------- fights ---------- */
// the rest of this turn with the greedy policy, then the enemies' turn; the value at the start of the next turn
async function turnOut(A) {
  for (let n = 0; n < 30 && !A.S.over; n++) { const o = await decideAction(A); if (!o) break; await apply(A, o); }
  if (!A.S.over) await A.end();
  if (A.S.over) return A.S.won ? 1e5 + A.P.hp * 10 : -1e5;
  return valueFresh(A);
}
async function decide3(A) {
  const W = A.W, opts = options(A);
  if (!opts.length) return null;
  const base = snapshot(W), store = W.store; W.store = NOSTORE;
  const uids = opts.map(o => o.c.uid);
  // ending the turn now is an option too
  let best = null, bv = await (async () => { await A.end(); return A.S.over ? (A.S.won ? 1e5 + A.P.hp * 10 : -1e5) : valueFresh(A); })();
  for (let i = 0; i < opts.length; i++) {
    restore(W, base);
    const o = opts[i], c = W.S.hand.find(x => x.uid === uids[i]);
    await apply(A, { ...o, c });
    const v = await turnOut(A);
    if (v > bv + 1e-6) { bv = v; best = i; }
  }
  restore(W, base, false); W.store = store;
  if (best === null) return null;
  const o = opts[best]; return { ...o, c: A.S.hand.find(x => x.uid === uids[best]) };
}
async function chooseCandle3(A) {
  const W = A.W; if (!W.candleWhy || !A.live().some(e => !W.candleWhy(e.i))) return null;
  const base = snapshot(W), store = W.store; W.store = NOSTORE;
  let best = null, bv = await turnOut(A);
  for (const e of A.live().map(x => x.i)) { restore(W, base); if (!W.setSpot(e)) continue; const v = await turnOut(A); if (v > bv + 0.5) { bv = v; best = e; } }
  restore(W, base, false); W.store = store; return best;
}
export async function playFight3(A, opts = {}) {
  const m = { unspent: 0, turns3: 0 };
  const maxTurns = opts.maxTurns || 40, hp0 = A.P.hp;
  while (!A.S.over && A.S.turn <= maxTurns) {
    if (A.S.spotOn && A.S.curios.includes('candle')) { const e = await chooseCandle3(A); if (e !== null) A.W.setSpot(e); }
    for (let n = 0; n < 30 && !A.S.over; n++) { const o = await decide3(A); if (!o) break; await apply(A, o); }
    if (A.S.over) break;
    if (A.S.turn >= 3) { m.unspent += A.P.ink; m.turns3++; }
    await A.end();
  }
  return { won: !!A.S.won, turns: A.S.turn, hp: A.P.hp, max: A.P.max, hpLost: hp0 - A.P.hp, paths: A.ES.map(e => e.path || '-'), st: { ...A.S.st }, m };
}

/* ---------- runs ---------- */
export async function playRun3(A, opts = {}) {
  const pol = opts.policy || {};
  await A.start(opts.deck);
  const out = { fights: [], elites: 0, act1: false };
  for (let step = 0; step < 80; step++) {
    const R = A.RUN; if (!R || R.over) break;
    const id = (pol.pickNode || pickNode2)(A, opts.route), n = R.map[id], act = R.act || 1;
    if (n.type === 'elite') out.elites++;
    const kind = await A.travel(id);
    if (kind === 'fight') {
      const f = await (opts.fight === 'v2' ? (await import('./bot2.js')).playFight2 : playFight3)(A, opts);
      out.fights.push({ act, enc: n.enc, tier: n.type, ...f });
      if (!A.S.won) { await A.defeat(); break; }
      const offer = A.offer(); await A.take((pol.pickReward || (await import('./bot.js')).pickReward)(A, offer));
      const nx = await A.afterFight();
      if (nx === 'transition') { out['act' + act] = true; const o = A.transitionOpts(); await A.transitionTake((pol.transition || (x => x[0]))(o, A)); }
      if (nx === 'complete') { out['act' + act] = true; break; }
    } else {
      const d = (pol.decide || decide1)(A, kind, n);
      const res = await A.node(kind, d, n); if (res === 'defeat') break;
    }
  }
  const R = A.RUN;
  return { ...out, won: !!R.won, act: R.act || 1, hp: R.hp, deck: R.deck.length };
}
export { choosePick, purse, decide3 as __decide3 };
