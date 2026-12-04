// Balancing bot v1: deterministic, reads only game state, never randomness.
// It drives any build through an adapter (A) with the same shape: the v1.6 oracle or the modular engine.

const D = (A, c) => (A.W && A.W.D ? A.W.D(c) : A.CARDS[c.id]);   // an upgraded card reads its upgrade (R1)
const canUpgrade = d => !!d.up || (['Strike', 'Guard', 'Study'].includes(d.type) && /\[[DGI]:/.test(d.text));   // as content/cards.js

export function incoming(A) {
  let n = 0;
  for (const e of A.live()) {
    const it = A.intentOf(e);
    if (it.k === 'atk' || it.k === 'wave') n += A.atkValue(e, it);
  }
  return n;
}

// effort to end an enemy by force (Vitality plus Guard) or by understanding (missing Mystery, Insight counts double)
function effort(e) {
  const force = e.vit + e.guard + (e.def.rise && !e.risen ? e.def.rise : 0);
  const und = (e.maxMys - e.mys) * 2;
  return { force, und, best: Math.min(force, und), path: und < force ? 'und' : 'force' };
}

export function target(A) {
  const l = A.live();
  if (!l.length) return null;
  let best = l[0], bv = Infinity;
  for (const e of l) { const v = effort(e).best; if (v < bv) { bv = v; best = e } }
  return best;
}

function score(A, c, t, inc) {
  const d = D(A, c), P = A.P;
  const path = t ? effort(t).path : 'force';
  let s = 0;
  switch (d.type) {
    case 'Work': s = P.works.length < 3 ? 100 : 12; break;
    case 'Token': s = 95; break;
    case 'Skill': s = /Draw|draw/.test(d.text) ? 80 : 40; break;
    case 'Guard': s = inc > P.guard ? 60 : 6; break;
    case 'Strike': s = path === 'force' ? 50 : 18; break;
    case 'Study': s = path === 'und' ? 50 : 18; break;
    default: s = 10;
  }
  const k = A.costOf(c);
  return s + (k || 0) * 2;
}

export function choosePlay(A) {
  const t = target(A), inc = incoming(A);
  let best = null, bv = -1;
  for (const c of A.S.hand) {
    if (A.playBlock(c)) continue;
    const v = score(A, c, t, inc);
    if (v > bv) { bv = v; best = c }
  }
  if (!best) return null;
  const d = D(A, best);
  return { c: best, t: d.tg && t ? t.i : null };
}

// policy 'careful' (default, bot v1): ink the weakest card while income is below 5.
// policy 'greedy': ink a Curse or Starter every turn to thin the deck (how a player strips it), otherwise as careful.
export function chooseInk(A, policy = 'careful') {
  if (A.P.inkActions < 1) return null;
  const hand = A.S.hand.filter(c => !A.inkBlock(c));
  if (!hand.length) return null;
  const curse = hand.find(c => D(A, c).type === 'Curse');
  if (curse) return curse;
  if (policy === 'greedy') {
    if (A.S.hand.length < 2) return null;
    const st = hand.filter(c => D(A, c).rar === 'Starter');
    if (st.length) { const t = target(A), inc = incoming(A); return st.sort((a, b) => score(A, a, t, inc) - score(A, b, t, inc) || a.uid - b.uid)[0]; }
    if (A.income() >= 5) return null;
  } else if (A.income() >= 5 || A.S.hand.length < 3) return null;
  const t = target(A), inc = incoming(A);
  let worst = null, wv = Infinity;
  for (const c of hand) {
    const d = D(A, c);
    if (!d.ink) continue;
    const v = score(A, c, t, inc) - (d.marg ? 15 : 0);
    if (v < wv) { wv = v; worst = c }
  }
  return worst;
}

// a card picked from a list during an effect (Blot, Recollection, Tithe): the first by a stable rule
export function choosePick(A, list) {
  const rank = c => { const d = D(A, c); return d.type === 'Work' ? 0 : d.type === 'Token' ? 1 : d.type === 'Skill' ? 2 : d.type === 'Curse' ? 9 : 3 };
  return [...list].sort((a, b) => rank(a) - rank(b) || a.uid - b.uid)[0];
}

// plays one whole fight; returns a compact trace for the regression
export async function playFight(A, opts = {}) {
  const trace = [];
  const snap = tag => trace.push(tag + '|' + A.S.turn + '|' + A.P.hp + '|' + A.P.ink + '|' + A.P.guard + '|' + A.ES.map(e => e.vit + '/' + e.mys + '/' + e.guard + '/' + e.doubt + (e.dead ? 'x' : '')).join(','));
  const maxTurns = opts.maxTurns || 40;
  while (!A.S.over && A.S.turn <= maxTurns) {
    snap('T');
    if (opts.onTurn) opts.onTurn(A);
    const ic = chooseInk(A, opts.ink);
    if (ic) { trace.push('ink ' + ic.id); await A.ink(ic); }
    for (let n = 0; n < 25 && !A.S.over; n++) {
      const p = choosePlay(A);
      if (!p) break;
      trace.push('play ' + p.c.id + '>' + p.t);
      await A.play(p.c, p.t);
    }
    if (A.S.over) break;
    if (opts.onEnd) opts.onEnd(A);
    trace.push('end');
    await A.end();
  }
  snap('F');
  return {
    won: !!A.S.won, over: !!A.S.over, turns: A.S.turn, hp: A.P.hp,
    paths: A.ES.map(e => e.path || '-').join(','),
    st: { ...A.S.st }, ink: A.income(), trace,
  };
}

/* ---------- runs ---------- */
const RANK = { Rare: 3, Uncommon: 2, Common: 1 };
const isCurse = (A, x) => A.CARDS[x.id].type === 'Curse' || x.id === 'illusion';
const upg = (A, x) => !x.up && canUpgrade(A.CARDS[x.id]);
const firstIdx = (deck, f) => deck.findIndex(f);
// the run purse: Ducats since v4.0 (R.duc); the v1.6 oracle still keeps it in R.frag. Logs keep the label 'frag' so the v1.6 reference stays comparable
export const purse = R => (R.duc !== undefined ? R.duc : R.frag) || 0;
// the weakest card to lose: a curse, then a Rebuttal, then any starter
const weakest = (A, deck) => { let i = firstIdx(deck, x => isCurse(A, x)); if (i < 0) i = firstIdx(deck, x => x.id === 'rebuttal'); if (i < 0) i = firstIdx(deck, x => A.CARDS[x.id].rar === 'Starter'); return i; };

export function pickNode(A) {
  const R = A.RUN, ids = A.reachable(), hpr = R.hp / R.max;
  const sc = n => {
    switch (n.type) {
      case 'refuge': return hpr < .7 ? 90 : 20;
      case 'elite': return hpr > .75 ? 60 : -50;
      case 'std': return 50; case 'easy': return 44; case 'event': return 46; case 'find': return 36;
      case 'shop': return purse(R) >= 35 ? 48 : 8; case 'pal': return 30; case 'resto': return 38; default: return 100;
    }
  };
  let best = ids[0], bv = -Infinity;
  for (const id of ids) { const v = sc(R.map[id]); if (v > bv) { bv = v; best = id; } }
  return best;
}
export function pickReward(A, offer) {
  const R = A.RUN, discs = new Set(R.deck.map(x => A.CARDS[x.id].disc));
  let best = -1, bv = -1;
  offer.forEach((id, i) => { const d = A.CARDS[id]; const v = RANK[d.rar] * 10 + (discs.has(d.disc) ? 5 : 0); if (v > bv) { bv = v; best = i; } });
  if (best >= 0 && R.deck.length >= 18 && A.CARDS[offer[best]].rar === 'Common') return -1;
  return best;
}
export function decide(A, kind, node) {
  const R = A.RUN, d = R.deck, hpr = R.hp / R.max;
  switch (kind) {
    case 'refuge': { const i = firstIdx(d, x => upg(A, x)); return hpr < .75 || i < 0 ? { choice: 'rest' } : { choice: 'up', idx: i }; }
    case 'pal': { const i = weakest(A, d); return d.length > 5 && i >= 0 ? { choice: 'scrape', idx: i } : { choice: 'leave' }; }
    case 'find': return d.length < 16 ? { choice: 'take' } : { choice: 'leave' };
    case 'plato': {
      const studies = d.map((x, i) => i).filter(i => A.CARDS[d[i].id].type === 'Study' && upg(A, d[i]));
      if (R.hp > 24 && studies.length) return { choice: 'climb', picks: studies.slice(0, 2) };
      if (R.hp > 36) return { choice: 'free' };
      return { choice: 'stay' };
    }
    case 'resto': { const i = firstIdx(d, x => upg(A, x)); return i >= 0 ? { choice: 'up', idx: i } : { choice: 'leave' }; }
    case 'shop': {
      const st = node.stock, acts = []; let f = purse(R); const price = A.SHOP_PRICE;
      const card = st.cards.filter(id => !st.sold.includes(id)).sort((a, b) => RANK[A.CARDS[b].rar] - RANK[A.CARDS[a].rar])[0];
      if (card && d.length < 18 && f >= price[A.CARDS[card].rar]) { acts.push({ buy: card }); f -= price[A.CARDS[card].rar]; }
      if (st.curio && !st.curioSold && f >= price.curio) { acts.push({ curio: 1 }); f -= price.curio; }
      const rm = price.remove + 25 * (R.removals || 0), wi = weakest(A, d);
      if (!st.removed && f >= rm && d.length > 5 && wi >= 0) acts.push({ remove: wi });
      return { choice: 'shop', acts };
    }
    case 'weighing': { const i = weakest(A, d); return d.length > 5 && i >= 0 ? { choice: 'confess', idx: i } : { choice: 'claim' }; }
    case 'scribe': {
      if (R.hp > 30) { let i = firstIdx(d, x => A.CARDS[x.id].rar === 'Rare'); if (i < 0) i = firstIdx(d, x => A.CARDS[x.id].rar === 'Uncommon'); if (i >= 0) return { choice: 'copy', idx: i }; }
      return { choice: 'leave' };
    }
    case 'reeds': return hpr < .6 ? { choice: 'rest' } : R.hp > 20 ? { choice: 'plough' } : { choice: 'row' };
    case 'bales': return hpr < .5 ? { choice: 'away' } : R.hp > 24 ? { choice: 'reason', pick: 0 } : { choice: 'chance' };
    case 'razor': { const i = weakest(A, d); return d.length > 5 && i >= 0 ? { choice: 'shave', idx: i } : { choice: 'keep' }; }
    // Act II, The Workshop (v4.3): only reached when a journey has two acts, so the v1.6 parity runs never see these
    case 'loved': return hpr < .7 ? { choice: 'loved' } : { choice: 'feared' };
    case 'dignity': {
      const a = weakest(A, d), b = a < 0 ? -1 : firstIdx(d, (x, j) => j !== a && A.CARDS[x.id].rar === 'Starter');
      if (d.length > 6 && a >= 0 && b >= 0) { const ph = d.filter(x => A.CARDS[x.id].disc === 'Philosophers').length, ar = d.filter(x => A.CARDS[x.id].disc === 'Artists').length; return { choice: 'rise', picks: [a, b], disc: ar > ph ? 'Artists' : 'Philosophers' }; }
      const i = firstIdx(d, x => upg(A, x)); return { choice: 'stay', picks: i >= 0 ? [i] : [] };
    }
    case 'patron': return { choice: 'contract' };
    // Act III, The Cabinet (v5.6)
    case 'wager': return R.max >= 50 && R.hp > 20 ? { choice: 'wager' } : purse(R) >= 40 ? { choice: 'bargain' } : { choice: 'decline' };
    case 'demon': {
      if (d.some(x => isCurse(A, x)) && d.length > 8) return { choice: 'doubt' };
      const i = firstIdx(d, x => A.CARDS[x.id].type === 'Study' && upg(A, x)); if (i >= 0 && hpr >= .5) return { choice: 'certainty', idx: i };
      return { choice: 'sleep' };
    }
    case 'stilllife': { if (hpr < .45) return { choice: 'fruit' }; const i = weakest(A, d); return d.length > 5 && i >= 0 ? { choice: 'skull', idx: i } : { choice: 'hourglass' }; }
    case 'dance': { const ci = firstIdx(d, x => A.CARDS[x.id].type === 'Curse'); if (ci >= 0 && purse(R) >= 50) return { choice: 'pay', idx: ci }; return R.max >= 56 && hpr > .5 ? { choice: 'join' } : { choice: 'watch' }; }
  }
  return { choice: 'leave' };
}

// plays a whole run; returns a compact trace of decisions and fights
export async function playRun(A, opts = {}) {
  await A.start(opts.deck);
  const log = [];
  for (let step = 0; step < 60; step++) {
    const R = A.RUN; if (!R || R.over) break;
    const id = pickNode(A), n = R.map[id];
    log.push('go ' + R.act + ':' + n.row + ' ' + n.type + (n.enc ? ':' + n.enc : '') + (n.ev ? ':' + n.ev : ''));
    const kind = await A.travel(id);
    if (kind === 'fight') {
      const f = await playFight(A, opts.fight);
      log.push('fight ' + (f.won ? 'won' : 'lost') + ' t' + f.turns + ' hp' + f.hp + ' ' + f.paths + ' #' + f.trace.length);
      log.push(...f.trace.map(t => '  ' + t));
      if (!A.S.won) { await A.defeat(); break; }
      const offer = A.offer(); const i = pickReward(A, offer); log.push('reward ' + offer.join(',') + ' > ' + i); // an elite's curiosity shows in the next state line
      await A.take(i);
      const nx = await A.afterFight(); log.push('after ' + nx + ' frag' + purse(A.RUN));
      if (nx === 'transition') { const o = A.transitionOpts(); log.push('transition ' + o.join(',')); await A.transitionTake(o[0]); }
      if (nx === 'complete') break;
    } else {
      const d = decide(A, kind, n); log.push('node ' + kind + ' ' + JSON.stringify(d));
      const res = await A.node(kind, d, n); if (res === 'defeat') break;
    }
    log.push('state hp' + A.RUN.hp + ' frag' + purse(A.RUN) + ' deck' + A.RUN.deck.map(x => x.id + (x.up ? '+' : '')).join(',') + ' cur' + (A.RUN.curios || []).join(','));
  }
  const R = A.RUN;
  return { won: !!R.won, over: !!R.over, act: R.act || 1, hp: R.hp, frag: purse(R), deck: R.deck.length, log };
}
