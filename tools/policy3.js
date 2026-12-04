// Run decisions for bot v3 (v5.10): a careful human's habits instead of bot v1's "take the rarest card".
// Card worth comes from tools/rating-<base>.json (tools/rate.mjs: Vitality saved per fight by one more copy, measured on the
// default starter, the Philosopher and the Artist budget-6 deck); the deck's disciplines decide how the three are mixed.
import fs from 'fs';
import { decide as decide1, purse } from './bot.js';
import { canUpgrade } from '../content/cards.js';

const load = b => { try { return JSON.parse(fs.readFileSync(new URL(`./rating-${b}.json`, import.meta.url))); } catch (e) { return { add: {}, remove: {} }; } };
const RT = { starter: load('starter'), phil6: load('phil6'), art6: load('art6') };
const STARTER_UP = { rebuttal: 1.2, inquiry: 1.0, shelter: 0.9 }; // what upgrading a starter is worth, roughly (+2 damage, +1 Insight, +2 Guard)

function mix(A) {
  const d = A.RUN.deck.filter(x => A.CARDS[x.id].rar !== 'Starter'), n = d.length || 1;
  const p = d.filter(x => A.CARDS[x.id].disc === 'Philosophers').length / n, a = d.filter(x => A.CARDS[x.id].disc === 'Artists').length / n;
  const w = Math.min(1, d.length / 4); // a mostly-starter deck is judged as a starter deck
  return { s: 1 - w * (p + a), p: w * p, a: w * a };
}
export function rating(A, id) {
  const m = mix(A), g = k => (RT[k].add[id] ?? 0);
  return m.s * g('starter') + m.p * g('phil6') + m.a * g('art6');
}
const removeValue = (A, id) => { const m = mix(A), g = k => (RT[k].remove[id] ?? 0); return A.CARDS[id].type === 'Curse' ? 6 : m.s * g('starter') + m.p * g('phil6') + m.a * g('art6'); };
const upValue = (A, x) => (x.up || !canUpgrade(A.CARDS[x.id])) ? -Infinity : (STARTER_UP[x.id] ?? Math.max(0.5, 0.5 * rating(A, x.id) + 0.8));
const bestIdx = (deck, f) => { let bi = -1, bv = -Infinity; deck.forEach((x, i) => { const v = f(x, i); if (v > bv) { bv = v; bi = i; } }); return { i: bi, v: bv }; };
// a card is worth taking when it beats what one more card costs a deck of this size
const takeBar = A => 0.15 + 0.03 * Math.max(0, A.RUN.deck.length - 12);

export function pickReward(A, offer) {
  let best = -1, bv = -Infinity; offer.forEach((id, i) => { const v = rating(A, id); if (v > bv) { bv = v; best = i; } });
  return bv > takeBar(A) ? best : -1;
}
export function pickNode(A) {
  const R = A.RUN, ids = A.reachable(), hpr = R.hp / R.max;
  const sc = n => {
    switch (n.type) {
      case 'refuge': return hpr < .6 ? 95 : 25;
      case 'elite': return hpr > .7 ? 62 : hpr > .55 ? 30 : -50;
      case 'std': return 50; case 'easy': return 46; case 'event': return 47; case 'find': return 40;
      case 'shop': return purse(R) >= 60 ? 58 : purse(R) >= 35 ? 45 : 8; case 'pal': return 42; case 'resto': return 44; default: return 100;
    }
  };
  let best = ids[0], bv = -Infinity; for (const id of ids) { const v = sc(R.map[id]); if (v > bv) { bv = v; best = id; } }
  return best;
}
export function decide(A, kind, node) {
  const R = A.RUN, d = R.deck, hpr = R.hp / R.max;
  switch (kind) {
    case 'refuge': { const u = bestIdx(d, x => upValue(A, x)); return hpr < .62 || u.i < 0 ? { choice: 'rest' } : { choice: 'up', idx: u.i }; }
    case 'resto': { const u = bestIdx(d, x => upValue(A, x)); return u.i >= 0 ? { choice: 'up', idx: u.i } : { choice: 'leave' }; }
    case 'pal': { const r = bestIdx(d, x => removeValue(A, x.id)); return d.length > 6 && r.v > 0 ? { choice: 'scrape', idx: r.i } : { choice: 'leave' }; }
    case 'find': return rating(A, node.card) > takeBar(A) ? { choice: 'take' } : { choice: 'leave' };
    case 'shop': {
      const st = node.stock, acts = []; let f = purse(R); const price = A.SHOP_PRICE, sp = k => price[k];
      const cards = st.cards.filter(id => !st.sold.includes(id)).map(id => ({ id, v: rating(A, id), p: sp(A.CARDS[id].rar) })).filter(c => c.v > takeBar(A) + 0.4).sort((a, b) => b.v - a.v);
      const rm = price.remove + 25 * (R.removals || 0), r = bestIdx(d, x => removeValue(A, x.id));
      // a strong card first, then a scrape, then a second card or the curiosity
      if (cards[0] && cards[0].v > 1.2 && f >= cards[0].p) { acts.push({ buy: cards[0].id }); f -= cards[0].p; cards.shift(); }
      if (!st.removed && f >= rm && d.length > 6 && r.v > 0.3) { acts.push({ remove: r.i }); f -= rm; }
      if (cards[0] && f >= cards[0].p) { acts.push({ buy: cards[0].id }); f -= cards[0].p; }
      if (st.curio && !st.curioSold && f >= price.curio) { acts.push({ curio: 1 }); f -= price.curio; }
      return { choice: 'shop', acts };
    }
    case 'razor': case 'stilllife': case 'weighing': {
      const r = bestIdx(d, x => removeValue(A, x.id));
      if (kind === 'stilllife') return hpr < .45 ? { choice: 'fruit' } : d.length > 6 && r.v > 0 ? { choice: 'skull', idx: r.i } : { choice: 'hourglass' };
      if (kind === 'razor') return d.length > 6 && r.v > 0 ? { choice: 'shave', idx: r.i } : { choice: 'keep' };
      return d.length > 6 && r.v > 0 ? { choice: 'confess', idx: r.i } : { choice: 'claim' };
    }
  }
  return decide1(A, kind, node);
}
export const POLICY3 = { pickReward, pickNode, decide };
