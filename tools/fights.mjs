// Seeded fight regression.
//   node tools/fights.mjs --reference   plays every case in the v1.6 oracle (needs: npm i jsdom) and writes tools/reference/fights-v1.6.json
//   node tools/fights.mjs               plays the same cases in the modular engine (rules added since v1.6 switched off) and compares fight by fight
import { createRequire } from 'module';
import fs from 'fs';
import crypto from 'crypto';
import { playFight, choosePick } from './bot.js';
import { engineAdapter } from './adapter.js';
import { CONTENT } from '../content/index.js';
import { V16_RULES } from './v16rules.js';
import { CONTENT16 } from './v16/index.js';

const require = createRequire(import.meta.url);
const REF = new URL('./reference/fights-v1.6.json', import.meta.url);
const args = process.argv.slice(2);
const seedsPer = +(args.find(a => a.startsWith('--seeds=')) || '--seeds=3').split('=')[1];
const DECKS = Object.keys(CONTENT16.PRESETS).filter(k => k !== 'custom');
const ENCS = Object.keys(CONTENT16.ENC);
const cases = [];
for (const deck of DECKS) for (const enc of ENCS) for (let s = 1; s <= seedsPer; s++) cases.push({ deck, enc, seed: s * 1000 + cases.length });

const h = t => crypto.createHash('md5').update(t.join('\n')).digest('hex').slice(0, 12);
const record = (c, r, S) => ({ key: c.deck + '/' + c.enc + '/' + c.seed, won: r.won, turns: r.turns, hp: r.hp, paths: r.paths, offer: (S.reward && S.reward.offer || []).join(','), hash: h(r.trace), trace: r.trace });

async function reference() {
  const { createOracle, fightAdapter } = require('./oracle.cjs');
  const { mulberry32 } = require('./rng.cjs');
  const o = await createOracle(1);
  const A = fightAdapter(o, l => choosePick(A, l));
  const out = [];
  for (const c of cases) {
    o.w.__RNG = mulberry32(c.seed);
    await A.newFight({ setup: { deck: c.deck, enc: c.enc } });
    const r = await playFight(A);
    for (let i = 0; i < 30; i++) await new Promise(res => setImmediate(res));
    out.push(record(c, r, A.S));
    if (out.length % 25 === 0) process.stderr.write(out.length + '/' + cases.length + '\n');
  }
  fs.writeFileSync(REF, JSON.stringify(out));
  console.log('reference written:', out.length, 'fights');
}

async function check() {
  const ref = Object.fromEntries(JSON.parse(fs.readFileSync(REF, 'utf8')).map(r => [r.key, r]));
  let ok = 0, bad = 0; const fails = [];
  for (const c of cases) {
    const key = c.deck + '/' + c.enc + '/' + c.seed, want = ref[key];
    if (!want) continue;
    const A = engineAdapter(c.seed, { rules: V16_RULES, content: CONTENT16 });
    await A.newFight({ setup: { deck: c.deck, enc: c.enc } });
    const r = await playFight(A);
    const got = record(c, r, A.S);
    if (got.hash === want.hash && got.offer === want.offer) ok++;
    else { bad++; if (fails.length < 5) { let i = 0; while (i < got.trace.length && got.trace[i] === want.trace[i]) i++; fails.push({ key, at: i, want: want.trace.slice(Math.max(0, i - 2), i + 3), got: got.trace.slice(Math.max(0, i - 2), i + 3), offer: [want.offer, got.offer] }); } }
  }
  console.log(`fights identical: ${ok}/${ok + bad}`);
  for (const f of fails) console.log(JSON.stringify(f, null, 1));
  if (bad) process.exitCode = 1;
}

if (args.includes('--reference')) await reference(); else await check();
