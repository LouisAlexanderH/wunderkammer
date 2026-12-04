// Meta progression: the Wunderkammer. Fragments earned in runs unlock discipline cards for the starter deck.
// Commons can be bought at once; uncommons and rares must be found in a run first. Budget grows by 1 per Act Guardian, 6 to 15.
// The starter deck always holds 10 cards (v4.0, decision M2): a discipline card put in takes the place of a starter card,
// and a discipline card taken out gives its place back to one, so the deck never needs fixing before a journey.
export function installMeta(W) {
  const { CARDS, RAR_COST, PRICE, STARTERS } = W.C;
  const MIX = W.C.STARTER_MIX || { rebuttal: 4, shelter: 3, inquiry: 3 };
  W.saveMeta = () => W.store.set('wk-meta', W.META);
  const metaBudget = () => Math.min(15, 6 + W.META.clears);
  const wkCount = () => Object.values(W.META.deck).reduce((a, b) => a + b, 0);
  const wkBudget = () => Object.entries(W.META.deck).reduce((s, [id, n]) => s + (RAR_COST[CARDS[id].rar] || 0) * n, 0);
  const wkValid = () => wkCount() === 10 && wkBudget() <= metaBudget();
  const isFound = id => !!W.found[id];
  const isStarter = id => STARTERS.includes(id);
  const owns = id => isStarter(id) || !!W.META.owned[id];
  const priceOf = id => PRICE[CARDS[id].rar];
  const canBuy = id => { const d = CARDS[id]; return !W.META.owned[id] && !isStarter(id) && (d.rar === 'Common' || isFound(id)); };
  function buy(id) { const pr = priceOf(id); if (W.META.frag < pr || !canBuy(id)) return false; W.META.frag -= pr; W.META.owned[id] = 1; W.saveMeta(); return true; }
  // cards for sale that the purse covers now, cheapest first (the home screen's hint)
  const affordable = ids => ids.filter(id => canBuy(id) && W.META.frag >= priceOf(id)).sort((a, b) => priceOf(a) - priceOf(b));
  // how many of them the purse buys together, cheapest first
  const affordCount = ids => { let f = W.META.frag, k = 0; for (const id of affordable(ids)) { if (f < priceOf(id)) break; f -= priceOf(id); k++; } return k; };

  /* starter places: put a starter back where the mix is shortest, take one out where it is longest (ties: Rebuttal, Inquiry, Shelter out; Shelter, Inquiry, Rebuttal in) */
  const cnt = id => W.META.deck[id] || 0;
  const starterOut = (not) => ['rebuttal', 'inquiry', 'shelter'].filter(x => cnt(x) && x !== not).sort((a, b) => (cnt(b) - (MIX[b] || 0)) - (cnt(a) - (MIX[a] || 0)) || cnt(b) - cnt(a))[0] || null;
  const starterIn = (not) => ['shelter', 'inquiry', 'rebuttal'].filter(x => x !== not).sort((a, b) => ((MIX[b] || 0) - cnt(b)) - ((MIX[a] || 0) - cnt(a)))[0];
  const inc = (id, d) => { W.META.deck[id] = cnt(id) + d; if (!W.META.deck[id]) delete W.META.deck[id]; };

  /* why a card cannot go into the deck now ('' when it can) */
  function addWhy(id) {
    if (!owns(id)) return canBuy(id) ? 'Unlock it first' : 'Find it on a journey first';
    if (isStarter(id)) return '';
    if (cnt(id) >= 2) return 'At most 2 copies';
    const left = metaBudget() - wkBudget(), need = RAR_COST[CARDS[id].rar] || 0;
    if (need > left) return `Needs ${need} budget, ${left} left`;
    if (wkCount() >= 10 && !starterOut(id)) return 'No starter card left to replace';
    return '';
  }
  /* put one copy in; a full deck gives up a starter card. Returns { ok, out } with the starter that left, or { ok: false, why } */
  function deckPut(id) {
    const why = addWhy(id); if (why) return { ok: false, why };
    let out = null;
    if (wkCount() >= 10) { out = starterOut(id); if (!out) return { ok: false, why: 'Deck is full' }; inc(out, -1); }
    inc(id, 1); W.saveMeta(); return { ok: true, out };
  }
  /* take one copy out; its place goes to the starter card the mix is shortest of (for a starter: another starter). Returns { ok, back } */
  function deckTake(id) {
    if (!cnt(id)) return { ok: false };
    inc(id, -1); let back = null;
    if (wkCount() < 10) { back = starterIn(isStarter(id) ? id : null); inc(back, 1); }
    W.saveMeta(); return { ok: true, back };
  }
  /* the starter card that would leave if this card went in now (null when the deck has room) */
  const wouldReplace = id => (wkCount() >= 10 ? starterOut(id) : null);
  /* swap one starter for another (the starter mix is free) */
  function deckSwap(from, to) { if (!isStarter(from) || !isStarter(to) || !cnt(from) || from === to) return false; inc(from, -1); inc(to, 1); W.saveMeta(); return true; }
  /* fill a short deck (saves from before v4.0) with starter cards */
  function deckFill() { let k = 0; while (wkCount() < 10) { inc(starterIn(), 1); k++; } if (k) W.saveMeta(); return k; }

  // kept for the test tools: plain add and remove without the starter swap
  function deckAdd(id) { const max = isStarter(id) ? 10 : 2, k = cnt(id); if (k >= max || wkCount() >= 10) return false; W.META.deck[id] = k + 1; W.saveMeta(); return true; }
  function deckRemove(id) { W.META.deck[id] = Math.max(0, cnt(id) - 1); if (!W.META.deck[id]) delete W.META.deck[id]; W.saveMeta(); }
  const sumCards = o => Object.values(o).reduce((a, b) => a + b, 0);
  const budgetOf = o => Object.entries(o).reduce((s, [id, n]) => s + RAR_COST[CARDS[id].rar] * n, 0);
  const deckValid = () => W.testMode ? sumCards(W.custom) >= 5 : sumCards(W.custom) === 10 && budgetOf(W.custom) <= W.budget;
  Object.assign(W, { metaBudget, wkCount, wkBudget, wkValid, isFound, isStarter, owns, priceOf, canBuy, buy, affordable, affordCount, addWhy, deckPut, deckTake, wouldReplace, deckSwap, deckFill, deckAdd, deckRemove, sumCards, budgetOf, deckValid });
}
