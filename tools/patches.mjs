// Card and rule variants for balance experiments (v5.10): report3.mjs --patch=a,b applies them to a copy of the content.
export const PATCHES = {
  // Artist commons that pull their weight in a small deck
  charcoal3: C => ({ ...C, CARDS: { ...C.CARDS, charcoal: { ...C.CARDS.charcoal, text: 'Deal [D:3]. If you have a Work in play, deal 3 more.', play: g => g.strike(3 + (g.P.works.length ? 3 : 0)) } } }),
  under4: C => ({ ...C, CARDS: { ...C.CARDS, underdrawing: { ...C.CARDS.underdrawing, text: 'Your next Work costs 1 less. At the start of your turn, gain [g:4].', tick: g => g.guard(4) } } }),
  cave5: C => ({ ...C, CARDS: { ...C.CARDS, cavepainting: { ...C.CARDS.cavepainting, text: 'At the start of your turn, deal [d:5] to a random enemy.', tick: g => g.dmgRandom(5) } } }),
  scaffold5: C => ({ ...C, CARDS: { ...C.CARDS, scaffold: { ...C.CARDS.scaffold, text: 'Gain [G:5], plus 1 for each Work in play.', play: g => g.guardC(5 + g.P.works.length) } } }),
  // Doubt a little weaker: the Philosophers' edge is mostly Doubt
  doubt20: C => ({ ...C, RULES: { ...C.RULES, doubtCut: 0.2 } }),
  // the Night Watch was the deadliest elite by far (13 to 16 of 100 runs): Command +2 instead of +3, Halberd back to 7
  nw: C => { const F = { ...C.FOES }; F.captain = { ...F.captain, pattern: F.captain.pattern.map(it => it.k === 'command' ? { ...it, n: 2, d: 'every enemy: next attack +2' } : it) };
    for (const k of ['guardsman', 'guardsman2']) F[k] = { ...F[k], pattern: F[k].pattern.map(it => it.k === 'atk' ? { ...it, n: 7 } : it) }; return { ...C, FOES: F }; },
};
export const applyPatches = (C, names) => (names || []).filter(Boolean).reduce((c, n) => { if (!PATCHES[n]) throw new Error('no patch ' + n); return PATCHES[n](c); }, C);
