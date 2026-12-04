// Collection pace (v5.14): logs which Wunderkammer triggers fire on each journey of bot v3 players who unlock cards between
// journeys like tools/meta.mjs, then measures a place spec against the log (places filled after journey n).
//   node tools/colfreq.mjs [--players=3] [--runs=50] [--styles=phil,art,mix] [--log=/tmp/colfreq.json]   play and write the log
//   node tools/colfreq.mjs --read=/tmp/colfreq.json                                                       measure the content's spec on a saved log
import { CONTENT } from '../content/index.js';
import fs from 'fs';
const args = process.argv.slice(2);
const opt = (k, d) => (args.find(a => a.startsWith('--' + k + '=')) || `--${k}=${d}`).split('=').slice(1).join('=');
const content = { ...CONTENT, RUN_ACTS: 3 };

async function play() {
  const { runAdapter3, playRun3 } = await import('./bot3.js'), { POLICY3 } = await import('./policy3.js'), { WISH, buildDeck } = await import('./meta.mjs');
  const PLAYERS = +opt('players', 3), RUNS = +opt('runs', 50), STYLES = opt('styles', 'phil,art,mix').split(',');
  const log = [];   // one list of players; each player a list of journeys; each journey the triggers it fired (repeats kept)
  for (const style of STYLES) for (let p = 0; p < PLAYERS; p++) {
    let saved = {}; const pl = [];
    for (let r = 0; r < RUNS; r++) {
      const A = runAdapter3(52000 + p * 7919 + r * 131 + style.length * 17, { content, store: saved }), W = A.W, fired = [];
      const earn = W.colEarn; W.colEarn = (...t) => { if (W.store.set.length) fired.push(...new Set(t)); return earn(...t); };
      buildDeck(W, style);
      await playRun3(A, { deck: 'wk', route: 'careful', policy: POLICY3 });
      if (!W.RUN.banked) W.runDefeat();
      for (const w of WISH[style]) { const id = w.split(' ')[0]; if (W.META.owned[id] || !W.canBuy(id)) continue; if (W.META.frag < W.priceOf(id)) break; W.buy(id); }
      buildDeck(W, style); saved = W.store.dump(); pl.push(fired);
    }
    log.push({ style, journeys: pl }); process.stderr.write(`${style} ${p + 1}\n`);
  }
  return log;
}
// replay a log against the spec in content/collection.js (n wins, every answer, once)
export function measure(log, COL) {
  const A = COL.areas, out = [];
  for (const { style, journeys } of log) {
    const cnt = {}, got = {}, row = [];
    for (const fired of journeys) {
      for (const t of fired) cnt[t] = (cnt[t] || 0) + 1;
      for (const [k, a] of Object.entries(A)) if (!got[k]) {
        const ok = a.ans ? a.ans.every(x => cnt[a.trig + ':' + x]) : (cnt[a.trig] || 0) >= (a.n || 1);
        if (ok) got[k] = row.length + 1;
      }
      row.push(Object.keys(got).length);
    }
    out.push({ style, row, got });
  }
  return out;
}
const read = opt('read', '');
const log = read ? JSON.parse(fs.readFileSync(read, 'utf8')) : await play();
if (!read) fs.writeFileSync(opt('log', '/tmp/colfreq.json'), JSON.stringify(log));
const res = measure(log, content.COLLECTION), N = Object.keys(content.COLLECTION.areas).length, R = res[0].row.length;
console.log(`places filled (of ${N}) after journey n, bot v3, three acts, ${res.length} players`);
for (const n of [1, 2, 3, 5, 8, 10, 15, 20, 30, 40, 50].filter(n => n <= R)) {
  const by = s => { const r = res.filter(x => !s || x.style === s).map(x => x.row[n - 1]); return (r.reduce((a, b) => a + b, 0) / r.length).toFixed(1); };
  console.log(`  ${String(n).padStart(3)}: all ${by().padStart(5)}  phil ${by('phil').padStart(5)}  art ${by('art').padStart(5)}  mix ${by('mix').padStart(5)}`);
}
const med = k => { const v = res.map(x => x.got[k] || Infinity).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
console.log('median journey each place is filled:');
console.log(Object.keys(content.COLLECTION.areas).map(k => [k, med(k)]).sort((a, b) => a[1] - b[1]).map(([k, m]) => `${k} ${m === Infinity ? '-' : m}`).join(', '));
