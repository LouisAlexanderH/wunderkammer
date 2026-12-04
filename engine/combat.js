// Combat rules. No screen access: every visible effect is a call on the view (W.V), every choice a call on W.ask.
// The order of state changes and random rolls follows v1.6 exactly, so seeded runs match the reference build.
import { makeShuffle } from './rng.js';

export function installCombat(W) {
  const { CARDS, FOES, ENC, PRESETS, HUM, UPV, REWARD, LAUNCH, CURIO } = W.C;
  const V = W.V;
  const shuffle = makeShuffle(W.rng);
  const UPD = {}, D = c => c.up && CARDS[c.id].up ? (UPD[c.id] || (UPD[c.id] = { ...CARDS[c.id], ...CARDS[c.id].up })) : CARDS[c.id];   // an upgraded card reads its own upgrade (R1)
  const mk = id => ({ uid: ++W.uid, id, el: null });
  const hasCur = id => !!(W.S && W.S.curios && W.S.curios.includes(id));
  const inkValue = c => { const d = D(c); return d.rar === 'Starter' ? (d.ink || 0) * W.R.starterInk : (d.ink || 0); };
  const income = () => Math.min(10, W.R.baseInk + (hasCur('goldenbull') ? 1 : 0) + Math.floor(W.P.inkwell.reduce((s, c) => s + inkValue(c), 0)));
  const live = () => W.ES.filter(e => !e.dead);
  const tgt = () => { const S = W.S; let e = W.ES[S.target]; if (!e || e.dead) { e = live()[0]; if (e) S.target = e.i; } return e; };
  /* curses still in the fight and outside the inkwell (hand, draw and discard pile), for the Plague's Pestilence */
  const hornBlocks = () => { const S = W.S; if (hasCur('unicorn') && !S.hornUsed) { S.hornUsed = true; V.toast('The Unicorn Horn turns the curse away'); return true; } return false; };
  const curseCount = () => { const S = W.S; return S ? [...S.hand, ...S.draw, ...S.disc].filter(c => D(c).type === 'Curse').length : 0; };
  const trueIntent = e => { if (e.def.clock && (e.hours || 0) >= e.def.clock - 1) return { k: 'atk', n: 60, l: 'Swallow the Sun' }; const p = (e.def.pattern2 && e.vit < e.maxVit / 2) ? e.def.pattern2 : e.def.pattern, it = p[e.step % p.length]; if (it.k === 'plunder' && e.mys >= e.maxMys / 2) return { k: 'guard', n: e.def.calm || 12, l: 'Hold', d: 'the plunder has stopped' }; if (it.k === 'pest') return { ...it, k: 'atk', n: it.n + it.per * curseCount() };
    /* Act II, The Workshop (v4.3): Blaze grows with the fire level; Imitate copies the last card you played this turn (its damage at you, its Guard to the Rival) */
    if (it.k === 'blaze') return { ...it, k: 'atk', n: it.per * e.level };
    if (it.k === 'imitate') { const L = W.S && W.S.lastCard; if (L && L.dmg > 0) return { ...it, k: 'atk', n: L.dmg, gain: L.grd || 0 }; if (L && L.grd > 0) return { ...it, k: 'guard', n: L.grd }; return { ...it, k: 'none', d: 'nothing to copy: you played no card that dealt damage or gave Guard' }; }
    return it.k === 'wave' ? { ...it, n: 4 * e.level } : it; };
  /* a liar (the Prince) shows a false intent on every second turn until it is Revealed: an attack looks like its Guard move, and the reverse */
  const liesAt = (e, step) => !!e.def.liar && step % 2 === 1 && !revealed(e) && !e.dead;
  const lieOf = (e, it) => { const p = e.def.pattern, other = it.k === 'atk' ? p.find(x => x.k === 'guard') : it.k === 'guard' ? p.find(x => x.k === 'atk') : null; return other ? { ...other } : it; };
  const intentOf = e => { const it = trueIntent(e); return liesAt(e, e.step) ? lieOf(e, it) : it; };
  const nextIntent = e => { const p = e.def.pattern; if (e.def.clock && (e.hours || 0) + 1 >= e.def.clock - 1) return { l: 'Swallow the Sun' }; const it = p[(e.step + 1) % p.length]; return liesAt(e, e.step + 1) ? lieOf(e, it) : it; };
  /* Revealed: from half Mystery (RULES.revealAt) an enemy takes RULES.revealMult times the damage */
  const revealed = e => !e.dead && W.R.revealMult > 1 && e.mys >= e.maxMys * (hasCur('telescope') ? 1 / 3 : W.R.revealAt);
  /* the Spotlight (Act III, The Cabinet): one enemy stands in the beam each turn and takes and deals SPOT.mult times as much */
  const lit = e => !!(W.S && W.S.spotOn && W.S.spot === e.i && !e.dead);
  const spotMul = e => lit(e) ? W.C.SPOT.mult : 1;
  const atkValue = (e, it) => { let n = it.n + (it.k === 'atk' ? e.roar + (e.esc || 0) : 0); if (e.heartless) n = Math.round(n * 0.5); if (e.doubt > 0) n = Math.round(n * (1 - W.R.doubtCut)); if (lit(e)) n = Math.round(n * W.C.SPOT.mult); return n; };
  const deckCards = () => W.setup.deck === 'wk' ? W.META.deck : W.setup.deck === 'custom' ? W.custom : PRESETS[W.setup.deck].cards;
  const inkwellCount = disc => Math.max(0, W.P.inkwell.filter(c => D(c).disc === disc).length - (hasCur('goldenbull') ? 1 : 0));   // Requires (Golden Bull: one card more)
  const codexUnlock = k => { if (!W.codex[k]) { W.codex[k] = 1; W.store.set('wk-codex', W.codex); return true; } return false; };

  /* ---------- the rules API that card effects receive as g ---------- */
  const g = {
    get P() { return W.P }, get S() { return W.S }, get ES() { return W.ES },
    V, UPV, rng: W.rng, live, inkwellCount, codexUnlock,
    t: () => tgt(),
    strike(n, e) { return g.dmg(n + (W.P.hum[0] >= 3 ? 2 : 0) + (W.S.upg ? UPV.D : 0), e); },
    guardC(n) { return g.guard(n + (W.P.hum[1] >= 3 ? 2 : 0) + (W.S.upg ? UPV.G : 0)); },
    study(n, e) { const P = W.P; const b = P.studyBonus || 0; P.studyBonus = 0; return g.insight(n + b + (P.hum[3] >= 3 ? 2 : 0) + (W.S.upg ? UPV.I : 0), e); },
    async dmg(n, e) {
      const S = W.S, P = W.P; e = e || tgt();
      if (S.fromWork) n += P.works.filter(w => w.c.id === 'guild').length;
      if (S.fromWork && P.wither) n = Math.max(0, n - P.wither);
      if (S.over || !e || e.dead || n <= 0) return;
      if (revealed(e)) n *= W.R.revealMult;
      if (lit(e)) n = Math.round(n * W.C.SPOT.mult);
      let d = e.def.half ? Math.floor(n / 2) : n;
      if (e.def.stone && d <= e.def.stone) { await V.stone(e, d); return; }
      if (S.src && S.fromWork) await V.arcTo(S.src, e);
      const b = Math.min(e.guard, d); e.guard -= b; d -= b;
      if (b) V.blocked(e, b);
      if (d <= 0) { await V.wait(260); return; }
      e.overkill = Math.max(0, d - e.vit);
      e.vit = Math.max(0, e.vit - d); S.st.dmg += d; if (e.def.feed) e.esc = (e.esc || 0) + e.def.feed; if (!S.enemyPhase) { S.tot.dmg += d; V.render('tally'); }
      await V.hit(e, d);
      if (e.def.reflect && !S.over) { const k = Math.ceil(d * e.def.reflect); V.reflect(e); await g.loseHP(k); }
      await checkFoe(e);
    },
    async dmgAll(n) { for (const e of live()) await g.dmg(n, e); },
    async dmgRandom(n) { const l = live(); if (l.length) await g.dmg(n, l[Math.floor(W.rng() * l.length)]); },
    async insight(n, e) {
      const S = W.S, P = W.P; e = e || tgt();
      if (S.fromWork) n += P.works.filter(w => w.c.id === 'guild').length;
      if (S.fromWork && P.wither) n = Math.max(0, n - P.wither);
      if (S.over || !e || e.dead || n <= 0) return;
      if (lit(e)) n = Math.round(n * W.C.SPOT.mult);
      await V.glyphs(e, n);
      const wasRevealed = revealed(e);
      e.mys = Math.min(e.maxMys, e.mys + n); S.st.ins += n; if (!S.enemyPhase) { S.tot.ins += n; V.render('tally'); }
      V.insight(e, n);
      if (e.def.gaze && !S.enemyPhase) { V.gaze(e, e.def.gaze); await g.loseHP(e.def.gaze); if (S.over) return; }
      if (!wasRevealed && revealed(e) && e.mys < e.maxMys) { S.st.revealed = (S.st.revealed || 0) + 1; V.revealed(e); }
      if (e.def.flood && !e.warned && e.mys >= e.maxMys / 2) { e.warned = true; V.warning(e); }
      if (e.def.fire && !e.calm && e.mys >= e.maxMys / 2) { e.calm = true; V.toast('The crowd turns: the fire stops rising'); }
      await V.wait(200); await checkFoe(e);
    },
    async insightAll(n) { for (const e of live()) await g.insight(n, e); },
    async insightRandom(n) { const l = live(); if (l.length) await g.insight(n, l[Math.floor(W.rng() * l.length)]); },
    async doubt(n, e) {
      const S = W.S; e = e || tgt(); if (S.over || !e || e.dead) return;
      e.doubt += n; V.doubt(e, n); await V.wait(260);
      for (const w of W.P.works) if (w.c.id === 'academy' && !e.dead && !S.over) { V.ping(w); await g.insight(D(w.c).per, e); }
    },
    async doubtAll(n) { for (const e of live()) await g.doubt(n, e); },
    attacks(e) { if (!e) return false; const k = intentOf(e).k; return k === 'atk' || k === 'wave'; },
    async guard(n) { const S = W.S; if (S && S.fromWork && W.P.wither) n = Math.max(0, n - W.P.wither); W.P.guard += n; if (S && !S.enemyPhase) { S.tot.grd += n; V.render('tally'); } await V.guard(n); },
    async faith(n) { W.P.faith += n; await V.faith(n); },
    async heal(n) { const P = W.P; const h = Math.min(P.max - P.hp, n); P.hp += h; await V.heal(h); },
    async loseHP(n) {
      const S = W.S, P = W.P, RUN = W.RUN;
      if (S.over || n <= 0) return;
      if (hasCur('shabti') && !S.shabtiUsed) { S.shabtiUsed = true; const k = Math.min(6, n); n -= k; V.toast('Shabti Figure takes ' + k); if (n <= 0) { await V.wait(200); return; } }
      if (P.hp - n <= 0 && hasCur('heartscarab') && RUN && !RUN.scarabUsed) { RUN.scarabUsed = true; n = 0; P.hp = Math.ceil(P.max * .3); V.scarab(P.hp); await V.wait(300); return; }
      P.hp = Math.max(0, P.hp - n); S.st.taken += n; V.hurt(n);
      if (P.hp <= 0) endFight(false);
      await V.wait(220);
    },
    hum(i, d) { const P = W.P; const before = P.hum[i]; P.hum[i] = Math.max(0, Math.min(5, P.hum[i] + d)); if (P.hum[i] !== before) V.humour(i, before, P.hum[i]); V.render('hand'); },
    dialectic(id) { const P = W.P; P.played[id] = true; if (P.played.thesis && P.played.antithesis && !P.synth) { P.synth = true; W.S.pendingSynth = true; } },
    async draw(n) { await drawCards(n); },
    pickHand(prompt) { return W.ask.pickHand(prompt); },
    pickList(title, cards) { return W.ask.pickList(title, cards); },
    give: (c, from) => giveCard(c, from),
    consumeFromHand: c => consumeFromHand(c),
    tickWork: (w, grow) => tickWork(w, grow),
    mpGrow: (w, n) => V.mpGrow(w, n),
  };

  async function checkFoe(e) {
    const S = W.S; if (S.over || e.dead) return;
    if (e.vit <= 0) {
      if (e.def.rise && !e.risen) { e.risen = true; e.maxVit = e.def.rise; e.vit = e.def.rise; await V.rise(e); return; }
      await kill(e, 'force');
    } else if (e.mys >= e.maxMys) await kill(e, 'understanding');
  }
  async function kill(e, path) {
    const S = W.S; e.dead = true; e.path = path;
    if (e.def.captain) for (const j of live()) j.heartless = true;
    if (path === 'understanding') { const k = e.def.art; if (codexUnlock(k)) S.newCodex.push(k); }
    await V.kill(e, path);
    if (!live().length) endFight(true); else { tgt(); V.render('foes'); }
  }

  function costOf(c) { const d = D(c), P = W.P, S = W.S; if (d.cost === null) return null; let k = d.cost + (W.R.goodCostPlus && (d.rar === 'Uncommon' || d.rar === 'Rare') ? W.R.goodCostPlus : 0); if (!P) return k; if (d.type === 'Work') k = Math.max(0, k - P.workDiscount); if (d.type === 'Study' && S && (hasCur('claylamp') || hasCur('ultramarine')) && !S.lampUsed) k = 0; if (P.numb) k++; return k; }
  function playBlock(c) {
    const d = D(c), k = costOf(c), S = W.S, P = W.P;
    if (S.over) return 'The fight is over'; if (S.busy && !S.picking) return 'Wait a moment'; if (S.picking) return 'Choose a card first';
    if (c.cheated) return 'Marked by the Cardsharp: not this turn';
    if (k === null) return 'Unplayable'; if (P.ink < k) return 'Not enough ink (' + k + ' needed)';
    if (d.req) { const m = d.req(g); if (m) return m; }
    if (d.needsOther && S.hand.length < 2) return 'Needs another card in hand'; return '';
  }
  function inkBlock(c) {
    const d = D(c), S = W.S;
    if (S.over || S.busy) return 'Not now'; if (S.picking) return 'Choose a card first';
    if (d.ink === null || d.ink === undefined || (d.type === 'Curse' && !d.clear && !W.R.curseInk) || (d.rar === 'Starter' && W.R.starterInk === null)) return 'Not inkable';
    if (W.P.inkwell.length >= W.R.inkwellMax) return 'The inkwell is full'; if (W.P.inkActions < 1) return 'Already inked this turn'; return '';
  }

  /* ---------- flow ---------- */
  async function giveCard(c, from) {
    const S = W.S;
    if (S.hand.length >= 10) { S.disc.push(c); V.render('piles'); V.toast('Hand full: ' + D(c).name + ' is discarded'); return; }
    S.hand.push(c); await V.give(c, from);
  }
  async function drawCards(n) {
    const S = W.S;
    for (let i = 0; i < n; i++) {
      if (S.over) return;
      if (!S.draw.length) { if (!S.disc.length) break; S.draw = shuffle(S.disc); S.disc = []; await V.reshuffle(); }
      await giveCard(S.draw.pop(), 'drawPile');
    }
    await V.wait(200); V.render('all');
  }
  const removeFromHand = c => { W.S.hand = W.S.hand.filter(x => x !== c); };
  async function consumeFromHand(c) { removeFromHand(c); W.P.consumed.push(c); await V.consume(c); }
  async function tickWork(w, grow) {
    const S = W.S, d = D(w.c); if (!d.tick) return;
    S.chainN = (S.chainN || 0) + 1;
    await V.tickStart(w);
    S.fromWork = true; await V.wait(200); await d.tick(g, w, grow); S.fromWork = false;
    V.tickEnd(w); S.src = null; V.render('table');
  }
  async function playCard(c, ti) {
    const S = W.S, P = W.P;
    if (!S.hand.includes(c) || playBlock(c)) { V.layoutHand(); return; }
    S.busy = true; V.beforeAction();
    const d = D(c); if (ti !== null && ti !== undefined && W.ES[ti] && !W.ES[ti].dead) S.target = ti;
    P.ink -= costOf(c); if (P.numb) P.numb = Math.max(0, (P.numb === true ? 1 : P.numb) - 1);
    removeFromHand(c); S.st.played++; S.combo++; const d0 = S.st.dmg, g0 = S.tot.grd;
    await V.playStart(c, ti);
    if (d.type === 'Work') {
      P.workDiscount = 0; P.works.push({ c, n: d.start || 1 });
      if (P.works.length > (P.works.some(w => w.c.id === 'grandworkshop') ? 4 : 3)) { const old = P.works.shift(); S.disc.push(old.c); V.toast(D(old.c).name + ' is replaced'); }
      if (d.onPlay) d.onPlay(g);
      await V.workPlaced(c);
      if (c.id === 'masterpiece') { const w = P.works.find(w => w.c === c); if (w) await V.mpGrow(w, w.n); }
      if (hasCur('gildedframe') && d.tick && !S.over) { const w = P.works.find(w => w.c === c); if (w) { V.toast('Gilded Frame'); await tickWork(w, false); } }
    } else {
      S.upg = !!c.up && !CARDS[c.id].up; try { await d.play(g); } finally { S.upg = false; }
      if (d.consume) { await V.playedConsume(c); P.consumed.push(c); }
      else { S.disc.push(c); await V.playedDiscard(c); }
    }
    S.lastCard = { id: c.id, dmg: S.st.dmg - d0, grd: S.tot.grd - g0 };
    S.src = null; if (d.type === 'Study' && (hasCur('claylamp') || hasCur('ultramarine'))) S.lampUsed = true; P.types = P.types || {}; P.types[d.type] = true; V.render('piles');
    if (hasCur('boneflute') && S.combo === 3 && !S.over) { V.toast('Bone Flute: draw 1'); await g.draw(1); }
    if (S.pendingSynth && !S.over) { S.pendingSynth = false; await createSynthesis(); }
    S.busy = false; V.render('all');
  }
  async function createSynthesis() {
    const S = W.S, c = mk('synthesis');
    const toHand = S.hand.length < 10;
    await V.synthesis(c, toHand);
    if (toHand) S.hand.push(c); else { S.disc.push(c); V.toast('Hand full: Synthesis is discarded'); }
    await V.synthesisDone(c, toHand);
  }
  async function inkCard(c) {
    const S = W.S, P = W.P;
    if (!S.hand.includes(c) || inkBlock(c)) { V.layoutHand(); return; }
    S.busy = true; V.beforeAction(); const d = D(c); P.inkActions--; removeFromHand(c); S.st.inked++; if (d.type === 'Strike') S.inkedStrike = true;
    await V.inkStart(c);
    const before = income(); P.inkwell.push(c); const gain = income() - before; P.ink += gain;
    V.inked(c, gain);
    if (hasCur('redochre') && !S.ochreUsed) { S.ochreUsed = true; V.toast('Red Ochre'); await g.guard(4); }
    if (d.onInk) { await V.wait(250); V.whenInked(c); await d.onInk(g); S.src = null;
      if (hasCur('notebook') && !S.notebookUsed && !S.over) { S.notebookUsed = true; V.toast("Leonardo's Notebook"); await d.onInk(g); S.src = null; } }
    S.busy = false; V.render('all');
  }
  async function startTurn() {
    const S = W.S, P = W.P;
    S.turn++; if (S.spotOn) moveSpot(); P.guard = 0; P.inkActions = 1; P.played = {}; P.types = {}; P.studyBonus = 0; P.synth = false; S.tot = { dmg: 0, ins: 0, grd: 0 }; S.combo = 0; S.lastCard = null;
    await V.turnStart(S.turn);
    for (let i = 0; i < 4; i++) if (P.hum[i] >= 5) { V.toast(HUM[i][0] + ' in excess'); await g.loseHP(3); if (S.over) return; }
    S.chainPrev = null; S.chainN = 0; for (const w of [...P.works]) { if (S.over) return; await tickWork(w, true); } S.chainPrev = null;
    if (S.over) return; if (P.nextGuard) { const n = P.nextGuard; P.nextGuard = 0; await g.guard(n); }
    await drawCards(5 + (P.hum[2] >= 3 ? 1 : 0) + (S.turn === 1 && hasCur('hourglass') ? 2 : 0) - (S.turn === 1 && hasCur('gildedframe') ? 1 : 0)); P.ink = income();
    if (P.nextInk) { P.ink += P.nextInk; V.pop('inkwell', '+' + P.nextInk + ' ink', 'gold', -10); P.nextInk = 0; }
    if (P.cheat) { for (let k = 0; k < P.cheat; k++) { const pool = S.hand.filter(c => !c.cheated && D(c).type !== 'Curse'); if (!pool.length) break; const c = pool[Math.floor(W.rng() * pool.length)]; c.cheated = true; V.toast('The Cardsharp marks ' + D(c).name); } P.cheat = 0; }
    V.render('all');
  }
  /* the beam moves left to right at the start of each turn; a lone enemy stands in it every second turn */
  function moveSpot() { const S = W.S, l = live(); if (!l.length) return; if (l.length === 1) S.spot = S.turn % 2 === 1 ? l[0].i : -1; else { let n = S.spot; for (let k = 0; k < W.ES.length; k++) { n = (n + 1) % W.ES.length; if (!W.ES[n].dead) break; } S.spot = n; } if (V.spot) V.spot(S.spot); }
  /* the Candle (Act III curiosity): once per turn the player may move the beam to any living enemy */
  const candleWhy = i => { const S = W.S; if (!S || S.over || !S.spotOn || !hasCur('candle')) return 'No candle'; if (S.enemyPhase || S.busy) return 'Not now'; if (S.candleTurn === S.turn) return 'The candle has moved the light this turn'; const e = W.ES[i]; if (!e || e.dead) return 'No one there'; if (S.spot === i) return 'Already in the light'; return ''; };
  function setSpot(i) { const S = W.S; if (candleWhy(i)) return false; S.spot = i; S.candleTurn = S.turn; if (V.spot) V.spot(i); V.render('all'); return true; }
  async function endTurn() {
    const S = W.S; if (!S || S.busy || S.over || S.picking) return;
    S.busy = true; S.enemyPhase = true; V.beforeAction(); V.render('all');
    S.combo = 0; V.comboReset();
    const cards = [...S.hand]; S.hand = []; const decays = cards.filter(c => c.id === 'decay' || c.id === 'poison').length;
    for (const c of cards) { delete c.cheated; S.disc.push(c); }
    await V.discardHand(cards);
    if (decays) { V.toast(cards.some(c => c.id === 'poison') ? 'Poison' : 'Decay'); await g.loseHP(2 * decays); }
    // Works that act at the end of your turn (endTick), while the Doubt you applied this turn is still there
    for (const w of [...W.P.works]) {
      const d = D(w.c); if (S.over || !d.endTick) continue;
      await V.tickStart(w); S.fromWork = true; await d.endTick(g, w); S.fromWork = false; V.tickEnd(w); S.src = null;
    }
    for (const e of [...live()]) { if (S.over) break; await V.wait(250); await foeTurn(e); }
    S.enemyPhase = false; if (!S.over) await startTurn(); S.busy = false; V.render('all');
  }
  async function foeTurn(e) {
    const S = W.S, P = W.P;
    if (e.dead) return; const it = trueIntent(e); e.guard = 0; V.render('foe', e);
    await V.intentPulse(e);
    if (it.k === 'atk' || it.k === 'wave') {
      const n = atkValue(e, it); if (it.k === 'atk') e.roar = 0;
      await V.attack(e, it);
      const ab = Math.min(P.guard, n); P.guard -= ab; V.absorbed(ab);
      if (n - ab > 0) await g.loseHP(n - ab);
      if (it.curse && !S.over && !hornBlocks()) { S.disc.push(mk('decay')); V.addedCard('decay', 'discard'); }
      if (it.wither && !S.over) { P.wither = (P.wither || 0) + it.wither; V.toast('Your Works fade'); }
      if (it.numb && !S.over) { const k = it.numb === true ? 1 : it.numb; P.numb = Math.max(P.numb === true ? 1 : (P.numb | 0), k); await V.wait(200); V.numbed(k); }
      if (it.gain && !S.over) { e.guard += it.gain; V.render('foe', e); }
    }
    else if (it.k === 'guard') { e.guard += it.n; await V.foeAct(e, it); }
    else if (it.k === 'obscure') { const k = Math.min(e.mys, it.n); await V.obscureStart(e); e.mys -= k; V.obscured(e, k); await V.wait(300); }
    else if (it.k === 'esc') { e.esc = (e.esc || 0) + it.n; await V.foeAct(e, it); }
    else if (it.k === 'howl') { for (const j of live()) if (j.def.pack || j.def.art === e.def.art) j.roar += it.n; await V.foeAct(e, it); }
    else if (it.k === 'lurk') { e.guard += it.n; e.roar += it.b; await V.foeAct(e, it); }
    else if (it.k === 'bury') { for (let k = 0; k < it.n; k++) { if (k === 0 && hornBlocks()) continue; const c = mk(it.card || 'sand'); S.draw.splice(Math.floor(W.rng() * (S.draw.length + 1)), 0, c); } await V.foeAct(e, it); }
    else if (it.k === 'dawn') { P.numb = (P.numb === true ? 1 : (P.numb | 0)) + it.n; await V.foeAct(e, it); }
    else if (it.k === 'roar') { e.roar += it.n; await V.foeAct(e, it); }
    else if (it.k === 'pilfer') { await V.foeAct(e, it); if (hasCur('bookchain')) V.toast('The Book Chain holds'); else { const c = P.inkwell.pop(); if (c) { S.disc.push(c); V.pilfered(c); } else V.toast('Pilfer finds nothing'); } }
    else if (it.k === 'curse') { if (!hornBlocks()) S.disc.push(mk('decay')); await V.foeAct(e, it); }
    else if (it.k === 'heal') { const h = Math.min(e.maxVit - e.vit, it.n); e.vit += h; await V.foeAct(e, it); }
    else if (it.k === 'cup' && hornBlocks()) { await V.foeAct(e, it); }
    else if (it.k === 'cup') { await V.foeAct(e, it); const c = mk(it.card || 'poison'); if (S.hand.length < 10) { S.hand.push(c); await V.give(c, 'enemies'); V.toast(D(c).name + ' is in your hand'); } else { S.disc.push(c); V.toast('Hand full: ' + D(c).name + ' goes to your discard pile'); V.render('piles'); } }
    else if (it.k === 'burn') { await V.foeAct(e, it); const ws = P.works; if (ws.length) { let bi = 0; ws.forEach((w, i) => { if ((D(w.c).cost || 0) >= (D(ws[bi].c).cost || 0)) bi = i; }); const w = ws.splice(bi, 1)[0]; if (it.toDisc) { S.disc.push(w.c); V.toast(D(w.c).name + ' is thrown off the table'); } else { P.consumed.push(w.c); V.toast(D(w.c).name + ' burns'); } V.render('table'); } else V.toast('Nothing to burn'); }
    else if (it.k === 'ready') { await V.foeAct(e, it); }
    else if (it.k === 'cheat') { P.cheat = (P.cheat || 0) + 1; await V.foeAct(e, it); }
    else if (it.k === 'command') { for (const j of live()) j.roar += it.n; await V.foeAct(e, it); }
    else if (it.k === 'wither') { P.wither = (P.wither || 0) + it.n; await V.foeAct(e, it); V.toast('Your Works fade'); }
    else if (it.k === 'plunder') { await V.foeAct(e, it); const own = (S.curios || []).filter(k => CURIO[k]); if (own.length) { const k = own[Math.floor(W.rng() * own.length)]; S.curios = S.curios.filter(x => x !== k); S.plundered = [...(S.plundered || []), k]; V.toast(CURIO[k].name + ' is plundered for this fight'); } else { const c = P.inkwell.pop(); if (c) { S.disc.push(c); V.pilfered(c); } else V.toast('Plunder finds nothing'); } }
    else if (it.k === 'gnaw') { await V.foeAct(e, it); if (S.disc.length) { const c = S.disc.splice(Math.floor(W.rng() * S.disc.length), 1)[0]; P.consumed.push(c); V.gnawed(c); } else V.toast('Gnaw finds nothing'); }
    if (S.over) return;
    e.doubt = Math.max(0, e.doubt - 1); if (e.def.clock) e.hours = (e.hours || 0) + 1;
    if (it.k === 'wave' && !e.warned) e.level += e.vit < e.maxVit / 2 ? 2 : 1;
    if (e.def.fire && !e.calm) e.level += 1;
    e.step++; V.render('foe', e); await V.wait(300);
  }
  function endFight(won) {
    const S = W.S; if (S.over) return;
    S.over = true; S.won = won; S.busy = true;
    // playtest log: one compact line per fight in a run (encounter, result, turns, Vitality lost, how each enemy ended)
    if (S.run && W.RUN) (W.RUN.fights = W.RUN.fights || []).push({ act: W.RUN.act || 1, enc: S.encKey, won: won ? 1 : 0, turns: S.turn, lost: Math.max(0, (S.hp0 || 0) - Math.max(0, W.P.hp)), paths: W.ES.map(e => e.path === 'understanding' ? 'U' : e.path === 'force' ? 'F' : e.path === 'bribed' ? 'B' : '-').join('') });
    // the Wunderkammer (U3): a fight won against an enemy (bribed ones do not count), a Masterpiece finished in this act
    if (S.run && W.RUN && W.colEarn) { const t = won ? W.ES.filter(e => e.path !== 'bribed').map(e => 'foe:' + e.def.art) : []; if (W.P.works.some(w => w.c.id === 'masterpiece' && w.n >= 5)) t.push('mp:' + (W.RUN.act || 1)); if (t.length) W.colEarn(...t); }
    if (won) {
      S.reward = { offer: W.ES.every(e => e.path === 'bribed') ? [] : rollOffer(), taken: null, curio: null };
      if (S.run && S.node && S.node.contract) S.reward.contract = contractResult(S.node.contract);
      if (S.run && S.node && S.node.type === 'elite' && !S.node.curio) { const pools = (W.C.ELITE_CURIO && W.C.ELITE_CURIO[W.RUN.act || 1]) || ['egypt', 'cave']; let cu = null; for (const p of pools) { cu = W.randomCurio(p); if (cu) break; } S.node.curio = cu || 'none'; if (cu) { W.grantCurio(cu); S.reward.curio = cu; } }
    }
    V.fightEnd(won);
  }

  /* ---------- rewards ---------- */
  /* rewards come from the launch disciplines; disciplines already in the deck are twice as likely */
  function rollOffer() {
    const S = W.S, rng = W.rng, mine = new Set();
    (S.run ? W.RUN.deck.map(x => x.id) : Object.keys(deckCards())).forEach(id => { const d = CARDS[id].disc; if (d !== 'Neutral') mine.add(d); });
    const pool = r => { const ids = Object.keys(CARDS).filter(id => CARDS[id].rar === r && LAUNCH.includes(CARDS[id].disc)); return ids.flatMap(id => mine.has(CARDS[id].disc) ? [id, id] : [id]); };
    const tier = ENC[S.encKey].tier, und = W.ES.some(e => e.path === 'understanding'), easy = S.node && S.node.type === 'easy';
    /* easy fights: pick 1 of 2 common cards with a 10% rare chance (concept doc) */
    const rar = easy ? ['Common', 'Common'] : [0, 1, 2].map(() => rng() < REWARD.uncommon ? 'Uncommon' : 'Common');
    if (tier !== 'Regular' && !rar.includes('Uncommon')) rar[Math.floor(rng() * 3)] = 'Uncommon';
    if (rng() < (easy ? REWARD.rareEasy : REWARD.rare) + (und ? REWARD.understandBonus : 0)) rar[Math.floor(rng() * rar.length)] = 'Rare';
    const out = []; rar.forEach(r => { let o = pool(r).filter(id => !out.includes(id)); if (!o.length) o = pool('Common').filter(id => !out.includes(id)); if (o.length) out.push(o[Math.floor(rng() * o.length)]); });
    return out;
  }
  function takeCard(i) {
    const S = W.S; if (!S.reward || S.reward.taken) return;
    if (i >= 0) { const id = S.reward.offer[i]; S.reward.taken = id; W.found[id] = (W.found[id] || 0) + 1; W.store.set('wk-found', W.found); if (S.run) { W.RUN.deck.push({ id, up: false }); W.RUN.gained.push(id); W.saveRun(); } }
    else S.reward.taken = 'skipped';
  }

  /* ---------- a new fight ---------- */
  async function newFight(o) {
    o = o || {}; W.uid = 0;
    const encKey = o.enc || W.setup.enc, enc = ENC[encKey];
    const list = o.deck || Object.entries(deckCards()).flatMap(([id, n]) => Array(n).fill(0).map(() => ({ id })));
    const deck = list.map(x => { const c = mk(x.id); c.up = !!x.up; return c; });
    W.S = { tot: { dmg: 0, ins: 0, grd: 0 }, combo: 0, chainPrev: null, chainN: 0, fromWork: false, upg: false, encKey, run: !!o.run, node: o.node || null, turn: 0, over: false, won: false, busy: true, act: enc.act, target: 0, draw: shuffle(deck), hand: [], disc: [], picking: null, src: null, pendingSynth: false, enemyPhase: false, newCodex: [], st: { dmg: 0, ins: 0, taken: 0, played: 0, inked: 0 } };
    W.P = { hp: o.hp === undefined ? 60 : o.hp, max: o.max || 60, guard: 0, faith: 0, hum: [0, 0, 0, 0], ink: 0, inkActions: 1, inkwell: [], works: [], consumed: [], workDiscount: 0, numb: false, played: {}, synth: false };
    W.S.hp0 = W.P.hp;
    const seen = {};
    W.ES = enc.foes.map((k, i) => { const d = FOES[k], sk = d.art || k; const off = seen[sk] || 0; seen[sk] = off + 1; return { i, def: d, vit: d.vit, maxVit: d.vit, mys: 0, maxMys: d.mys, guard: d.startGuard || 0, doubt: o.fear ? 1 : 0, step: off, roar: 0, esc: 0, level: d.fire || 1, warned: false, risen: false, dead: false, path: null }; });
    const S = W.S, P = W.P;
    S.spotOn = !!(W.C.SPOT && W.C.SPOT.acts.includes(enc.act)); S.spot = -1;
    S.curios = o.curios || []; if (o.decay) S.draw.push(mk('decay')); if (o.ink) P.nextInk = o.ink;
    let canopic = null;
    if (hasCur('canopic') && P.inkwell.length < W.R.inkwellMax) { const c = S.draw[S.draw.length - 1]; if (c && D(c).ink) { S.draw.pop(); P.inkwell.push(c); canopic = c; } }
    V.fightStart(enc);
    if (canopic) V.toast('Canopic Jar inks ' + D(canopic).name);
    await startTurn(); S.busy = false; V.render('all');
  }

  /* What a won fight in a run pays (v4.0, decisions D5 and M1), by tier (Regular, Elite, Guardian; content DUCATS and FRAG_GAIN):
     Ducats, the run purse for the Market and events, doubled unless every enemy fell to understanding (the reward for force);
     Fragments, the Wunderkammer currency, by tier alone, banked when the run ends. Content without the tables keeps the v1.6 purse (10 / 25 / 40). */
  const fightTier = () => { const t = ENC[W.S.encKey].tier; return t === 'Guardian' ? 'Guardian' : t === 'Elite' ? 'Elite' : 'Regular'; };
  function fightDucats() { const DU = W.C.DUCATS || { Regular: 10, Elite: 25, Guardian: 40 }, base = DU[fightTier()]; if (W.ES.every(e => e.path === 'bribed')) return 0; return W.ES.every(e => e.path === 'understanding') ? base : base * 2; }

  /* Contracts (Act II, v4.3): a fight place may carry a patron's letter with an optional goal. Fulfilled, it pays CONTRACT_PAY Ducats or upgrades a card,
     times x (the Patron's Offer doubles one, the Medici Florin doubles all) */
  const CONTRACT_GOALS = { understand: 'Win by understanding every enemy', swift: 'Win within 5 turns', nostrike: 'Win without inking a Strike', masterpiece: 'Finish with a Masterpiece at stage 3 or higher' };
  function contractResult(k) {
    const S = W.S, P = W.P, goal = k.goal;
    const ok = goal === 'understand' ? W.ES.every(e => e.path === 'understanding') : goal === 'swift' ? S.turn <= 5 : goal === 'nostrike' ? !S.inkedStrike : goal === 'masterpiece' ? P.works.some(w => w.c.id === 'masterpiece' && w.n >= 3) : false;
    return { goal, ok, x: (k.x || 1) * (hasCur('florin') ? 2 : 1), taken: null };
  }
  /* Mercenaries (the Landsknechts, v4.3): during your turn in a run, pay their price in Ducats and one leaves the fight */
  const canBribe = e => { const S = W.S; return !!(e && !e.dead && e.def.merc && S && S.run && W.RUN && !S.over && !S.busy && !S.enemyPhase && !S.picking && (W.RUN.duc || 0) >= e.def.merc); };
  async function bribe(i) {
    const S = W.S, e = W.ES[i]; if (!canBribe(e)) return false;
    S.busy = true; W.RUN.duc -= e.def.merc; e.dead = true; e.path = 'bribed';
    await V.kill(e, 'bribed');
    if (!live().length) endFight(true); else { tgt(); V.render('foes'); }
    if (!S.over) S.busy = false; V.render('all'); return true;
  }
  function fightFragments() { const FG = W.C.FRAG_GAIN || { Regular: 0, Elite: 0, Guardian: 0 }; return FG[fightTier()] || 0; }

  Object.assign(W, {
    candleWhy, setSpot,
    g, D, mk, hasCur, curseCount, income, inkValue, live, tgt, revealed, lit, intentOf, trueIntent, nextIntent, atkValue, CONTRACT_GOALS, canBribe, bribe, deckCards, inkwellCount, codexUnlock,
    costOf, playBlock, inkBlock, canPlay: c => !playBlock(c), canInk: c => !inkBlock(c),
    giveCard, drawCards, consumeFromHand, tickWork, playCard, inkCard, startTurn, endTurn, foeTurn, endFight,
    rollOffer, takeCard, newFight, fightDucats, fightFragments, shuffle,
  });
}
