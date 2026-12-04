// Run rules: map, nodes, events, Market, curiosities, act transition, end of run. No screen access.
// Each node action returns what the screen should show next: 'map', 'defeat', or a result object.
import { seeded } from './rng.js';

export function installRun(W) {
  const { CARDS, PRESETS, LAUNCH, UPV, NODE, REFUGE_HEAL, SHOP_PRICE, CURIO, MAP_ROWS, MAP_MUST, ACT_EVENTS } = W.C;
  const saveRun = () => W.store.set('wk-run', W.RUN);
  const found = id => { W.found[id] = (W.found[id] || 0) + 1; W.store.set('wk-found', W.found); };
  // content without per-card upgrades (the v1.6 reference) falls back to the general rule
  const canUp = W.C.canUpgrade || (d => ['Strike', 'Guard', 'Study'].includes(d.type) && /\[[DGI]:/.test(d.text));
  const upText = W.C.upgradedText || (d => d.text.replace(/\[([DGI]):(\d+)\]/g, (m, k, n) => `[${k}:${+n + UPV[k]}]`));
  const upgradable = x => !x.up && canUp(CARDS[x.id]);

  /* the act: rows of choices, a fixed Refuge before the Guardian, the Guardian at the top */
  function genMap(seed, discs, act) {
    act = act || 1;
    if (W.C.MAP_RULES && W.C.MAP_RULES[act]) return genMapRules(seed, W.C.MAP_RULES[act]);
    const r = seeded(seed), pick = a => a[Math.floor(r() * a.length)];
    const evs = [...ACT_EVENTS]; for (let i = evs.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [evs[i], evs[j]] = [evs[j], evs[i]]; }
    /* reading a template with a choice of encounters draws from the map seed, exactly as often as v1.6 did */
    const make = t => { const o = { type: t.type }; if (t.enc !== undefined) o.enc = Array.isArray(t.enc) ? pick(t.enc) : t.enc; if (t.ev) o.ev = t.ev; if (t.evi !== undefined) o.ev = evs[t.evi]; return o; };
    const rows = MAP_ROWS[act === 2 ? 2 : 1], mustRows = MAP_MUST[act === 2 ? 2 : 1];
    const nodes = [];
    rows.forEach((row, ri) => {
      const n = row.length === 1 ? 1 : r() < .3 ? 2 : 3; const opts = row.slice();
      for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
      const must = mustRows[ri] || null;
      if (must && opts.slice(0, n).every(f => make(f).type !== must)) { const e = opts.findIndex(f => make(f).type === must); [opts[0], opts[e]] = [opts[e], opts[0]]; }
      opts.slice(0, n).forEach((f, i) => {
        const o = make(f); o.id = nodes.length; o.row = ri; o.lane = n === 1 ? .5 : n === 2 ? [.32, .68][i] : [.18, .5, .82][i]; o.lane += (n === 1 ? 0 : (r() - .5) * .06); o.out = [];
        if (o.type === 'find') { const pool = Object.keys(CARDS).filter(id => CARDS[id].rar === 'Uncommon' && LAUNCH.includes(CARDS[id].disc) && !CARDS[id].req); o.card = pick(pool); }
        nodes.push(o);
      });
    });
    /* links: to nodes in the next row that are close enough; every node keeps at least one way in and out */
    for (let ri = 0; ri < rows.length - 1; ri++) {
      const A = nodes.filter(n => n.row === ri), B = nodes.filter(n => n.row === ri + 1);
      A.forEach(a => B.forEach(b => { if (Math.abs(a.lane - b.lane) <= .36) a.out.push(b.id); }));
      A.forEach(a => { if (!a.out.length) { const b = B.reduce((m, b) => Math.abs(b.lane - a.lane) < Math.abs(m.lane - a.lane) ? b : m); a.out.push(b.id); } });
      B.forEach(b => { if (!A.some(a => a.out.includes(b.id))) { const a = A.reduce((m, a) => Math.abs(a.lane - b.lane) < Math.abs(m.lane - b.lane) ? a : m); a.out.push(b.id); } });
    }
    return nodes;
  }

  /* rule-based act map (content MAP_RULES[act], v3.1): the kind of each place is drawn per row from weights and limits,
     a few kinds are guaranteed once, encounters come from per-tier bags (each comes up before any repeats),
     and no enemy appears in two fights in a row on any path. Acts without rules keep their fixed templates. */
  function genMapRules(seed, R) {
    const r = seeded(seed), pick = a => a[Math.floor(r() * a.length)];
    const shuffled = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const weighted = w => { const t = w.reduce((s, x) => s + x[1], 0); let k = r() * t; for (const x of w) { k -= x[1]; if (k < 0) return x[0]; } return w[w.length - 1][0]; };
    const FIGHT = { easy: 1, std: 1, elite: 1 }, count = {}, nodes = [];
    const lanesOf = n => n === 1 ? [.5] : n === 2 ? [.32, .68] : n === 3 ? [.18, .5, .82] : [.14, .38, .62, .86];
    /* guaranteed kinds: each lands in one of its rows, chosen up front */
    const forced = {}; for (const f of R.force || []) { const ri = pick(f.rows); (forced[ri] = forced[ri] || []).push(f.type); }
    const can = (t, ri, rowTypes) => (count[t] || 0) < (R.max[t] ?? 99) && (FIGHT[t] || !rowTypes.includes(t)) && !(t === 'elite' && ri < R.eliteFrom) && !(t === 'shop' && ri < R.shopFrom);
    R.rows.forEach((row, ri) => {
      if (row.fixed) { const o = { type: row.fixed, id: nodes.length, row: ri, lane: .5, out: [] }; if (row.enc) o.enc = row.enc; nodes.push(o); return; }
      const n = Math.max(row.n || +weighted(Object.entries(R.width)), (forced[ri] || []).length + 1);
      const types = [];
      for (const t of forced[ri] || []) if (types.length < n && can(t, ri, types)) { types.push(t); count[t] = (count[t] || 0) + 1; }
      while (types.length < n) {
        const w = Object.entries(row.w).filter(([t]) => can(t, ri, types)); if (!w.length) break;
        const t = weighted(w); types.push(t); count[t] = (count[t] || 0) + 1;
      }
      /* every row keeps at least one fight */
      if (!types.some(t => FIGHT[t])) { const i = types.findIndex(t => !(forced[ri] || []).includes(t)); const k = i < 0 ? 0 : i; count[types[k]]--; types[k] = 'std'; count.std = (count.std || 0) + 1; }
      shuffled(types).forEach((t, i, all) => {
        const o = { type: t, id: nodes.length, row: ri, out: [] }, L = lanesOf(all.length);
        o.lane = L[i] + (all.length === 1 ? 0 : (r() - .5) * .06);
        nodes.push(o);
      });
    });
    /* links: as genMap */
    const rows = R.rows.length;
    for (let ri = 0; ri < rows - 1; ri++) {
      const A = nodes.filter(n => n.row === ri), B = nodes.filter(n => n.row === ri + 1);
      A.forEach(a => B.forEach(b => { if (Math.abs(a.lane - b.lane) <= .36) a.out.push(b.id); }));
      A.forEach(a => { if (!a.out.length) { const b = B.reduce((m, b) => Math.abs(b.lane - a.lane) < Math.abs(m.lane - a.lane) ? b : m); a.out.push(b.id); } });
      B.forEach(b => { if (!A.some(a => a.out.includes(b.id))) { const a = A.reduce((m, a) => Math.abs(a.lane - b.lane) < Math.abs(m.lane - b.lane) ? a : m); a.out.push(b.id); } });
    }
    /* encounters: per-tier bags; never an enemy the player could have met in the fight just before */
    const foesOf = k => new Set(W.C.ENC[k].foes.map(f => W.C.FOES[f].art));
    const bags = {}, draw = (tier, avoid, used) => {
      for (let pass = 0; pass < 3; pass++) {
        if (!bags[tier] || !bags[tier].length) bags[tier] = shuffled(R.enc[tier]);
        const pool = pass < 2 ? bags[tier] : R.enc[tier];
        const i = pool.findIndex(k => ![...foesOf(k)].some(f => avoid.has(f)) && (pass > 0 || !used.includes(k)));
        if (i >= 0) { const k = pool[i]; if (pool === bags[tier]) bags[tier].splice(i, 1); return k; }
        if (pass === 1) bags[tier] = shuffled(R.enc[tier]);
      }
      return null;
    };
    /* when every fight of the tier shares an enemy with the fights before: the one that shares the fewest */
    const leastShared = (tier, avoid) => R.enc[tier].map(k => [k, [...foesOf(k)].filter(f => avoid.has(f)).length + r() * .5]).sort((a, b) => a[1] - b[1])[0][0];
    const evs = shuffled(R.events || []);
    for (let ri = 0; ri < rows; ri++) {
      const used = [];
      for (const o of nodes.filter(n => n.row === ri)) {
        if (o.type === 'event') o.ev = evs.length ? evs.shift() : (R.events || ['plato'])[0];
        if (o.type === 'find') { const pool = Object.keys(CARDS).filter(id => CARDS[id].rar === 'Uncommon' && LAUNCH.includes(CARDS[id].disc) && !CARDS[id].req); o.card = pick(pool); }
        if (!FIGHT[o.type]) continue;
        const avoid = new Set(); nodes.filter(p => p.out.includes(o.id) && p.enc).forEach(p => foesOf(p.enc).forEach(f => avoid.add(f)));
        let k = draw(o.type, avoid, used);
        /* an easy place with no easy fight left that fits takes a standard one */
        if (!k && o.type === 'easy') { k = draw('std', avoid, used); if (k) o.type = 'std'; }
        o.enc = k || leastShared(o.type, avoid); used.push(o.enc);
      }
    }
    /* contracts (Act II): a few fight places carry a patron's letter with a goal; the Masterpiece goal only when the deck holds one */
    if (R.contracts) {
      const hasMp = !!(W.RUN && W.RUN.deck.some(x => x.id === 'masterpiece'));
      const goals = R.contracts.goals.filter(g => g !== 'masterpiece' || hasMp);
      const spots = shuffled(nodes.filter(n => FIGHT[n.type] && n.row > 0));
      spots.slice(0, R.contracts.n).forEach(n => { n.contract = { goal: pick(goals), x: 1 }; });
    }
    return nodes;
  }

  function startRun() {
    const cards = W.deckCards();
    W.RUN = { v: 1, seed: Math.floor(W.rng() * 1e9) + 1, deck: Object.entries(cards).flatMap(([id, n]) => Array(n).fill(0).map(() => ({ id, up: false }))),
      hp: 60, max: 60, pos: null, visited: [], gained: [], removed: [], upgraded: [], log: [], duc: 0, frag: 0, act: 1, curios: [], deckName: W.setup.deck === 'wk' ? 'Wunderkammer deck' : PRESETS[W.setup.deck].name, startDeck: { ...cards }, fights: [], over: false };
    W.RUN.map = genMap(W.RUN.seed, ['Neutral', ...new Set(W.RUN.deck.map(x => CARDS[x.id].disc))]);
    saveRun(); return W.RUN;
  }
  const reachable = () => { const RUN = W.RUN; return RUN.pos === null ? RUN.map.filter(n => n.row === 0).map(n => n.id) : RUN.map[RUN.pos].out; };

  function randomCurio(act) { const pool = Object.keys(CURIO).filter(k => CURIO[k].act === act && CURIO[k].rar !== 'Boss' && !(W.RUN.curios || []).includes(k)); return pool.length ? pool[Math.floor(W.rng() * pool.length)] : null; }
  const actPool = () => (W.C.ACT_CURIO && W.C.ACT_CURIO[W.RUN.act || 1]) || 'egypt';
  function grantCurio(id) { if (!id) return; const RUN = W.RUN; RUN.curios = RUN.curios || []; if (!RUN.curios.includes(id)) RUN.curios.push(id); saveRun(); }

  /* travel to a node. A fight starts at once (returns its promise); the Market draws its stock on arrival */
  function travel(id) {
    const RUN = W.RUN, n = RUN.map[id];
    RUN.pos = id; RUN.visited.push(id); RUN.log.push(n.type + (n.enc ? ':' + n.enc : '')); saveRun();
    if (n.enc) { W.setup.enc = n.enc; const dec = RUN.nextDecay; RUN.nextDecay = false;
      /* the Patron's Offer: the next fight carries a contract with a double reward; Loved or Feared: enemies start with Doubt for three fights */
      if (RUN.nextContract) { const gl = Object.keys(W.CONTRACT_GOALS).filter(g => g !== 'masterpiece' || RUN.deck.some(x => x.id === 'masterpiece')); n.contract = n.contract || { goal: gl[Math.floor(W.rng() * gl.length)], x: 1 }; n.contract.x = (n.contract.x || 1) * 2; RUN.nextContract = false; }
      const fear = (RUN.fear || 0) > 0; if (fear) RUN.fear--;
      /* the Still Life's hourglass: the next three fights start with 1 extra ink */
      const ink = (RUN.hourglass || 0) > 0 ? 1 : 0; if (ink) RUN.hourglass--;
      saveRun(); return { kind: 'fight', node: n, done: W.newFight({ enc: n.enc, deck: RUN.deck, hp: RUN.hp, max: RUN.max, run: true, node: n, curios: RUN.curios || [], decay: dec, fear, ink }) }; }
    if (n.type === 'refuge' && RUN.wager) wagerOpen(n);
    if (n.type === 'shop') shopStock(n);
    return { kind: n.type === 'event' ? (n.ev || 'plato') : n.type, node: n };
  }
  function backToMap() { saveRun(); if (W.RUN.hp <= 0) { runDefeat(); return 'defeat'; } return 'map'; }
  const setLog = t => { const L = W.RUN.log; L[L.length - 1] = t; };

  /* after a won fight: carry Vitality, add Ducats (spent in this run) and Fragments (banked at its end); the Guardian ends the act */
  function runAfterFight() {
    const RUN = W.RUN;
    RUN.hp = Math.max(1, W.P.hp); RUN.duc = (RUN.duc || 0) + W.fightDucats(); RUN.frag = (RUN.frag || 0) + W.fightFragments();
    const ct = W.S && W.S.reward && W.S.reward.contract; if (ct && ct.ok && !ct.taken) contractTake('duc');
    const n = RUN.map[RUN.pos];
    if (n.type === 'guard' && !n.cleared) { n.cleared = true; if (RUN.deckName === 'Wunderkammer deck') { W.META.clears++; W.saveMeta(); } }
    saveRun();
    if (n.type === 'guard') { if ((RUN.act || 1) < runActs()) { transitionOffer(); return 'transition'; } actComplete(); return 'complete'; }
    return 'map';
  }
  /* act transition after the Great Aurochs: heal half of what is missing, pick 1 of 2 curiosities */
  function transitionOffer() {
    const RUN = W.RUN; const h = Math.floor((RUN.max - RUN.hp) / 2);
    // the Guardian's boss curiosity against one from the act's pool (v3.8); acts without a boss curiosity keep two from the Cave
    const act = RUN.act || 1, boss = W.C.BOSS_CURIO && W.C.BOSS_CURIO[act], pool = (W.C.ACT_CURIO && W.C.ACT_CURIO[act]) || 'cave';
    let opts;
    if (boss && CURIO[boss]) { const o = randomCurio(pool) || randomCurio('cave'); opts = [boss, o].filter(Boolean); }
    else { const a = randomCurio('cave'), b = randomCurio('cave'); opts = [...new Set([a, b].filter(Boolean))];
      if (opts.length < 2) { const c = Object.keys(CURIO).filter(k => CURIO[k].act === 'cave' && !opts.includes(k) && !(RUN.curios || []).includes(k))[0]; if (c) opts.push(c); } }
    RUN.transition = { h, opts }; saveRun(); return RUN.transition;
  }
  function transitionTake(id) {
    const RUN = W.RUN, h = RUN.transition ? RUN.transition.h : 0;
    grantCurio(id); RUN.hp = Math.min(RUN.max, RUN.hp + h); const nx = (RUN.act || 1) + 1, sk = 'seed' + nx; RUN.act = nx; RUN.actKey = (W.C.RUN_ACT_KEYS && W.C.RUN_ACT_KEYS[nx]) || 'egypt'; RUN[sk] = RUN[sk] || RUN.seed + 7919 * (nx - 1); RUN.map = genMap(RUN[sk], null, nx); RUN.pos = null; RUN.visited = []; RUN.log.push('act ' + (['', 'I', 'II', 'III', 'IV'][nx] || nx)); delete RUN.transition; if (nx >= 3) W.colEarn('act3'); saveRun();
  }
  /* the run's Fragments go to the Wunderkammer (also after a defeat or when the run is abandoned); unspent Ducats are lost.
     A won run adds FRAG_GAIN.won. */
  function bankRun() { const RUN = W.RUN; if (!RUN || RUN.banked) return 0; RUN.banked = true; const f = RUN.frag || 0; W.META.frag += f; W.saveMeta(); saveRun(); return f; }
  function actComplete() { const RUN = W.RUN; RUN.over = true; RUN.won = true; RUN.frag = (RUN.frag || 0) + ((W.C.FRAG_GAIN && W.C.FRAG_GAIN.won) || 0); W.colJourneyEnd(true); bankRun(); saveRun(); }
  function runDefeat() { const RUN = W.RUN; RUN.over = true; RUN.won = false; W.colJourneyEnd(false); bankRun(); saveRun(); }
  function abandonRun() { bankRun(); W.RUN = null; saveRun(); }

  /* ---------- node actions. Deck indices refer to RUN.deck ---------- */
  const refugeHeal = () => Math.round(W.RUN.max * REFUGE_HEAL);
  function refugeRest() { const RUN = W.RUN, h = refugeHeal(); const g = Math.min(h, RUN.max - RUN.hp); RUN.hp += g; setLog('refuge:rest'); return { healed: g }; }
  function upgradeAt(i, log) { const RUN = W.RUN, x = RUN.deck[i]; x.up = true; RUN.upgraded.push(x.id); if (log) setLog(log); return { card: x.id }; }
  function palScrape(i) { const RUN = W.RUN; if (RUN.deck.length <= 5) return { refused: true }; const x = RUN.deck.splice(i, 1)[0]; RUN.removed.push(x.id); return { card: x.id }; }
  function findTake(n) { const RUN = W.RUN; RUN.deck.push({ id: n.card, up: false }); RUN.gained.push(n.card); found(n.card); return { card: n.card }; }
  const platoStudy = x => CARDS[x.id].type === 'Study' && upgradable(x);
  function plato(choice, picks) {
    const RUN = W.RUN, res = { choice };
    if (choice === 'stay') { const g = Math.min(10, RUN.max - RUN.hp); RUN.hp += g; RUN.deck.push({ id: 'illusion', up: false }); RUN.gained.push('illusion'); res.healed = g; }
    else if (choice === 'climb') { RUN.hp -= 6; res.names = []; const n = RUN.deck.filter(platoStudy).length;
      if (n) { const p = picks || []; const pick = p.length ? p : RUN.deck.map((x, i) => i).filter(i => platoStudy(RUN.deck[i])).slice(0, 2); pick.forEach(i => { RUN.deck[i].up = true; RUN.upgraded.push(RUN.deck[i].id); res.names.push(CARDS[RUN.deck[i].id].name + '+'); }); } }
    else if (choice === 'free') { RUN.hp -= 12; const rares = Object.keys(CARDS).filter(id => CARDS[id].disc === 'Philosophers' && CARDS[id].rar === 'Rare'); const id = rares[Math.floor(W.rng() * rares.length)]; RUN.deck.push({ id, up: false }); RUN.gained.push(id); found(id); res.card = id; }
    setLog('plato:' + choice); res.fresh = W.codexUnlock('plato'); W.colEarn('ev:plato', 'ev:plato:' + choice); return res;
  }
  /* Market: stock is drawn once, on arrival; prices in Ducats (SHOP_PRICE) */
  function shopStock(n) {
    if (!n.stock) { const rng = W.rng; const pool = r => Object.keys(CARDS).filter(id => CARDS[id].rar === r && LAUNCH.includes(CARDS[id].disc)); const pk = a => a[Math.floor(rng() * a.length)];
      const cards = [pk(pool('Common')), pk(pool('Uncommon').filter(x => 1)), pk(pool(rng() < .35 ? 'Rare' : 'Uncommon'))]; n.stock = { cards: [...new Set(cards)], sold: [], curio: randomCurio(actPool()) || randomCurio('egypt'), curioSold: false, removed: false, off: W.RUN.marketOff || 0 }; W.RUN.marketOff = 0; saveRun(); }
    return n.stock;
  }
  /* Market prices in Ducats, less the stock's discount (Loved or Feared) */
  const shopPrice = (n, key) => Math.round(SHOP_PRICE[key] * (1 - ((n && n.stock && n.stock.off) || 0)));
  const removePrice = n => Math.round((SHOP_PRICE.remove + 25 * (W.RUN.removals || 0)) * (1 - ((n && n.stock && n.stock.off) || 0)));
  function shopBuyCard(n, id) { const RUN = W.RUN, st = n.stock, pr = shopPrice(n, CARDS[id].rar); if ((RUN.duc || 0) < pr) return false; RUN.duc -= pr; st.sold.push(id); RUN.deck.push({ id, up: false }); RUN.gained.push(id); found(id); saveRun(); return true; }
  function shopBuyCurio(n) { const RUN = W.RUN, st = n.stock, pr = shopPrice(n, 'curio'); if ((RUN.duc || 0) < pr) return false; RUN.duc -= pr; st.curioSold = true; grantCurio(st.curio); return true; }
  function shopRemove(n, i) { const RUN = W.RUN, st = n.stock, rm = removePrice(n); const x = RUN.deck.splice(i, 1)[0]; RUN.duc -= rm; RUN.removals = (RUN.removals || 0) + 1; RUN.removed.push(x.id); st.removed = true; saveRun(); return { card: x.id }; }
  /* Act II events. The reference is never named; the Codex reveals it afterwards */
  function evDone(key, tag, res) { setLog(key + ':' + tag); res.fresh = W.codexUnlock(key); W.colEarn('ev:' + key, 'ev:' + key + ':' + tag); return res; }
  function weighing(choice, i) {
    const RUN = W.RUN;
    if (choice === 'confess') { const x = RUN.deck.splice(i, 1)[0]; RUN.removed.push(x.id); return evDone('weighing', 'confess', { card: x.id }); }
    if (choice === 'claim') { RUN.duc = (RUN.duc || 0) + 60; RUN.deck.push({ id: 'guilt', up: false }); RUN.gained.push('guilt'); return evDone('weighing', 'claim', {}); }
    return evDone('weighing', 'walk', {});
  }
  function scribe(choice, i) {
    const RUN = W.RUN;
    if (choice === 'copy') { const x = RUN.deck[i]; RUN.deck.push({ id: x.id, up: x.up }); RUN.gained.push(x.id); RUN.hp -= 8; return evDone('scribe', 'copy', { card: x.id, up: x.up }); }
    if (choice === 'own') { const x = RUN.deck[i]; x.up = true; RUN.upgraded.push(x.id);
      const same = RUN.deck.map((y, k) => k).filter(k => k !== i && CARDS[RUN.deck[k].id].type === CARDS[x.id].type); let lost = null;
      if (same.length) { const j = same[Math.floor(W.rng() * same.length)]; lost = RUN.deck[j].id; RUN.removed.push(RUN.deck[j].id); RUN.deck.splice(j, 1); }
      return evDone('scribe', 'own', { card: x.id, lost }); }
    const g = Math.min(6, RUN.max - RUN.hp); RUN.hp += g; return evDone('scribe', 'leave', { healed: g });
  }
  /* Act I events, The Margins (v3.4). The reference is never named; the Codex reveals it afterwards */
  const ACT1_RARES = () => Object.keys(CARDS).filter(id => CARDS[id].rar === 'Rare' && LAUNCH.includes(CARDS[id].disc) && !CARDS[id].req);
  function balesOffer(n) {
    if (!n.offer) { const p = ACT1_RARES(), a = p[Math.floor(W.rng() * p.length)], q = p.filter(x => x !== a); n.offer = [a, q[Math.floor(W.rng() * q.length)]]; saveRun(); }
    return n.offer;
  }
  function bales(choice, n, pick) {
    const RUN = W.RUN, offer = balesOffer(n), add = id => { RUN.deck.push({ id, up: false }); RUN.gained.push(id); found(id); };
    if (choice === 'chance') { const id = offer[Math.floor(W.rng() * 2)]; add(id); return evDone('bales', 'chance', { card: id }); }
    if (choice === 'reason') { const id = offer[pick === 1 ? 1 : 0]; RUN.hp -= 6; add(id); return evDone('bales', 'reason', { card: id }); }
    const g = Math.min(8, RUN.max - RUN.hp); RUN.hp += g; return evDone('bales', 'away', { healed: g });
  }
  function razor(choice, idx) {
    const RUN = W.RUN, cut = is => { const ids = []; [...is].sort((a, b) => b - a).forEach(i => { const x = RUN.deck.splice(i, 1)[0]; RUN.removed.push(x.id); ids.push(x.id); }); return ids; };
    if (choice === 'shave') return evDone('razor', 'shave', { cards: cut([idx]) });
    if (choice === 'bone') { RUN.hp -= 12; return evDone('razor', 'bone', { cards: cut(idx) }); }
    RUN.duc = (RUN.duc || 0) + 40; return evDone('razor', 'keep', {});
  }
  function dance(choice, idx) {
    const RUN = W.RUN;
    if (choice === 'join') { RUN.max -= 4; RUN.hp = Math.min(RUN.hp, RUN.max); RUN.deck.push({ id: 'memento', up: false }); RUN.gained.push('memento'); return evDone('dance', 'join', {}); }
    if (choice === 'pay') { RUN.duc -= 50; const x = RUN.deck.splice(idx, 1)[0]; RUN.removed.push(x.id); return evDone('dance', 'pay', { card: x.id }); }
    return evDone('dance', 'watch', {});
  }
  function reeds(choice) {
    const RUN = W.RUN;
    if (choice === 'rest') { const g = Math.min(20, RUN.max - RUN.hp); RUN.hp += g; RUN.nextDecay = true; return evDone('reeds', 'rest', { healed: g }); }
    if (choice === 'plough') { RUN.hp -= 8; grantCurio('shabti'); return evDone('reeds', 'plough', {}); }
    return evDone('reeds', 'row', {});
  }

  /* how many acts a run plays: content RUN_ACTS, or the test switch in the Testing sheet (store wk-runacts) */
  const runActs = () => W.store.get('wk-runacts', null) || W.C.RUN_ACTS || 2;
  /* the act's key on the map and in the screens: Act I is The Margins; Act II whatever the run turned into (old runs: Egypt) */
  const runAct = () => { const RUN = W.RUN; if (!RUN) return null; if ((RUN.act || 1) === 1) return (W.C.RUN_ACT_KEYS && W.C.RUN_ACT_KEYS[1]) || 'margins'; return RUN.actKey || 'egypt'; };

  /* a fulfilled contract's reward: 'duc' pays CONTRACT_PAY x Ducats, 'up' upgrades up to x cards (deck indices) */
  function contractTake(choice, idxs) {
    const RUN = W.RUN, ct = W.S && W.S.reward && W.S.reward.contract; if (!ct || !ct.ok || ct.taken) return null;
    ct.taken = choice;
    if (choice === 'up') { (idxs || []).slice(0, ct.x).forEach(i => { if (RUN.deck[i] && upgradable(RUN.deck[i])) { RUN.deck[i].up = true; RUN.upgraded.push(RUN.deck[i].id); } }); }
    else RUN.duc = (RUN.duc || 0) + (W.C.CONTRACT_PAY || 40) * ct.x;
    saveRun(); return ct;
  }
  /* Movable Type: after a fight, a second copy of a card already in the deck instead of a new card */
  function takeCopy(i) { const S = W.S, RUN = W.RUN, x = RUN.deck[i]; if (!S.reward || S.reward.taken || !x) return false; S.reward.taken = 'copy:' + x.id; RUN.deck.push({ id: x.id, up: false }); RUN.gained.push(x.id); saveRun(); return true; }

  /* Act II events (v4.3) */
  const transform = (idxs, pool) => { const RUN = W.RUN, out = []; [...idxs].sort((a, b) => b - a).forEach(i => { const x = RUN.deck.splice(i, 1)[0]; if (!x) return; RUN.removed.push(x.id); const id = pool[Math.floor(W.rng() * pool.length)]; RUN.deck.push({ id, up: false }); RUN.gained.push(id); found(id); out.push([x.id, id]); }); return out; };
  const launchPool = (rar, disc) => Object.keys(CARDS).filter(id => CARDS[id].rar === rar && (disc ? CARDS[id].disc === disc : LAUNCH.includes(CARDS[id].disc)) && LAUNCH.includes(CARDS[id].disc));
  function loved(choice) {
    const RUN = W.RUN, res = {};
    if (choice === 'loved' || choice === 'both') { const g = Math.min(15, RUN.max - RUN.hp); RUN.hp += g; res.healed = g; RUN.marketOff = 0.2; }
    if (choice === 'both') RUN.hp = Math.max(1, RUN.hp - 12); // after the heal, so a full purse of Vitality cannot hide the price
    if (choice === 'feared' || choice === 'both') RUN.fear = 3;
    return evDone('loved', choice, res);
  }
  function dignity(choice, idxs, disc) {
    const RUN = W.RUN;
    if (choice === 'rise') return evDone('dignity', 'rise', { pairs: transform(idxs || [], launchPool('Uncommon', disc || 'Philosophers')) });
    if (choice === 'descend') { const pairs = transform(idxs || [], launchPool('Common')); RUN.duc = (RUN.duc || 0) + 60; return evDone('dignity', 'descend', { pairs }); }
    const i = (idxs || [])[0]; if (i !== undefined && RUN.deck[i] && upgradable(RUN.deck[i])) { RUN.deck[i].up = true; RUN.upgraded.push(RUN.deck[i].id); return evDone('dignity', 'stay', { card: RUN.deck[i].id }); }
    return evDone('dignity', 'stay', {});
  }
  function patron(choice) {
    const RUN = W.RUN;
    if (choice === 'accept') { const rares = launchPool('Rare', 'Artists'), id = rares[Math.floor(W.rng() * rares.length)]; RUN.deck.push({ id, up: false }, { id: 'obligation', up: false }); RUN.gained.push(id, 'obligation'); found(id); RUN.duc = (RUN.duc || 0) + 80; return evDone('patron', 'accept', { card: id }); }
    if (choice === 'contract') { RUN.nextContract = true; return evDone('patron', 'contract', {}); }
    return evDone('patron', 'decline', {});
  }

  /* Act III events, The Cabinet (v5.6) */
  const curioPool = rar => Object.keys(CURIO).filter(k => CURIO[k].rar !== 'Boss' && (!rar || CURIO[k].rar === rar) && !(W.RUN.curios || []).includes(k) && ['margins', 'workshop', 'cabinet'].includes(CURIO[k].act));
  /* Pascal's Wager: the stake is paid now; the sealed box opens at the next Refuge (a rare card or a curiosity, even odds) */
  const wagerCommon = () => { const own = actPool(), a = curioPool('Common').filter(k => CURIO[k].act === own); return a.length ? a : curioPool('Common'); };
  function wager(choice) {
    const RUN = W.RUN;
    if (choice === 'wager') { RUN.max -= 5; RUN.hp = Math.min(RUN.hp, RUN.max); RUN.wager = true; return evDone('wager', 'wager', {}); }
    if (choice === 'bargain') { const p = wagerCommon(); if ((RUN.duc || 0) < 40 || !p.length) return evDone('wager', 'decline', {}); const k = p[Math.floor(W.rng() * p.length)]; RUN.duc -= 40; grantCurio(k); return evDone('wager', 'bargain', { curio: k }); }
    return evDone('wager', 'decline', {});
  }
  function wagerOpen(n) {
    const RUN = W.RUN; if (!RUN.wager) return null; RUN.wager = false;
    const cur = curioPool(), rares = ACT1_RARES();
    if (cur.length && W.rng() < .5) { const k = cur[Math.floor(W.rng() * cur.length)]; grantCurio(k); n.wagerWon = { curio: k }; }
    else { const id = rares[Math.floor(W.rng() * rares.length)]; RUN.deck.push({ id, up: false }); RUN.gained.push(id); found(id); n.wagerWon = { card: id }; }
    RUN.log.push('wager:' + (n.wagerWon.curio || n.wagerWon.card)); saveRun(); return n.wagerWon;
  }
  /* The Evil Demon: three random cards transformed (each into a random launch card of its rarity; starters and curses into commons) */
  const demonStudy = x => CARDS[x.id].type === 'Study' && upgradable(x);
  function demon(choice, idx) {
    const RUN = W.RUN;
    if (choice === 'doubt') {
      const idxs = RUN.deck.map((x, i) => i); for (let i = idxs.length - 1; i > 0; i--) { const j = Math.floor(W.rng() * (i + 1)); [idxs[i], idxs[j]] = [idxs[j], idxs[i]]; }
      const out = []; idxs.slice(0, 3).sort((a, b) => b - a).forEach(i => { const r = CARDS[RUN.deck[i].id].rar, pool = launchPool(['Common', 'Uncommon', 'Rare'].includes(r) ? r : 'Common').filter(id => !CARDS[id].req); out.push(...transform([i], pool)); });
      return evDone('demon', 'doubt', { pairs: out });
    }
    if (choice === 'certainty' && idx !== undefined && RUN.deck[idx] && demonStudy(RUN.deck[idx])) { RUN.deck[idx].up = true; RUN.upgraded.push(RUN.deck[idx].id); return evDone('demon', 'certainty', { card: RUN.deck[idx].id }); }
    const g = Math.min(10, RUN.max - RUN.hp); RUN.hp += g; return evDone('demon', 'sleep', { healed: g });
  }
  /* The Still Life: fruit (heal 20, a Decay), the skull (remove a card), the hourglass (three fights with 1 extra ink) */
  function stilllife(choice, idx) {
    const RUN = W.RUN;
    if (choice === 'fruit') { const g = Math.min(20, RUN.max - RUN.hp); RUN.hp += g; RUN.deck.push({ id: 'decay', up: false }); RUN.gained.push('decay'); return evDone('stilllife', 'fruit', { healed: g }); }
    if (choice === 'skull' && idx !== undefined && RUN.deck.length > 5) { const x = RUN.deck.splice(idx, 1)[0]; RUN.removed.push(x.id); return evDone('stilllife', 'skull', { card: x.id }); }
    RUN.hourglass = 3; return evDone('stilllife', 'hourglass', {});
  }

  Object.assign(W, {
    wager, wagerOpen, wagerCanBargain: () => wagerCommon().length > 0 && (W.RUN.duc || 0) >= 40, demon, demonStudy, stilllife,
    runActs, runAct, contractTake, takeCopy, loved, dignity, patron, shopPrice,
    saveRun, upgradable, genMap, genMapRules, startRun, reachable, randomCurio, grantCurio, travel, backToMap, runAfterFight, transitionOffer, transitionTake,
    bankRun, actComplete, runDefeat, abandonRun, refugeHeal, refugeRest, upgradeAt, palScrape, findTake, platoStudy, plato,
    shopStock, removePrice, shopBuyCard, shopBuyCurio, shopRemove, weighing, scribe, reeds, balesOffer, bales, razor, dance,
    upText: x => upText(CARDS[x.id]),
  });
}
