// Core rule numbers. Tools may override them per game (createGame({ rules })), e.g. to compare with and without a rule.
// tools/v16rules.js lists the values that restore prototype v1.6 for the parity check.
export const RULES = {
  /* Revealed (concept, Two victory paths): from half Mystery an enemy takes double damage, so insight and force work together.
     It ends again if Obscure-type intents push Mystery back below the mark. revealMult 1 switches the rule off (v1.6). */
  revealAt: 0.5,
  revealMult: 2,

  /* Ink economy (backlog 1.2, v1.9): inking a weak card should be a choice, not a free deck clean-up.
     Starter cards give half ink (two make 1 ink per turn), Curses cannot be inked, and base ink rises to 3 to keep the early tempo. */
  baseInk: 3,          // ink per turn before any card is inked (v1.6: 2)
  starterInk: 0.5,     // ink per inked Starter card; fractions add up; null: Starters cannot be inked (v1.6: 1)
  curseInk: false,     // whether Curses can be inked (v1.6: true); Sand (card flag clear) always can, that is its counterplay
  doubtCut: 0.2,      // an enemy with Doubt deals this much less damage (v5.11: 0.25 before; the Philosophers' edge was mostly Doubt)
  inkwellMax: 99,      // cards the inkwell can hold in one fight (tested, not used)
  goodCostPlus: 0,     // extra cost for Uncommon and Rare cards (tested, not used)
};
