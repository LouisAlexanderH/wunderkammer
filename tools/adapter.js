// Bot adapter for the modular engine: the same shape as the oracle adapter in oracle.cjs.
import { createGame, memoryStore } from '../engine/game.js';
import { CONTENT } from '../content/index.js';
import { choosePick } from './bot.js';

export function engineAdapter(seed, opts = {}) {
  const content = opts.content || CONTENT;
  const W = createGame({ content, seed, rng: opts.rng, store: memoryStore(opts.store || {}), rules: opts.rules });
  const A = {
    W, get S() { return W.S }, get P() { return W.P }, get ES() { return W.ES }, CARDS: content.CARDS,
    costOf: c => W.costOf(c), playBlock: c => W.playBlock(c), inkBlock: c => W.inkBlock(c), income: () => W.income(),
    intentOf: e => W.intentOf(e), atkValue: (e, it) => W.atkValue(e, it), live: () => W.live(),
    play: (c, t) => W.playCard(c, t), ink: c => W.inkCard(c), end: () => W.endTurn(),
    async newFight(o) { Object.assign(W.setup, o.setup || {}); if (o.custom) W.custom = o.custom; await W.newFight(o.fight); },
  };
  W.ask = { pickList: async (t, l) => choosePick(A, l), pickHand: async () => choosePick(A, W.S.hand.slice()) };
  return A;
}

// run actions on the engine, the same calls the screens make
export function engineRunAdapter(seed, opts = {}) {
  const A = engineAdapter(seed, opts), W = A.W;
  Object.defineProperty(A, 'RUN', { get: () => W.RUN });
  Object.assign(A, {
    SHOP_PRICE: (opts.content || CONTENT).SHOP_PRICE,
    reachable: () => W.reachable(),
    async start(deck) { W.setup.deck = deck; W.startRun(); },
    async travel(id) { const t = W.travel(id); if (t.kind === 'fight') { await t.done; return 'fight'; } return t.kind; },
    async defeat() { W.runDefeat(); },
    offer: () => W.S.reward.offer.slice(),
    async take(i) { W.takeCard(i); },
    async afterFight() { return W.runAfterFight(); },
    transitionOpts: () => W.RUN.transition.opts.slice(),
    async transitionTake(id) { W.transitionTake(id); },
    async node(kind, d, n) {
      const c = d.choice;
      if (kind === 'refuge') { if (c === 'rest') W.refugeRest(); else W.upgradeAt(d.idx, 'refuge:upgrade'); }
      else if (kind === 'pal') { if (c === 'scrape') W.palScrape(d.idx); }
      else if (kind === 'find') { if (c === 'take') W.findTake(n); }
      else if (kind === 'plato') W.plato(c, d.picks);
      else if (kind === 'resto') { if (c === 'up') W.upgradeAt(d.idx); }
      else if (kind === 'shop') { for (const a of d.acts) { if (a.buy) W.shopBuyCard(n, a.buy); if (a.curio) W.shopBuyCurio(n); if (a.remove !== undefined) W.shopRemove(n, a.remove); } }
      else if (kind === 'weighing') W.weighing(c, d.idx);
      else if (kind === 'scribe') W.scribe(c, d.idx);
      else if (kind === 'reeds') W.reeds(c);
      else if (kind === 'bales') W.bales(c, n, d.pick);
      else if (kind === 'razor') W.razor(c, d.idx);
      else if (kind === 'dance') W.dance(c, d.idx);
      else if (kind === 'loved') W.loved(c);
      else if (kind === 'dignity') W.dignity(c, d.picks, d.disc);
      else if (kind === 'patron') W.patron(c);
      else if (kind === 'wager') W.wager(c);
      else if (kind === 'demon') W.demon(c, d.idx);
      else if (kind === 'stilllife') W.stilllife(c, d.idx);
      return W.backToMap();
    },
  });
  return A;
}
