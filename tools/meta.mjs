// Meta progression with bot v2 (backlog 1.3, decision M1): a bot player plays journeys one after another with its
// Wunderkammer deck, banks Fragments, unlocks cards in its wish order and rebuilds the deck within the budget.
//   node tools/meta.mjs [--bot=v2|v3] [--acts=3] [--players=12] [--runs=15] [--styles=phil,art,mix] [--frag=10,25,40,0] [--price=40,150,400] [--start=40] [--decor=none|first|late]
// --frag: Fragments per Regular, Elite and Guardian fight and for a won run. --price: Wunderkammer price of a common, uncommon and rare. --start: Fragments of a new save.
// --decor: the dealer's decor (v5.13, U4): first buys each piece as soon as it is on sale and affordable, before any card; late buys it
// only with Fragments left after the wished cards. Prints also the Wunderkammer places filled and the Fragments left unspent.
// Prints, per journey number: Fragments banked, cards owned by rarity, budget in use, Act I and run won; then the journey on which
// the first common, uncommon and rare were unlocked. Read the numbers as a careful player's pace; a new human is slower.
import { runAdapter2, playRun2 } from './bot2.js';
import { runAdapter3, playRun3 } from './bot3.js';
import { POLICY3 } from './policy3.js';
import { CONTENT } from '../content/index.js';

const args = process.argv.slice(2);
const opt = (k, d) => (args.find(a => a.startsWith('--' + k + '=')) || `--${k}=${d}`).split('=').slice(1).join('=');
const PLAYERS = +opt('players', 12), RUNS = +opt('runs', 15), STYLES = opt('styles', 'phil,art,mix').split(','), DECOR = opt('decor', 'none');

// what each style wants, in order; x2 = take two copies when the budget allows
export const WISH = {
  phil: ['thesis', 'antithesis', 'gadfly', 'socratic', 'counter', 'reductio', 'academy', 'thesis x2', 'antithesis x2', 'maieutics', 'crossexam', 'irony', 'lyceum', 'stoic', 'elenchus'],
  art: ['underdrawing', 'cavepainting', 'scaffold', 'charcoal', 'masterpiece', 'perspective', 'varnish', 'workshop', 'scaffold x2', 'chisel', 'stele', 'grandworkshop', 'finaltouch', 'mosaic', 'patron'],
  mix: ['thesis', 'antithesis', 'cavepainting', 'underdrawing', 'socratic', 'gadfly', 'perspective', 'counter', 'scaffold', 'reductio', 'academy', 'masterpiece', 'stele', 'chisel'],
};

export async function simulate({ style, players = PLAYERS, runs = RUNS, content = CONTENT, seed0 = 31000, bot = opt('bot', 'v2'), decor = DECOR }) {
  const rows = Array.from({ length: runs }, () => ({ frag: 0, C: 0, U: 0, R: 0, budget: 0, cap: 0, act1: 0, won: 0, n: 0, places: 0, spare: 0, decor: 0 }));
  const firsts = { Common: [], Uncommon: [], Rare: [] };
  for (let p = 0; p < players; p++) {
    let saved = {}; const seen = {};
    for (let r = 0; r < runs; r++) {
      const sd = seed0 + p * 7919 + r * 131 + style.length * 17, A = (bot === 'v3' ? runAdapter3 : runAdapter2)(sd, { content, store: saved }), W = A.W;
      buildDeck(W, style);
      const res = bot === 'v3' ? await playRun3(A, { deck: 'wk', route: 'careful', policy: POLICY3 }) : await playRun2(A, { deck: 'wk', route: 'careful' });
      if (!W.RUN.banked) W.runDefeat();
      const banked = W.RUN.frag || 0;
      // decor (U4): bought before the cards (first) or with what the cards leave (late)
      const buyDecor = () => { for (const id of Object.keys(content.COLLECTION ? content.COLLECTION.decor : {})) W.decorBuy(id); };
      if (decor === 'first') buyDecor();
      // unlock in wish order; stop at the first wished card that is for sale but too dear (save up for it)
      for (const w of WISH[style]) {
        const id = w.split(' ')[0]; if (W.META.owned[id]) continue;
        if (!W.canBuy(id)) continue;
        if (W.META.frag < W.priceOf(id)) break;
        W.buy(id); const rar = content.CARDS[id].rar; if (!seen[rar]) { seen[rar] = 1; firsts[rar].push(r + 1); }
      }
      if (decor === 'late') buyDecor();
      buildDeck(W, style);
      const o = rows[r]; o.n++; o.places += W.colCount(); o.spare += W.META.frag; o.decor += Object.keys(W.colState().decor).length; o.frag += banked; o.act1 += res.act1 ? 1 : 0; o.won += res.won ? 1 : 0;
      for (const id of Object.keys(W.META.owned)) o[content.CARDS[id].rar[0]]++;
      o.budget += W.wkBudget(); o.cap += W.metaBudget();
      saved = W.store.dump();
    }
    for (const k of Object.keys(firsts)) if (!seen[k]) firsts[k].push(Infinity);
  }
  return { rows, firsts };
}

// greedy: starters, then wished cards it owns in order while the budget allows
export function buildDeck(W, style) {
  W.META.deck = { ...(W.C.STARTER_MIX || { rebuttal: 4, shelter: 3, inquiry: 3 }) };
  for (const w of WISH[style]) {
    const [id, x] = w.split(' ');
    if (!W.META.owned[id]) continue;
    const want = x === 'x2' ? 2 : 1;
    while ((W.META.deck[id] || 0) < want && W.deckPut(id).ok);
  }
  W.saveMeta();
}

function applyArgs(content) {
  const f = opt('frag', ''), pr = opt('price', '');
  const out = { ...content };
  if (f) { const [a, b, c, d] = f.split(',').map(Number); out.FRAG_GAIN = { Regular: a, Elite: b, Guardian: c, won: d || 0 }; }
  if (pr) { const [a, b, c] = pr.split(',').map(Number); out.PRICE = { Common: a, Uncommon: b, Rare: c }; }
  const st = opt('start', ''); if (st !== '') out.START_FRAG = +st;
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const n = +opt('acts', 0), content = applyArgs(n ? { ...CONTENT, RUN_ACTS: n } : CONTENT);
  console.log(`bot ${opt('bot', 'v2')}, ${PLAYERS} players per style, ${RUNS} journeys each · decor ${DECOR} · Fragments ${JSON.stringify(content.FRAG_GAIN)} · prices ${JSON.stringify(content.PRICE)}`);
  const med = a => { const s = a.slice().sort((x, y) => x - y); const m = s[Math.floor(s.length / 2)]; return m === Infinity ? '-' : m; };
  for (const style of STYLES) {
    const { rows, firsts } = await simulate({ style, content });
    console.log(`\n${style}: journey  Fragments  owned C/U/R  budget  Act I won  run won  places  unspent  decor`);
    rows.forEach((o, i) => {
      if (!o.n) return; const f = x => (x / o.n).toFixed(1), pc = x => Math.round(100 * x / o.n) + '%';
      console.log(`${String(i + 1).padStart(14)} ${f(o.frag).padStart(10)} ${(f(o.C) + '/' + f(o.U) + '/' + f(o.R)).padStart(14)} ${(f(o.budget) + '/' + f(o.cap)).padStart(9)} ${pc(o.act1).padStart(10)} ${pc(o.won).padStart(8)} ${f(o.places).padStart(7)} ${f(o.spare).padStart(8)} ${pc(o.decor).padStart(6)}`);
    });
    console.log(`  first unlock (median journey): common ${med(firsts.Common)}, uncommon ${med(firsts.Uncommon)}, rare ${med(firsts.Rare)}`);
  }
}
