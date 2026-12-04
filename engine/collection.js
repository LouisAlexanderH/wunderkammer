// The Wunderkammer collection (P5; decisions U3 to U11): every place in the room is filled once, for good, by deeds on
// journeys, and the dealer sells decor for Fragments. Purely cosmetic: earning never touches the run, the rng or the logs.
// v5.14 (Louis: a stronger grind): a place needs its deed n times (area.n), or every answer of its event (area.ans).
// The state lives in the store only ('wk-collection': got, pend, cnt, decor), never in W, so the bots' lookahead (a store that
// keeps nothing) earns nothing. pend lists places earned but not yet revealed in the room (the room shows them on return).
// cnt counts each trigger that matters to a place: one fight, event or journey end counts once, however many enemies it had.
export function installCollection(W) {
  const COL = W.C.COLLECTION || { walls: [], areas: {}, decor: {} };
  const byTrig = {}, counted = new Set();
  for (const [k, a] of Object.entries(COL.areas)) {
    (byTrig[a.trig] = byTrig[a.trig] || []).push(k); counted.add(a.trig);
    for (const x of a.ans || []) counted.add(a.trig + ':' + x);
  }
  const colState = () => { const c = W.store.get('wk-collection', null) || {}; return { got: c.got || {}, pend: c.pend || [], cnt: c.cnt || {}, decor: c.decor || {} }; };
  const colSave = c => W.store.set('wk-collection', c);
  const done = (a, cnt) => a.ans ? a.ans.every(x => cnt[a.trig + ':' + x]) : (cnt[a.trig] || 0) >= (a.n || 1);
  /* count these triggers once each and fill every place they complete; returns the places new to the collection */
  function colEarn(...trigs) {
    const ts = [...new Set(trigs)].filter(t => counted.has(t)); if (!ts.length) return [];
    const c = colState(), out = [];
    for (const t of ts) c.cnt[t] = (c.cnt[t] || 0) + 1;
    for (const t of ts) for (const k of byTrig[t] || []) if (!c.got[k] && done(COL.areas[k], c.cnt)) { c.got[k] = 1; c.pend.push(k); out.push(k); }
    colSave(c); if (out.length) W.colNew = (W.colNew || 0) + out.length;
    return out;
  }
  /* how far a place is: { have, need, ans } (ans: the event's answers given so far) */
  function colProgress(k) {
    const a = COL.areas[k], c = colState();
    if (a.ans) { const given = a.ans.filter(x => c.cnt[a.trig + ':' + x]); return { have: given.length, need: a.ans.length, ans: given }; }
    const need = a.n || 1; return { have: Math.min(need, c.cnt[a.trig] || 0), need };
  }
  const colSeen = k => { const c = colState(); c.pend = c.pend.filter(x => x !== k); colSave(c); };
  const colCount = () => Object.keys(colState().got).filter(k => COL.areas[k]).length;
  /* decor: on sale once enough places are filled; bought once, with Fragments */
  const decorOpen = id => !!COL.decor[id] && colCount() >= (COL.decor[id].after || 0);
  function decorBuy(id) {
    const d = COL.decor[id], c = colState();
    if (!d || c.decor[id] || !decorOpen(id) || W.META.frag < d.price) return false;
    W.META.frag -= d.price; W.saveMeta(); c.decor[id] = 1; colSave(c); return true;
  }
  /* testing: set the collection outright (keys filled, nothing pending), or grant places to be revealed */
  const colSet = (keys, decor) => colSave({ got: Object.fromEntries(keys.map(k => [k, 1])), pend: [], cnt: {}, decor: decor || colState().decor });
  const colGrant = keys => { const c = colState(); for (const k of keys) if (COL.areas[k] && !c.got[k]) { c.got[k] = 1; c.pend.push(k); } colSave(c); };
  /* the end of a journey: the journeys ended, curiosities carried to a won end (v5.14), and a win through all three acts */
  const colJourneyEnd = won => { const R = W.RUN; W.colEarn('end', ...(won ? (R.curios || []).map(c => 'curio:' + c) : []), ...(won && (R.act || 1) >= 3 ? ['win3'] : [])); };
  Object.assign(W, { colState, colEarn, colProgress, colSeen, colCount, decorOpen, decorBuy, colSet, colGrant, colJourneyEnd });
}
