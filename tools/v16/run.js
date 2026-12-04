// FROZEN copy of v1.6 content for the parity check. Do not edit.
// Run content: node types, reward odds, prices, curiosities and map templates (Phase 1 test bench: Cave and Egypt).
export const NODE={
 easy:{name:'Easy fight',seals:1,rew:'card',n:2,txt:'Pick 1 of 2 common cards, small chance of a rare'},
 std:{name:'Standard fight',seals:2,rew:'card',n:3,txt:'Pick 1 of 3 cards'},
 event:{name:'Unknown',seals:null,rew:'?',txt:'Hidden until you arrive'},
 refuge:{name:'Refuge',seals:0,rew:'heal',txt:'Rest (heal 25% of your Vitality) or improve a card'},
 pal:{name:'Palimpsest',seals:0,rew:'remove',txt:'Scrape one card from your deck'},
 find:{name:'Find',seals:0,rew:'find',txt:'One specific card: take it or leave it'},
 guard:{name:'Act Guardian',seals:3,rew:'card',n:3,txt:'Pick 1 of 3 cards with at least one uncommon'},
 elite:{name:'Elite',seals:3,rew:'cardc',n:3,txt:'Pick 1 of 3 cards with at least one uncommon, plus a curiosity'},
 shop:{name:'Market',seals:0,rew:'shop',txt:'Buy cards, a curiosity or a card removal with the Fragments you carry'},
 resto:{name:'Restoration',seals:0,rew:'up',txt:'Upgrade one card'}};
export const REFUGE_HEAL=.25;
/* offer odds (concept doc, Itinerarium); uncommon chance and understanding bonus are prototype values to tune */
export const REWARD={rare:.15,rareEasy:.10,understandBonus:.10,uncommon:.30};
/* Wunderkammer prices in Fragments (concept doc) */
export const PRICE={Common:40,Uncommon:80,Rare:150};
export const STARTERS=["rebuttal","shelter","inquiry"];
/* Market prices in Fragments (D5 will move these to Ducats, backlog 1.3) */
export const SHOP_PRICE={Common:35,Uncommon:60,Rare:100,curio:90,remove:75};
export const CURIO={
 redochre:{name:'Red Ochre',act:'cave',rar:'Common',text:'The first time you ink a card each fight, gain 4 Guard.',ref:'The first pigment of art, used in cave paintings.'},
 claylamp:{name:'Clay Lamp',act:'cave',rar:'Common',text:'Your first Study card each fight costs 0.',ref:'Stone and clay lamps lit the cave painters.'},
 boneflute:{name:'Bone Flute',act:'cave',rar:'Uncommon',text:'The third card you play each turn draws a card.',ref:'The oldest known instruments are bone flutes from the Swabian Jura.'},
 heartscarab:{name:'Heart Scarab',act:'egypt',rar:'Uncommon',text:'Once per run, when you would die, return to 30% Vitality instead.',ref:'Heart scarabs were laid on the mummy to keep the heart silent at the weighing.'},
 canopic:{name:'Canopic Jar',act:'egypt',rar:'Uncommon',text:'At the start of each fight, ink the top card of your draw pile.',ref:'Canopic jars held the organs of the dead for the afterlife.'},
 shabti:{name:'Shabti Figure',act:'egypt',rar:'Common',text:'Once per fight, the first time you would lose HP, prevent up to 6 of it.',ref:'Shabtis were buried with the dead to do their work in the afterlife.'},
 wedjat:{name:'Wedjat Eye',act:'egypt',rar:'Common',text:'You see each enemy’s intent for the next two turns.',ref:'The wedjat, the eye of Horus, was a protective amulet.'}};
/* map templates. A string enc is fixed; an array enc is picked with the map seed each time the template is read, as in v1.6 */
export const MAP_ROWS={
 1:[
  [{type:"easy",enc:"bear"},{type:"easy",enc:"bear"},{type:"easy",enc:"bear"}],
  [{type:"std",enc:["ice","bears"]},{type:"easy",enc:"bear"},{type:"find"}],
  [{type:"event",ev:"plato"},{type:"std",enc:["ice","bears"]},{type:"pal"}],
  [{type:"std",enc:["ice","bears"]},{type:"refuge"},{type:"easy",enc:"bear"}],
  [{type:"std",enc:["ice","bears"]},{type:"std",enc:["ice","bears"]},{type:"find"}],
  [{type:"refuge"}],[{type:"guard",enc:"aurochs"}]],
 2:(()=>{const easy={type:"easy",enc:["robber","jackals"]},std={type:"std",enc:["robbers","sandstorm","croc","robjack"]};
  return [[easy,easy,std],[std,easy,{type:"find"}],[{type:"event",evi:0},std,{type:"shop"}],[{type:"elite",enc:"mummy"},std,{type:"refuge"}],
   [std,{type:"event",evi:1},{type:"pal"}],[std,std,{type:"resto"}],[{type:"elite",enc:"colossus"},{type:"event",evi:2},std],
   [{type:"shop"},std,{type:"find"}],[{type:"refuge"}],[{type:"guard",enc:"serpent"}]]})()};
/* rows that must keep a node type: Plato's Cave in Act I; the three events and the safe Refuge in Act II */
export const MAP_MUST={1:{2:"event"},2:{2:"event",3:"refuge",4:"event",6:"event"}};
export const ACT_EVENTS=["weighing","scribe","reeds"];
