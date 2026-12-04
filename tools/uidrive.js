// Drives the real screens in a browser (Playwright): buttons are clicked, deck pickers answered.
// Same adapter shape as the engine and oracle adapters, so the bot can play a run through the UI.
import { choosePick } from './bot.js';
const tick = () => new Promise(r => setTimeout(r, 0));
const q = s => document.querySelector(s);
async function until(f, max = 20000) { for (let i = 0; i < max; i++) { if (f()) return; await tick(); } throw new Error('ui timeout'); }
const settle = async (n = 20) => { for (let i = 0; i < n; i++) await tick(); };
async function click(sel) { const b = typeof sel === 'string' ? q(sel) : sel; if (!b) throw new Error('missing ' + sel); b.click(); await settle(); }
async function pickDeck(idxs) { await until(() => q('#sheetOv.on [data-pi]') || q('#sheetOv.on #pOk')); for (const i of idxs) await click(`#sheet [data-pi="${i}"]`); await click('#pOk'); }

export function uiRunAdapter() {
  const K = window.__wk, W = K.W, C = K.CONTENT;
  async function drive(p) {
    let done = false, err = null; Promise.resolve(p).then(() => done = true, e => { done = true; err = e; });
    for (let i = 0; i < 20000 && !(done && (!W.S || !W.S.busy || W.S.over)); i++) {
      await tick(); const S = W.S;
      if (S && S.picking) { const r = S.picking.res; const c = choosePick(A, S.hand.slice()); S.picking = null; r(c); continue; }
      const ov = q('#sheetOv.on'); if (ov) { const bs = [...ov.querySelectorAll('[data-pick]')]; if (bs.length) { const all = [...W.P.inkwell, ...W.S.disc]; const cands = bs.map(b => all.find(c => String(c.uid) === b.dataset.pick)).filter(Boolean); const c = choosePick(A, cands); bs.find(b => b.dataset.pick === String(c.uid)).click(); continue; } }
    }
    await settle(5); if (err) throw err;
  }
  const A = {
    get S() { return W.S }, get P() { return W.P }, get ES() { return W.ES }, get RUN() { return W.RUN }, CARDS: C.CARDS, SHOP_PRICE: C.SHOP_PRICE,
    costOf: c => W.costOf(c), playBlock: c => W.playBlock(c), inkBlock: c => W.inkBlock(c), income: () => W.income(), intentOf: e => W.intentOf(e), atkValue: (e, it) => W.atkValue(e, it), live: () => W.live(),
    play: (c, t) => drive(W.playCard(c, t)), ink: c => drive(W.inkCard(c)), end: () => drive(W.endTurn()),
    reachable: () => W.reachable(),
    async start(deck) { W.setup.deck = deck; K.startRun(); await settle(); },
    async travel(id) { const n = W.RUN.map[id]; const p = K.travel(id); if (n.enc) { await drive(p); return 'fight'; } await p; await settle(); return n.type === 'event' ? (n.ev || 'plato') : n.type; },
    async defeat() { await until(() => W.RUN.over); await settle(); },
    offer: () => W.S.reward.offer.slice(),
    async take(i) { await until(() => W.S.rewardBusy === false); await K.takeCard(i); await until(() => !W.S.rewardBusy); },
    async afterFight() { const n = W.RUN.map[W.RUN.pos]; K.runAfterFight(); await settle(); if (n.type === 'guard') return W.RUN.transition && !W.RUN.over ? 'transition' : 'complete'; return 'map'; }, // v5.12: any act can lead on
    transitionOpts: () => [...document.querySelectorAll('#evOv [data-take]')].map(b => b.dataset.take),
    async transitionTake(id) { const a0 = W.RUN.act; await click(`#evOv [data-take="${id}"]`); await until(() => W.RUN.act === a0 + 1); await settle(); },
    async node(kind, d, n) {
      const c = d.choice;
      if (kind === 'refuge') { if (c === 'rest') await click('#rHeal'); else { await click('#rUp'); await pickDeck([d.idx]); } }
      else if (kind === 'pal') { if (c === 'scrape') { await click('#pScr'); await pickDeck([d.idx]); } else await click('#pLeave'); }
      else if (kind === 'find') await click(c === 'take' ? '#fTake' : '#fLeave');
      else if (kind === 'plato') { if (c === 'stay') await click('#e1'); else if (c === 'climb') { await click('#e2'); if (q('#sheetOv.on')) await pickDeck(d.picks || []); } else await click('#e3'); await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'resto') { if (c === 'up') { await click('#rsUp'); await pickDeck([d.idx]); } else await click('#rsNo'); }
      else if (kind === 'shop') { for (const a of d.acts) { if (a.buy) await click(`#evOv [data-sbuy="${a.buy}"]`); if (a.curio) await click('#evOv [data-scur]'); if (a.remove !== undefined) { await click('#evOv [data-srem]'); await pickDeck([a.remove]); } } await click('#shopOut'); }
      else if (kind === 'weighing') { if (c === 'confess') { await click('#w1'); await pickDeck([d.idx]); } else await click(c === 'claim' ? '#w2' : '#w3'); await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'scribe') { if (c === 'copy') { await click('#s1'); await pickDeck([d.idx]); } else if (c === 'own') { await click('#s2'); await pickDeck([d.idx]); } else await click('#s3'); await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'reeds') { await click(c === 'rest' ? '#f1' : c === 'plough' ? '#f2' : '#f3'); await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'bales') { if (c === 'reason') { await click('#b2'); await click('#bp' + (d.pick === 1 ? 1 : 0)); } else await click(c === 'chance' ? '#b1' : '#b3'); await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'razor') { if (c === 'shave') { await click('#z1'); await pickDeck([d.idx]); } else await click('#z3'); await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'loved') { await click(c === 'loved' ? '#lv1' : c === 'feared' ? '#lv2' : '#lv3'); await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'dignity') { if (c === 'rise') { await click('#dg1'); await until(() => q('#sheetOv.on [data-dc]')); await click(`#sheet [data-dc="${d.disc}"]`); await pickDeck(d.picks); } else if (c === 'descend') { await click('#dg2'); await pickDeck(d.picks); } else { await click('#dg3'); await pickDeck(d.picks); } await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'wager') { await click(c === 'wager' ? '#pw1' : c === 'bargain' ? '#pw2' : '#pw3'); await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'demon') { if (c === 'certainty') { await click('#dm2'); await pickDeck([d.idx]); } else await click(c === 'doubt' ? '#dm1' : '#dm3'); await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'stilllife') { if (c === 'skull') { await click('#sl2'); await pickDeck([d.idx]); } else await click(c === 'fruit' ? '#sl1' : '#sl3'); await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'patron') { await click(c === 'accept' ? '#pt1' : c === 'contract' ? '#pt2' : '#pt3'); await until(() => q('#eOn')); await click('#eOn'); }
      else if (kind === 'dance') { if (c === 'pay') { await click('#d2'); await pickDeck([d.idx]); } else await click(c === 'join' ? '#d1' : '#d3'); await until(() => q('#eOn')); await click('#eOn'); }
      await settle(); return W.RUN.over ? 'defeat' : 'map';
    },
  };
  return A;
}
