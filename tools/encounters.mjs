// Per-encounter numbers with bot v2: each encounter played at full Vitality by every start deck.
//   node tools/encounters.mjs [--acts=margins,cave] [--n=12] [--hp=60] [--scale=...as report.mjs]
// Shows win rate, turns, HP lost and the share of enemies ended by understanding, per encounter and deck group.
// Use it to compare a new act's enemies with an act that already passed its bot round (the Cave for Act I).
import { adapter2, playFight2 } from './bot2.js';
import { CONTENT } from '../content/index.js';
import { scaled, parseScale } from './report.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => (args.find(a => a.startsWith('--' + k + '=')) || `--${k}=${d}`).split('=').slice(1).join('=');
const ACTS = opt('acts', 'margins,cave').split(','), N = +opt('n', 12), HP = +opt('hp', 60);
const content = scaled(CONTENT, parseScale(opt('scale', '')));
const DECKS = Object.keys(content.PRESETS).filter(k => k !== 'custom');
const GROUPS = { starter: ['starter'], b6: DECKS.filter(d => /6$/.test(d)), b12: DECKS.filter(d => /12$/.test(d)) };

const pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '-', f1 = (a, b) => b ? (a / b).toFixed(1) : '-';
console.log(`bot v2, ${N} fights per deck and encounter, start at ${HP} Vitality`);
console.log('encounter          tier      | starter: won turns lost | budget 6: won turns lost | budget 12: won turns lost | understood');
for (const [key, enc] of Object.entries(content.ENC)) {
  if (!ACTS.includes(enc.act)) continue;
  const row = {}; let und = 0, foes = 0;
  for (const [g, decks] of Object.entries(GROUPS)) {
    const o = row[g] = { n: 0, w: 0, t: 0, lost: 0 };
    for (const deck of decks) for (let i = 0; i < N; i++) {
      const A = adapter2(7000 + i * 131 + DECKS.indexOf(deck) * 17, { content });
      await A.newFight({ setup: { deck, enc: key }, fight: { enc: key, hp: HP, max: 60 } });
      const r = await playFight2(A);
      o.n++; if (r.won) o.w++; o.t += r.turns; o.lost += r.hpLost;
      foes += r.paths.length; und += r.paths.filter(p => p === 'understanding').length;
    }
  }
  const cell = o => `${pc(o.w, o.n).padStart(4)} ${f1(o.t, o.n).padStart(5)} ${f1(o.lost, o.n).padStart(4)}`;
  console.log(`${key.padEnd(18)} ${enc.tier.padEnd(9)} | ${cell(row.starter).padStart(22)} | ${cell(row.b6).padStart(23)} | ${cell(row.b12).padStart(24)} | ${pc(und, foes).padStart(10)}`);
}
