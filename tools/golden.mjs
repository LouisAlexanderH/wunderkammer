// Golden regression for the current rules (v1.8 onwards): the same fight cases and runs as the v1.6 parity check,
// played with today's rules. Any rule or content change shows up here; rewrite the golden file only on purpose.
//   node tools/golden.mjs           compares with tools/reference/golden.json
//   node tools/golden.mjs --write   plays everything and rewrites tools/reference/golden.json
import fs from 'fs';
import crypto from 'crypto';
import { playFight, playRun } from './bot.js';
import { engineAdapter, engineRunAdapter } from './adapter.js';
import { CONTENT } from '../content/index.js';

const REF = new URL('./reference/golden.json', import.meta.url);
const args = process.argv.slice(2);
const DECKS = Object.keys(CONTENT.PRESETS).filter(k => k !== 'custom');
const ENCS = Object.keys(CONTENT.ENC);
const fightCases = [];
for (const deck of DECKS) for (const enc of ENCS) for (let s = 1; s <= 3; s++) fightCases.push({ deck, enc, seed: s * 1000 + fightCases.length });
const RUN_DECKS = ['phil6', 'art6', 'mix6', 'phil12', 'art12', 'mix12', 'starter'];
const runCases = Array.from({ length: 14 }, (_, i) => ({ deck: RUN_DECKS[i % RUN_DECKS.length], seed: 500 + i * 37 }));
const h = t => crypto.createHash('md5').update(t.join('\n')).digest('hex').slice(0, 12);

async function play() {
  const fights = {}, runs = {};
  for (const c of fightCases) {
    const A = engineAdapter(c.seed);
    await A.newFight({ setup: { deck: c.deck, enc: c.enc } });
    const r = await playFight(A);
    fights[c.deck + '/' + c.enc + '/' + c.seed] = { won: r.won, turns: r.turns, hp: r.hp, paths: r.paths, hash: h(r.trace), trace: r.trace };
  }
  for (const c of runCases) {
    const A = engineRunAdapter(c.seed);
    const r = await playRun(A, { deck: c.deck });
    runs[c.deck + '/' + c.seed] = { summary: `${r.won ? 'won' : 'lost'} act${r.act} hp${r.hp} frag${r.frag} deck${r.deck}`, hash: h(r.log), log: r.log };
  }
  return { rules: CONTENT.RULES, fights, runs };
}

const got = await play();
if (args.includes('--write')) {
  fs.writeFileSync(REF, JSON.stringify(got));
  console.log(`golden written: ${Object.keys(got.fights).length} fights, ${Object.keys(got.runs).length} runs`);
} else {
  const want = JSON.parse(fs.readFileSync(REF, 'utf8'));
  let fOk = 0, rOk = 0; const diffs = [];
  for (const [k, w] of Object.entries(want.fights)) {
    const g = got.fights[k];
    if (g && g.hash === w.hash) fOk++;
    else if (diffs.length < 5) { let i = 0; while (g && i < g.trace.length && g.trace[i] === w.trace[i]) i++; diffs.push(`fight ${k} differs at step ${i}: want ${w.trace[i]} | got ${g && g.trace[i]}`); }
  }
  for (const [k, w] of Object.entries(want.runs)) {
    const g = got.runs[k];
    if (g && g.hash === w.hash) rOk++;
    else if (diffs.length < 8) { let i = 0; while (g && i < g.log.length && g.log[i] === w.log[i]) i++; diffs.push(`run ${k} differs at line ${i}: want ${w.log[i]} | got ${g && g.log[i]}`); }
  }
  console.log(`golden fights identical: ${fOk}/${Object.keys(want.fights).length}`);
  console.log(`golden runs identical: ${rOk}/${Object.keys(want.runs).length}`);
  diffs.forEach(d => console.log('  ' + d));
  if (fOk !== Object.keys(want.fights).length || rOk !== Object.keys(want.runs).length) process.exitCode = 1;
}
