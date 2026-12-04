// Run content: node types, reward odds, prices, curiosities and map templates. Act I: The Margins (v3.0); Act II: Egypt.
export const NODE={
 easy:{name:'Easy fight',seals:1,rew:'card',n:2,txt:'Pick 1 of 2 common cards, small chance of a rare'},
 std:{name:'Standard fight',seals:2,rew:'card',n:3,txt:'Pick 1 of 3 cards'},
 event:{name:'Unknown',seals:null,rew:'?',txt:'Hidden until you arrive'},
 refuge:{name:'Refuge',seals:0,rew:'heal',txt:'Rest (heal 25% of your Vitality) or improve a card'},
 pal:{name:'Palimpsest',seals:0,rew:'remove',txt:'Scrape one card from your deck'},
 find:{name:'Find',seals:0,rew:'find',txt:'One specific card: take it or leave it'},
 guard:{name:'Act Guardian',seals:3,rew:'card',n:3,txt:'Pick 1 of 3 cards with at least one uncommon'},
 elite:{name:'Elite',seals:3,rew:'cardc',n:3,txt:'Pick 1 of 3 cards with at least one uncommon, plus a curiosity'},
 shop:{name:'Market',seals:0,rew:'shop',txt:'Buy cards, a curiosity or a card removal with the Ducats you carry'},
 resto:{name:'Restoration',seals:0,rew:'up',txt:'Upgrade one card'}};
export const REFUGE_HEAL=.25;
/* offer odds (concept doc, Itinerarium); uncommon chance and understanding bonus are prototype values to tune */
export const REWARD={rare:.15,rareEasy:.10,understandBonus:.10,uncommon:.30};
/* Two currencies (v4.0, decisions D5 and M1; tools/meta.mjs for the pace):
   Ducats are the run purse: a won fight pays its tier's Ducats, doubled unless every enemy fell to understanding (the reward for force);
   they buy at the Market and pay in events, and whatever is left is lost when the run ends.
   Fragments are the Wunderkammer currency: by progress alone (per won fight by tier, plus a won run), banked when the run ends, also after a defeat. */
export const DUCATS={Regular:10,Elite:25,Guardian:40};
export const FRAG_GAIN={Regular:10,Elite:25,Guardian:40,won:40};
/* a new save starts with 40 Fragments: half a common since v5.14, so the first card comes after the first journey */
export const START_FRAG=40;
/* Wunderkammer prices in Fragments. Bot v2 over 20 one-act journeys (v4.2, won run +40), and again over 20 two-act journeys (v5.0): two or three commons after the first journey,
   the first uncommon on journey 3 to 5, the first rare on journey 9 to 11 (a careful player; a new human is slower).
   Uncommons and rares must be found on a journey first.
   v5.14 (Louis, 4 Dec: "der Grind sollte stärker sein"): 80 / 250 / 600 (was 40 / 150 / 400). Bot v3 over three-act journeys: first common on journey 1,
   first uncommon on journey 5, first rare on journey 12 (was 3 and 7). */
export const PRICE={Common:80,Uncommon:250,Rare:600};
/* acts in one run (v4.2, Louis): Chapter II has only Act I, The Margins, so far, and Egypt belongs before the Middle Ages (Chapter I),
   so a run ends after the Plague. Egypt stays in the code like the Cave. Content without RUN_ACTS plays two acts (the v1.6 reference). */
/* v5.0 (Louis, 1 Dec: "Mach gerne weiter mit dem Balancing"): The Workshop is painted, so a run plays both acts of Chapter II again. */
/* v5.12 (Louis, 3 Dec: balance as in v5.11, "Erstmal weiter"; decision D11): The Cabinet is painted, scored and balanced, so a journey plays all three acts of Chapter II.
   The Testing sheet can end journeys after Act II again (store wk-runacts 2). */
export const RUN_ACTS=3;
/* the act each run act plays (v4.3): Act II is The Workshop; its map comes from MAP_RULES[2] */
export const RUN_ACT_KEYS={1:'margins',2:'workshop',3:'cabinet'};
/* the Spotlight (Act III, v5.4): in these acts one enemy stands in the beam each turn and takes and deals mult times as much */
export const SPOT={acts:['cabinet'],mult:1.5};
/* a fulfilled contract (Act II) pays this many Ducats, or upgrades a card */
export const CONTRACT_PAY=40;
export const STARTERS=["rebuttal","shelter","inquiry"];
/* the default starter mix; the deck builder keeps it when it swaps starter cards in and out */
export const STARTER_MIX={rebuttal:4,shelter:3,inquiry:3};
/* Market prices in Ducats */
export const SHOP_PRICE={Common:35,Uncommon:60,Rare:100,curio:90,remove:75};
export const CURIO={
 redochre:{name:'Red Ochre',act:'cave',rar:'Common',text:'The first time you ink a card each fight, gain 4 Guard.',ref:'The first pigment of art, used in cave paintings.'},
 claylamp:{name:'Clay Lamp',act:'cave',rar:'Common',text:'Your first Study card each fight costs 0.',ref:'Stone and clay lamps lit the cave painters.'},
 boneflute:{name:'Bone Flute',act:'cave',rar:'Uncommon',text:'The third card you play each turn draws a card.',ref:'The oldest known instruments are bone flutes from the Swabian Jura.'},
 heartscarab:{name:'Heart Scarab',act:'egypt',rar:'Uncommon',text:'Once per run, when you would die, return to 30% Vitality instead.',ref:'Heart scarabs were laid on the mummy to keep the heart silent at the weighing.'},
 canopic:{name:'Canopic Jar',act:'egypt',rar:'Uncommon',text:'At the start of each fight, ink the top card of your draw pile.',ref:'Canopic jars held the organs of the dead for the afterlife.'},
 shabti:{name:'Shabti Figure',act:'egypt',rar:'Common',text:'Once per fight, the first time you would lose HP, prevent up to 6 of it.',ref:'Shabtis were buried with the dead to do their work in the afterlife.'},
 wedjat:{name:'Wedjat Eye',act:'egypt',rar:'Common',text:'You see each enemy’s intent for the next two turns.',ref:'The wedjat, the eye of Horus, was a protective amulet.'},
 /* Act I, The Margins (v3.8, designs from the Chapter II tab). The Golden Bull is the Plague's: offered at the act transition, never dropped */
 ultramarine:{name:'Ultramarine',act:'margins',rar:'Common',text:'The first Study card you play each fight costs 0.',ref:'Pigment ground from lapis lazuli, as precious as gold.'},
 hourglass:{name:'Hourglass',act:'margins',rar:'Common',text:'On your first turn of each fight, draw 2 more cards.',ref:'Sand glasses appear in painting from the 14th century.'},
 pilgrim:{name:'Pilgrim Badge',act:'margins',rar:'Common',text:'Events on the map are no longer hidden.',ref:'Tin badges pilgrims brought home from shrines.'},
 bookchain:{name:'Book Chain',act:'margins',rar:'Uncommon',text:'Enemies can no longer return your inked cards.',ref:'Chained libraries kept their books from being stolen.'},
 goldenbull:{name:'Golden Bull',act:'margins',rar:'Boss',text:'+1 ink per turn. Requires conditions need one more card in your inkwell.',ref:'The imperial charter of 1356, sealed in gold.'},
 /* Act II, The Workshop (v4.3, designs from the Chapter II tab; the Gilded Frame reworded because Works have no strength in the engine) */
 florin:{name:'Medici Florin',act:'workshop',rar:'Common',text:'Contracts pay double.',ref:'The gold florin of Florence, minted from 1252.'},
 camera:{name:'Camera Obscura',act:'workshop',rar:'Uncommon',text:'You see each enemy\u2019s intent for the next two turns.',ref:'The darkened room Leonardo described in his notebooks.'},
 notebook:{name:"Leonardo's Notebook",act:'workshop',rar:'Uncommon',text:'The first time a When inked effect triggers each fight, it triggers twice.',ref:'Notebooks written in mirror script.'},
 movable:{name:'Movable Type',act:'workshop',rar:'Rare',text:'After a fight you may take a second copy of a card already in your deck instead of a new card.',ref:'Gutenberg\u2019s press, about 1450.'},
 gildedframe:{name:'Gilded Frame',act:'workshop',rar:'Boss',text:'Each Work acts once as soon as you play it. You draw 1 card less on your first turn of each fight.',ref:'The carved, gilded frames of Renaissance altarpieces.'},
 telescope:{name:'Telescope',act:'cabinet',rar:'Uncommon',text:'Enemies are Revealed from a third of their Mystery instead of half.',ref:'Galileo turned his telescope to the sky in 1609.'},
 candle:{name:'Candle',act:'cabinet',rar:'Common',text:'Once each turn you may move the light to another enemy: tap the small flame above it.',ref:'The single candles Georges de La Tour painted in Lorraine in the 1630s and 1640s.'},
 unicorn:{name:'Unicorn Horn',act:'cabinet',rar:'Common',text:'The first curse that would reach you in each fight is turned away.',ref:'Narwhal tusks, sold as unicorn horn and trusted to detect poison.'}};
// which curiosities an act gives: its own pool for elites, the Market and the transition, and the Guardian's boss curiosity
export const ACT_CURIO={1:'margins',2:'workshop',3:'cabinet'};
export const BOSS_CURIO={1:'goldenbull',2:'gildedframe'};
/* map templates. A string enc is fixed; an array enc is picked with the map seed each time the template is read, as in v1.6 */
/* The Cave's fixed template (Chapter I; the v1.6 generator). Not on the run's map while MAP_RULES[1] holds The Margins. */
export const CAVE_ROWS=[
  [{type:"easy",enc:"bear"},{type:"easy",enc:"bear"},{type:"easy",enc:"bear"}],
  [{type:"std",enc:["ice","bears"]},{type:"easy",enc:"bear"},{type:"find"}],
  [{type:"event",ev:"plato"},{type:"std",enc:["ice","bears"]},{type:"pal"}],
  [{type:"std",enc:["ice","bears"]},{type:"refuge"},{type:"easy",enc:"bear"}],
  [{type:"std",enc:["ice","bears"]},{type:"std",enc:["ice","bears"]},{type:"find"}],
  [{type:"refuge"}],[{type:"guard",enc:"aurochs"}]];
/* fixed templates (v1.6 generator): Act I falls back to the Cave without rules, Act II is Egypt */
export const MAP_ROWS={
 1:CAVE_ROWS,
 2:(()=>{const easy={type:"easy",enc:["robber","jackals"]},std={type:"std",enc:["robbers","sandstorm","croc","robjack"]};
  return [[easy,easy,std],[std,easy,{type:"find"}],[{type:"event",evi:0},std,{type:"shop"}],[{type:"elite",enc:"mummy"},std,{type:"refuge"}],
   [std,{type:"event",evi:1},{type:"pal"}],[std,std,{type:"resto"}],[{type:"elite",enc:"colossus"},{type:"event",evi:2},std],
   [{type:"shop"},std,{type:"find"}],[{type:"refuge"}],[{type:"guard",enc:"serpent"}]]})()};
/* Act I, The Margins (v3.1): rule-based map, see genMapRules in engine/run.js. 7 rows: 5 of choices, a Refuge, the Plague.
   Row weights by kind; limits per map; one or two events from the three Margins events (Plato's Cave moved to the Workshop, P6), one mid-act Refuge guaranteed;
   elites from row 3, the Market from row 3 (rows counted from 1). Encounters come from per-tier bags. */
export const MAP_RULES={1:{
 width:{2:1,3:2,4:1},
 rows:[
  {w:{easy:1}},
  {w:{easy:40,std:26,find:12,pal:8,event:14}},
  {w:{std:30,easy:20,event:12,find:8,pal:6,refuge:10,shop:8,elite:6}},
  {w:{std:34,elite:20,refuge:16,event:10,shop:10,pal:10}},
  {w:{std:40,elite:18,find:12,shop:14,resto:16}},
  {fixed:'refuge'},
  {fixed:'guard',enc:'plague'}],
 max:{elite:2,shop:1,refuge:1,pal:1,resto:1,find:2,event:2},
 force:[{type:'event',rows:[1,2,3]},{type:'refuge',rows:[2,3]}],
 eliteFrom:2, shopFrom:2,
 enc:{easy:['rabbit','snail','worm'],std:['vikings','wormsnail','vikbook','snails'],elite:['dragon','basilisk']},
 /* P6 (default after 2026-12-02, v5.1): Plato's Cave left Act I; it stays in the Workshop's pool */
 events:['bales','razor','dance']},
 /* Act II, The Workshop (v4.3): 10 rows, 8 of choices, a Refuge, the Bonfire (like Egypt's map). Two or three events from the three Workshop events
    and Plato's Cave (P6), a mid-act Refuge and a Market guaranteed, elites from row 4, three contracts on fight places */
 2:{
 width:{2:2,3:3,4:1},
 rows:[
  {w:{easy:1}},
  {w:{easy:36,std:30,find:10,event:14,pal:10}},
  {w:{std:36,easy:16,event:14,find:8,pal:8,shop:10,refuge:8}},
  {w:{std:34,elite:16,event:12,shop:10,refuge:10,resto:8,pal:10}},
  {w:{std:38,elite:18,event:12,find:8,resto:10,pal:8,shop:6}},
  {w:{std:36,elite:18,event:12,refuge:12,shop:10,resto:12}},
  {w:{std:40,elite:20,event:12,find:8,pal:8,resto:12}},
  {w:{std:40,elite:22,shop:12,refuge:10,resto:14}},
  {fixed:'refuge'},
  {fixed:'guard',enc:'bonfire'}],
 max:{elite:3,shop:2,refuge:2,pal:2,resto:2,find:2,event:3},
 force:[{type:'event',rows:[1,2,3]},{type:'refuge',rows:[3,4,5]},{type:'shop',rows:[3,4,5,6]}],
 eliteFrom:3, shopFrom:2,
 enc:{easy:['landsknechts','censor'],std:['poisoner','rival','censorlk'],elite:['prince','warmachine']},
 events:['loved','dignity','patron','plato'],
 contracts:{n:3,goals:['understand','swift','nostrike','masterpiece']}},
 /* Act III, The Cabinet (v5.4): the Workshop's shape without contracts; the Spotlight is the act's idea. v5.6: its three events
    (Pascal's Wager, The Evil Demon, The Still Life), two or three per map, one guaranteed early */
 3:{
 width:{2:2,3:3,4:1},
 rows:[
  {w:{easy:1}},
  {w:{easy:40,std:30,find:12,event:14,pal:10}},
  {w:{std:38,easy:18,event:14,find:8,pal:8,shop:12,refuge:8}},
  {w:{std:36,elite:16,event:12,shop:10,refuge:12,resto:8,pal:10}},
  {w:{std:40,elite:18,event:12,find:8,resto:12,pal:8,shop:8,refuge:6}},
  {w:{std:38,elite:18,event:12,refuge:14,shop:12,resto:14,find:4}},
  {w:{std:40,elite:20,find:10,pal:10,resto:14,shop:6}},
  {w:{std:40,elite:22,shop:12,refuge:10,resto:16}},
  {fixed:'refuge'},
  {fixed:'guard',enc:'war'}],
 max:{elite:3,shop:2,refuge:2,pal:2,resto:2,find:2,event:3},
 force:[{type:'event',rows:[1,2,3]},{type:'refuge',rows:[3,4,5]},{type:'shop',rows:[3,4,5,6]}],
 eliteFrom:3, shopFrom:2,
 enc:{easy:['musketeers','vanitas'],std:['cardsharp','inquisitor','inqmusk'],elite:['nightwatch','leviathan']},
 events:['wager','demon','stilllife']}};
/* elite curiosities come from the act's own pool first (Act I has none of its own yet: the Cave's) */
export const ELITE_CURIO={1:['margins','cave'],2:['workshop','margins'],3:['cabinet','workshop']};
/* rows that must keep a node type: Plato's Cave in Act I; the three events and the safe Refuge in Act II */
export const MAP_MUST={1:{2:"event"},2:{2:"event",3:"refuge",4:"event",6:"event"},3:{3:"refuge"}};
export const ACT_EVENTS=["weighing","scribe","reeds"];
