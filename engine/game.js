// Game factory: one world object (W) with state, rules and the ports to the outside.
// view: visible effects (no-op when headless). ask: choices during an effect. store: persistence.
import { mulberry32 } from './rng.js';
import { installCombat } from './combat.js';
import { installRun } from './run.js';
import { installMeta } from './meta.js';
import { installCollection } from './collection.js';

export const silentView = new Proxy({}, { get: (t, k) => (k === 'then' ? undefined : () => undefined) });
export function memoryStore(init = {}) { const m = { ...init }; return { get: (k, d) => (k in m ? JSON.parse(JSON.stringify(m[k])) : d), set: (k, v) => { m[k] = JSON.parse(JSON.stringify(v)); }, dump: () => m }; }

export function createGame({ content, seed, rng, view, ask, store, rules } = {}) {
  store = store || memoryStore();
  const W = {
    C: content, R: { ...content.RULES, ...(rules || {}) }, rng: rng || mulberry32(seed >>> 0 || 1), V: view || silentView, store,
    ask: ask || { pickHand: async () => null, pickList: async (t, l) => l[0] },
    uid: 0, S: null, P: null, ES: [], RUN: null,
    setup: store.get('wk-setup3', { deck: 'dialectician', enc: 'bears' }),
    custom: store.get('wk-custom', { ...content.PRESETS.phil6.cards }), budget: store.get('wk-budget', 6), testMode: store.get('wk-test', false),
    codex: store.get('wk-codex', {}), found: store.get('wk-found', {}),
    META: store.get('wk-meta', null) || { frag: content.START_FRAG || 0, owned: {}, deck: { ...(content.STARTER_MIX || { rebuttal: 4, shelter: 3, inquiry: 3 }) }, clears: 0 },
  };
  if ((!content.PRESETS[W.setup.deck] && W.setup.deck !== 'wk') || !content.ENC[W.setup.enc]) W.setup = { deck: 'wk', enc: 'bears' };
  W.RUN = store.get('wk-run', null);
  /* runs saved before v4.0 carried one purse in frag: it becomes the Ducats, and stays as the Fragments banked at the end (what it would have banked before) */
  if (W.RUN && W.RUN.duc === undefined) W.RUN.duc = W.RUN.frag || 0;
  installCombat(W); installRun(W); installMeta(W); installCollection(W);
  return W;
}
