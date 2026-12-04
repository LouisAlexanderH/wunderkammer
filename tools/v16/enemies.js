// FROZEN copy of v1.6 content for the parity check. Do not edit.
// Enemies and encounters (Phase 1 test bench: Cave and Egypt, plus parked Mesopotamia and Flood).
export const ACTS={cave:{s:'Origins · I',b:'The Cave'},egypt:{s:'Origins · II',b:'Egypt'},meso:{s:'Origins · III',b:'Mesopotamia'},flood:{s:'Origins · Boss',b:'The Flood'}};
export const FOES={
 bear:{name:'Cave Bear',art:'bear',vit:38,mys:25,pattern:[{k:'atk',n:9,l:'Maul'},{k:'atk',n:9,l:'Maul'},{k:'roar',n:5,l:'Roar',d:'next attack +5'}],trait:'Falls quickly to force, hard to read.'},
 bearS:{name:'Cave Bear',art:'bear',vit:24,mys:16,pattern:[{k:'atk',n:7,l:'Maul'},{k:'atk',n:7,l:'Maul'},{k:'roar',n:4,l:'Roar',d:'next attack +4'}],trait:'Falls quickly to force, hard to read.'},
 ice:{name:'Ice Age',art:'ice',vit:36,mys:12,half:1,pattern:[{k:'atk',n:7,l:'Frost',numb:1,d:'and Numb: your next card costs 1 more'},{k:'atk',n:12,l:'Blizzard'},{k:'esc',n:3,l:'Advance',d:'its attacks deal 3 more for the rest of the fight'}],trait:'Takes half damage. Each Advance makes it hit harder for good.'},
 robber:{name:'Tomb Robber',art:'robber',vit:42,mys:21,pattern:[{k:'atk',n:8,l:'Stab'},{k:'pilfer',l:'Pilfer',d:'returns your most recently inked card to your discard pile'},{k:'atk',n:8,l:'Stab'}],trait:'Pilfer steals your most recently inked card.'},
 robberS:{name:'Tomb Robber',art:'robber',vit:26,mys:14,pattern:[{k:'atk',n:5,l:'Stab'},{k:'pilfer',l:'Pilfer',d:'returns your most recently inked card to your discard pile'},{k:'atk',n:5,l:'Stab'}],trait:'Pilfer steals your most recently inked card.'},
 mummy:{name:'The Mummy',art:'mummy',vit:70,mys:35,rise:32,pattern:[{k:'atk',n:14,l:'Grasp'},{k:'curse',l:'Curse of the Tomb',d:'adds Decay to your discard pile'},{k:'atk',n:14,l:'Grasp'}],trait:'Defeated by force, it rises once with 32 Vitality. Understanding keeps it down.'},
 law:{name:'Law of Hammurabi',art:'law',vit:48,mys:21,reflect:.25,pattern:[{k:'atk',n:11,l:'Judgement'},{k:'guard',n:10,l:'Decree'}],trait:'Eye for an eye: you take 25% of the damage you deal to it. Insight is never punished.'},
 lawS:{name:'Law of Hammurabi',art:'law',vit:32,mys:14,reflect:.25,pattern:[{k:'atk',n:8,l:'Judgement'},{k:'guard',n:8,l:'Decree'}],trait:'Eye for an eye: you take 25% of the damage you deal to it.'},
 guardianS:{name:'Winged Guardian',art:'guardian',vit:48,mys:23,startGuard:14,pattern:[{k:'guard',n:9,l:'Ward'},{k:'atk',n:9,l:'Gore'},{k:'guard',n:9,l:'Ward'}],trait:'Starts with Guard. Guard never blocks Insight.'},
 aurochs:{name:'Great Aurochs',art:'aurochs',vit:90,mys:42,pattern:[{k:'atk',n:12,l:'Charge'},{k:'obscure',n:11,l:'Dust',d:'removes 11 Insight from its Mystery'},{k:'esc',n:4,l:'Bellow',d:'its attacks deal 4 more for the rest of the fight'}],trait:'Each Bellow makes its Charge stronger for good. Dust wipes 11 Insight from its Mystery.'},
 flood:{name:'The Flood',art:'flood',vit:110,mys:45,flood:1,pattern:[{k:'wave',l:'Wave'}],trait:'The water rises every turn, faster below half Vitality. At half Mystery you receive the Warning and the water stops rising.'}
};
export const ENC={
 bear:{name:'Cave Bear',act:'cave',tier:'Regular',foes:['bear']},
 ice:{name:'Ice Age',act:'cave',tier:'Regular',foes:['ice']},
 bears:{name:'Two Cave Bears',act:'cave',tier:'Regular',foes:['bearS','bearS']},
 aurochs:{name:'Great Aurochs',act:'cave',tier:'Guardian',foes:['aurochs']},
 robber:{name:'Tomb Robber',act:'egypt',tier:'Regular',foes:['robber']},
 robbers:{name:'Two Tomb Robbers',act:'egypt',tier:'Regular',foes:['robberS','robberS']},
 mummy:{name:'The Mummy',act:'egypt',tier:'Elite',foes:['mummy']},
 law:{name:'Law of Hammurabi',act:'meso',tier:'Regular',foes:['law']},
 lawrob:{name:'Law and Robber',act:'meso',tier:'Regular',foes:['lawS','robberS']},
 gate:{name:'Gate Guardians',act:'meso',tier:'Elite',foes:['guardianS','guardianS']},
 flood:{name:'The Flood',act:'flood',tier:'Boss',foes:['flood']}
};
Object.assign(FOES,{
 jackal:{name:'Young Jackal',art:'jackal',vit:13,mys:8,pack:1,pattern:[{k:'atk',n:3,l:'Bite'},{k:'atk',n:3,l:'Bite'},{k:'atk',n:4,l:'Bite'}],trait:'Young and reckless. Bites harder when the pack leader howls.'},
 jackalL:{name:'Pack Leader',art:'jackalL',vit:22,mys:13,pack:1,pattern:[{k:'atk',n:4,l:'Bite'},{k:'howl',n:2,l:'Howl',d:'every jackal: next attack +2'},{k:'atk',n:5,l:'Bite'}],trait:'Leads the pack. Its Howl makes every jackal bite harder.'},
 sandstorm:{name:'Sandstorm',art:'sandstorm',vit:44,mys:16,pattern:[{k:'atk',n:8,l:'Gust'},{k:'bury',n:2,l:'Bury',d:'adds 2 Sand to your draw pile'},{k:'atk',n:8,l:'Gust'}],trait:'Buries your draws in Sand. Ink the Sand to clear it.'},
 croc:{name:'Nile Crocodile',art:'croc',vit:46,mys:22,pattern:[{k:'lurk',n:10,b:6,l:'Lurk',d:'gains 10 Guard, next attack +6'},{k:'atk',n:12,l:'Death Roll'},{k:'atk',n:7,l:'Snap'}],trait:'While it lurks, Insight gets past its Guard.'},
 colossus:{name:'The Colossus',art:'colossus',vit:84,mys:34,stone:4,pattern:[{k:'atk',n:14,l:'Stone Fist'},{k:'atk',n:14,l:'Stone Fist'},{k:'dawn',n:2,l:'Dawn Song',d:'Numb 2: your next 2 cards cost 1 more'}],trait:'Stone: ignores hits of 4 damage or less.'},
 serpent:{name:'Serpent of the Night',art:'serpent',vit:100,mys:44,clock:12,pattern:[{k:'guard',n:10,l:'Coil'},{k:'atk',n:17,l:'Venom',curse:1,d:'and Decay into your discard pile'},{k:'atk',n:10,l:'Fang'},{k:'obscure',n:10,l:'Eclipse',d:'removes 10 Insight'}],trait:'Each of its turns is one hour of the night. In hour 12 it swallows the sun.'}});
FOES.mummy.pattern=[{k:'atk',n:12,l:'Grasp'},{k:'curse',l:'Curse of the Tomb',d:'adds Decay to your discard pile'},{k:'atk',n:12,l:'Grasp'}];FOES.mummy.rise=28;FOES.mummy.trait='Defeated by force, it rises once with 28 Vitality. Understanding keeps it down.';
Object.assign(ENC,{
 jackals:{name:'Desert Jackals',act:'egypt',tier:'Regular',foes:['jackal','jackalL','jackal']},
 sandstorm:{name:'Sandstorm',act:'egypt',tier:'Regular',foes:['sandstorm']},
 croc:{name:'Nile Crocodile',act:'egypt',tier:'Regular',foes:['croc']},
 robjack:{name:'Robber and Jackals',act:'egypt',tier:'Regular',foes:['robberS','jackal','jackal']},
 colossus:{name:'The Colossus',act:'egypt',tier:'Elite',foes:['colossus']},
 serpent:{name:'Serpent of the Night',act:'egypt',tier:'Guardian',foes:['serpent']}});
