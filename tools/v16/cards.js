// FROZEN copy of the v1.6 card pool for the parity check (tools/fights.mjs, tools/runs.mjs). Do not edit.
// Card pool (live concept doc, Card pool tab). Effects use only the game API (g), never the screen.
// g.P, g.S: player and fight state; g.live(): living enemies; g.V: the view (no-op when headless).
export const RAR_COST={Starter:0,Common:1,Uncommon:2,Rare:3,Token:0,Event:0,Curse:0};
/* upgrade rule (prototype): an upgraded card adds +2 damage, +2 Guard or +1 Insight to each of its own Strike, Guard and Study numbers, about a third of an ink */
export const UPV={D:2,G:2,I:1};
export const CARDS={
 // Neutral
 rebuttal:{name:'Rebuttal',disc:'Neutral',rar:'Starter',type:'Strike',cost:1,ink:1,tg:1,text:'Deal [D:6].',play:g=>g.strike(6)},
 shelter:{name:'Shelter',disc:'Neutral',rar:'Starter',type:'Guard',cost:1,ink:1,text:'Gain [G:5].',play:g=>g.guardC(5)},
 inquiry:{name:'Inquiry',disc:'Neutral',rar:'Starter',type:'Study',cost:1,ink:1,tg:1,text:'Gain [I:3].',play:g=>g.study(3),quote:['All men by nature desire to know.','Aristotle']},
 footnote:{name:'Footnote',disc:'Neutral',rar:'Common',type:'Strike',cost:0,ink:1,tg:1,text:'Deal [D:4].',marg:'draw 1 card.',onInk:g=>g.draw(1),play:g=>g.strike(4)},
 steady:{name:'Steady Hand',disc:'Neutral',rar:'Common',type:'Guard',cost:1,ink:1,text:'Gain [G:4]. Draw 1 card.',tag:'Draw 1',play:async g=>{await g.guardC(4);await g.draw(1)}},
 second:{name:'Second Draft',disc:'Neutral',rar:'Common',type:'Skill',cost:1,ink:1,text:'Draw 2 cards.',tag:'Draw 2',play:g=>g.draw(2)},
 blot:{name:'Blot',disc:'Neutral',rar:'Uncommon',type:'Skill',cost:0,ink:1,tag:'Inkwell to hand',text:'Take a card from your inkwell back into your hand. Your ink per turn drops by its ink value.',req:g=>g.P.inkwell.length?'':'Your inkwell is empty',
  play:async g=>{const c=await g.pickList('Take back from your inkwell',g.P.inkwell);g.P.inkwell=g.P.inkwell.filter(x=>x!==c);g.V.render("ink");await g.give(c,"inkwell")}},
 recollection:{name:'Recollection',disc:'Neutral',rar:'Uncommon',type:'Skill',cost:1,ink:1,tag:'Discard to hand',text:'Put a card from your discard pile into your hand.',req:g=>g.S.disc.length?'':'Your discard pile is empty',
  play:async g=>{const c=await g.pickList('Take from your discard pile',g.S.disc);g.S.disc=g.S.disc.filter(x=>x!==c);g.V.render("piles");await g.give(c,"discard")}},
 freshink:{name:'Fresh Ink',disc:'Neutral',rar:'Uncommon',type:'Skill',cost:0,ink:null,consume:true,tag:'+1 ink action',text:'You may ink one more card this turn. Consume.',play:async g=>{g.P.inkActions++;g.V.pop("inkwell",'+1 ink action','gold',-10)}},
 waxtablet:{name:'Wax Tablet',disc:'Neutral',rar:'Rare',type:'Work',cost:2,ink:null,tag:'Draw each turn',text:'At the start of your turn, draw 1 card.',tick:g=>g.draw(1)},
 // Philosophers
 thesis:{name:'Thesis',disc:'Philosophers',rar:'Common',type:'Study',cost:1,ink:1,tg:1,chain:1,text:'Gain [I:3]. If you also play <i>Antithesis</i> this turn, add <i>Synthesis</i> to your hand (once per turn).',marg:'apply 1 Doubt to all enemies.',onInk:g=>g.doubtAll(1),play:async g=>{await g.study(3);g.dialectic('thesis')},quote:['The beginning is the most important part of the work.','Plato']},
 antithesis:{name:'Antithesis',disc:'Philosophers',rar:'Common',type:'Strike',cost:1,ink:1,tg:1,chain:1,text:'Deal [D:5]. If you also play <i>Thesis</i> this turn, add <i>Synthesis</i> to your hand (once per turn).',play:async g=>{await g.strike(5);g.dialectic('antithesis')},quote:['War is the father of all.','Heraclitus']},
 gadfly:{name:'The Gadfly',disc:'Philosophers',rar:'Common',type:'Strike',cost:1,ink:1,tg:1,text:'Deal [D:4]. Apply 1 Doubt.',play:async g=>{const e=g.t();await g.strike(4,e);await g.doubt(1,e)}},
 socratic:{name:'Socratic Question',disc:'Philosophers',rar:'Common',type:'Study',cost:1,ink:1,tg:1,text:'Gain [I:2]. Apply 1 Doubt.',play:async g=>{const e=g.t();await g.study(2,e);await g.doubt(1,e)},quote:['The unexamined life is not worth living.','Plato, Apology']},
 perplexity:{name:'Perplexity',disc:'Philosophers',rar:'Uncommon',type:'Guard',cost:1,ink:1,tg:1,text:'Gain [G:4]. If target enemy has Doubt, gain 4 more.',play:g=>{const e=g.t();return g.guardC(4+(e&&e.doubt>0?4:0))}},
 counter:{name:'Counter­argument',disc:'Philosophers',rar:'Uncommon',type:'Guard',cost:1,ink:1,tg:1,text:'Gain [G:6]. If target enemy intends to attack, apply 1 Doubt to it.',play:async g=>{const e=g.t(),a=g.attacks(e);await g.guardC(6);if(a)await g.doubt(1,e)}},
 crossexam:{name:'Cross-Examination',disc:'Philosophers',rar:'Uncommon',type:'Study',cost:2,ink:2,tg:1,text:'Gain [I:3], plus 2 for each Doubt on target enemy.',play:g=>{const e=g.t();return g.study(3+2*(e?e.doubt:0),e)}},
 academy:{name:'The Academy',disc:'Philosophers',rar:'Rare',type:'Work',cost:2,ink:null,per:2,tag:'Doubt to Insight',text:'Whenever you apply Doubt, gain [i:2] on that enemy.'},
 // Clergy
 prayer:{name:'Prayer',disc:'Clergy',rar:'Common',type:'Guard',cost:1,ink:1,text:'Gain [G:4] and 1 Faith.',play:async g=>{await g.guardC(4);await g.faith(1)}},
 penance:{name:'Penance',disc:'Clergy',rar:'Common',type:'Guard',cost:0,ink:1,text:'Lose 3 HP. Gain [G:6] and 2 Faith.',play:async g=>{await g.loseHP(3);await g.guardC(6);await g.faith(2)}},
 tithe:{name:'Tithe',disc:'Clergy',rar:'Common',type:'Skill',cost:1,ink:1,needsOther:1,tag:'+3 Faith',text:'Consume a card from your hand. Gain 3 Faith.',play:async g=>{const c=await g.pickHand('Choose a card to consume');await g.consumeFromHand(c);await g.faith(3)}},
 vigil:{name:'Vigil',disc:'Clergy',rar:'Common',type:'Guard',cost:1,ink:1,text:'Gain [G:5]. If you have at least 2 Faith, spend 2 and gain [g:6] more.',play:async g=>{await g.guardC(5);if(g.P.faith>=2){g.P.faith-=2;g.V.render("top");await g.guard(6)}}},
 martyrdom:{name:'Martyrdom',disc:'Clergy',rar:'Uncommon',type:'Strike',cost:1,ink:1,tg:1,text:'Deal [D:6]. Double damage if you are below half your HP.',play:g=>{const b=6+(g.P.hum[0]>=3?2:0)+(g.S.upg?g.UPV.D:0);return g.dmg(g.P.hp<g.P.max/2?b*2:b)}},
 revelation:{name:'Revelation',disc:'Clergy',rar:'Uncommon',type:'Study',cost:2,ink:2,tg:1,tag:'Faith to Insight',text:'Spend all Faith. Gain 2 Insight for each Faith spent.',play:async g=>{const f=g.P.faith;g.P.faith=0;g.V.render("top");if(f>0)await g.study(2*f)}},
 sermon:{name:'Sermon',disc:'Clergy',rar:'Uncommon',type:'Strike',cost:2,ink:null,tg:1,tag:'Faith to damage',text:'Requires 2 Clergy in your inkwell. Spend all Faith. Deal 4 damage for each Faith spent.',req:g=>g.inkwellCount('Clergy')>=2?'':'Requires 2 Clergy in your inkwell',play:async g=>{const f=g.P.faith;g.P.faith=0;g.V.render("top");if(f>=5)await g.V.feature({title:'Sermon',pre:f+' Faith spent',rc:'255,200,110'});if(f>0)await g.strike(4*f)}},
 ziggurat:{name:'Ziggurat',disc:'Clergy',rar:'Rare',type:'Work',cost:3,ink:null,tag:'+2 Faith each turn',text:'At the start of your turn, gain 2 Faith.',tick:g=>g.faith(2)},
 // Physicians
 bloodletting:{name:'Bloodletting',disc:'Physicians',rar:'Common',type:'Strike',cost:1,ink:1,tg:1,text:'Deal [D:6]. Blood +1.',play:async g=>{await g.strike(6);g.hum(0,1)}},
 choler:{name:'Fit of Choler',disc:'Physicians',rar:'Common',type:'Strike',cost:1,ink:1,tg:1,text:'Deal [D:5]. Yellow Bile +1.',play:async g=>{await g.strike(5);g.hum(2,1)}},
 antidote:{name:'Antidote',disc:'Physicians',rar:'Common',type:'Guard',cost:2,ink:1,text:'Gain [G:8]. Phlegm +1.',marg:'heal 3.',onInk:g=>g.heal(3),play:async g=>{await g.guardC(8);g.hum(1,1)}},
 tincture:{name:'Black Bile Tincture',disc:'Physicians',rar:'Common',type:'Study',cost:1,ink:1,tg:1,text:'Gain [I:3]. Black Bile +1.',play:async g=>{await g.study(3);g.hum(3,1)}},
 purgative:{name:'Purgative',disc:'Physicians',rar:'Uncommon',type:'Skill',cost:0,ink:1,tag:'Purge, heal 2',text:'Lower your highest humour by 2. Heal 2.',play:async g=>{const m=Math.max(...g.P.hum);if(m>0)g.hum(g.P.hum.indexOf(m),-2);await g.heal(2)}},
 diagnosis:{name:'Diagnosis',disc:'Physicians',rar:'Uncommon',type:'Study',cost:1,ink:1,tg:1,tag:'Insight per temperament',text:'Gain 2 Insight for each humour at 3 or more.',play:g=>{const n=g.P.hum.filter(h=>h>=3).length;return n?g.study(2*n):null}},
 fourtemp:{name:'Four Temperaments',disc:'Physicians',rar:'Uncommon',type:'Skill',cost:1,ink:2,tag:'All humours +1',text:'Raise every humour by 1.',play:async g=>{for(let i=0;i<4;i++)g.hum(i,1)}},
 panacea:{name:'Panacea',disc:'Physicians',rar:'Rare',type:'Skill',cost:2,ink:null,consume:true,tag:'Humours to 3',text:'Set all humours to 3. Heal 6. Consume.',play:async g=>{g.P.hum=[3,3,3,3];g.V.render("table");await g.heal(6)}},
 // Artists
 underdrawing:{name:'Underdrawing',disc:'Artists',rar:'Common',type:'Work',cost:1,ink:1,text:'Your next Work costs 1 less. At the start of your turn, gain [g:3].',onPlay:g=>{g.P.workDiscount++},tick:g=>g.guard(3)},
 cavepainting:{name:'Cave Painting',disc:'Artists',rar:'Common',type:'Work',cost:1,ink:1,text:'At the start of your turn, deal [d:4] to a random enemy.',tick:g=>g.dmgRandom(4)},
 wallrelief:{name:'Wall Relief',disc:'Artists',rar:'Common',type:'Work',cost:1,ink:1,text:'At the start of your turn, gain [i:2] on a random enemy.',tick:g=>g.insightRandom(2)},
 votive:{name:'Votive Figure',disc:'Artists',rar:'Common',type:'Work',cost:1,ink:1,text:'At the start of your turn, gain [i:1] on all enemies.',tick:g=>g.insightAll(1)},
 patron:{name:'Patron',disc:'Artists',rar:'Uncommon',type:'Skill',cost:1,ink:1,tag:'+1 ink per Work',text:'Gain 1 ink this turn for each Work in play.',play:async g=>{const n=g.P.works.length;g.P.ink+=n;g.V.render("ink");if(n){g.V.sfx("coin");g.V.pop("inkwell",'+'+n+' ink','gold',-10)}}},
 workshop:{name:'Workshop',disc:'Artists',rar:'Uncommon',type:'Skill',cost:1,ink:1,tag:'Trigger Works',text:'Trigger all your Works now.',play:async g=>{g.S.chainPrev=null;g.S.chainN=g.S.combo;for(const w of [...g.P.works]){if(g.S.over)return;await g.tickWork(w,false)}g.S.chainPrev=null}},
 masterpiece:{name:'Masterpiece',disc:'Artists',rar:'Uncommon',type:'Work',cost:2,ink:2,tag:'Grows to 5',text:'At the start of your turn, deal 1 damage and gain 1 Insight on all enemies. Grows by 1 each turn until it is complete at 5.',tick:async(g,w,grow)=>{await g.dmgAll(w.n);await g.insightAll(w.n);if(grow&&w.n<5&&!g.S.over){w.n++;await g.mpGrow(w,w.n)}}},
 stele:{name:'Stele of Victory',disc:'Artists',rar:'Rare',type:'Work',cost:3,ink:null,tag:'4 dmg, 2 Insight to all',text:'Requires 2 Artists in your inkwell. At the start of your turn, deal [d:4] and gain [i:2] on all enemies.',req:g=>g.inkwellCount('Artists')>=2?'':'Requires 2 Artists in your inkwell',tick:async g=>{await g.dmgAll(4);await g.insightAll(2)}},
 /* ---- v0.9 Philosophers expansion (launch scope) ---- */
 elenchus:{name:'Elenchus',disc:'Philosophers',rar:'Common',type:'Study',cost:1,ink:1,tg:1,text:'Gain [I:2]. If target enemy has Doubt, gain 2 more.',play:g=>{const e=g.t();return g.study(2+(e&&e.doubt>0?2:0),e)}},
 aporia:{name:'Aporia',disc:'Philosophers',rar:'Common',type:'Skill',cost:0,ink:1,tg:1,tag:'Doubt, draw 1',text:'Apply 1 Doubt. Draw 1 card.',play:async g=>{await g.doubt(1,g.t());await g.draw(1)}},
 zeno:{name:'Zeno’s Paradox',disc:'Philosophers',rar:'Common',type:'Strike',cost:1,ink:1,tg:1,text:'Deal [D:3] twice.',play:async g=>{const e=g.t();await g.strike(3,e);await g.strike(3,e.dead?g.t():e)}},
 knowthyself:{name:'Know Thyself',disc:'Philosophers',rar:'Common',type:'Study',cost:0,ink:1,tg:1,text:'Gain [I:2].',play:g=>g.study(2)},
 syllogism:{name:'Syllogism',disc:'Philosophers',rar:'Common',type:'Strike',cost:1,ink:1,tg:1,text:'Deal [D:4]. If you played a Study card this turn, deal 4 more.',play:g=>g.strike(4+(g.P.types&&g.P.types.Study?4:0))},
 stoic:{name:'Stoic Calm',disc:'Philosophers',rar:'Common',type:'Guard',cost:1,ink:1,text:'Gain [G:4]. At the start of your next turn, gain [g:4].',play:async g=>{await g.guardC(4);g.P.nextGuard=(g.P.nextGuard||0)+4}},
 dialogue:{name:'Dialogue',disc:'Philosophers',rar:'Uncommon',type:'Skill',cost:1,ink:1,tag:'Draw 2 or 3',text:'Draw 2 cards. If you played Thesis or Antithesis this turn, draw 1 more.',play:g=>g.draw(2+(g.P.played.thesis||g.P.played.antithesis?1:0))},
 reductio:{name:'Reductio ad Absurdum',disc:'Philosophers',rar:'Uncommon',type:'Strike',cost:2,ink:1,tg:1,text:'Deal [D:8], plus 3 for each Doubt on target enemy.',play:g=>{const e=g.t();return g.strike(8+3*(e?e.doubt:0),e)}},
 epoche:{name:'Epoché',disc:'Philosophers',rar:'Uncommon',type:'Skill',cost:1,ink:1,consume:true,tag:'2 Doubt to all',text:'Apply 2 Doubt to all enemies. Consume.',play:g=>g.doubtAll(2)},
 peripatetic:{name:'Peripatetic School',disc:'Philosophers',rar:'Uncommon',type:'Work',cost:1,ink:1,tag:'Doubt each turn',text:'At the start of your turn, apply 1 Doubt to a random enemy.',tick:async g=>{const l=g.live();if(l.length)await g.doubt(1,l[Math.floor(g.rng()*l.length)])}},
 maieutics:{name:'Maieutics',disc:'Philosophers',rar:'Uncommon',type:'Study',cost:1,ink:1,tg:1,text:'Gain [I:4]. Your next Study card this turn gains 3 more Insight.',play:async g=>{await g.study(4);g.P.studyBonus=(g.P.studyBonus||0)+3}},
 thesun:{name:'The Sun',disc:'Philosophers',rar:'Rare',type:'Study',cost:2,ink:null,consume:true,tag:'Insight to all',text:'Gain [I:5] on all enemies. Consume.',play:async g=>{
  if(g.P.works.some(w=>w.c.id==='cavepainting')){const fresh=g.codexUnlock('cavelight');g.V.toast('The prisoners turn toward the light.'+(fresh?' New Codex entry.':''));await g.doubtAll(1)}
  for(const e of g.live())await g.study(5,e)}},
 lyceum:{name:'The Lyceum',disc:'Philosophers',rar:'Rare',type:'Work',cost:2,ink:null,tag:'Insight from Doubt',text:'At the start of your turn, gain [i:3] on each enemy that has Doubt.',tick:async g=>{for(const e of g.live())if(e.doubt>0)await g.insight(3,e)}},
 irony:{name:'Socratic Irony',disc:'Philosophers',rar:'Rare',type:'Skill',cost:1,ink:null,tg:1,tag:'Double Doubt',text:'Double the Doubt on target enemy.',play:async g=>{const e=g.t();if(e&&e.doubt>0)await g.doubt(e.doubt,e);else g.V.toast('No Doubt to double')}},
 /* ---- v0.9 Artists expansion (launch scope) ---- */
 charcoal:{name:'Charcoal Sketch',disc:'Artists',rar:'Common',type:'Strike',cost:0,ink:1,tg:1,text:'Deal [D:2]. If you have a Work in play, deal 2 more.',play:g=>g.strike(2+(g.P.works.length?2:0))},
 pigments:{name:'Pigments',disc:'Artists',rar:'Common',type:'Skill',cost:0,ink:1,tag:'Work -1, draw 1',text:'Your next Work costs 1 less. Draw 1 card.',play:async g=>{g.P.workDiscount++;g.V.render("hand");await g.draw(1)}},
 scaffold:{name:'Scaffold',disc:'Artists',rar:'Common',type:'Guard',cost:1,ink:1,text:'Gain [G:5], plus 2 for each Work in play.',play:g=>g.guardC(5+2*g.P.works.length)},
 frieze:{name:'Frieze',disc:'Artists',rar:'Common',type:'Work',cost:2,ink:1,text:'At the start of your turn, deal [d:2] to all enemies.',tick:g=>g.dmgAll(2)},
 apprentice:{name:'Apprentice',disc:'Artists',rar:'Common',type:'Skill',cost:1,ink:1,tag:'Trigger oldest Work',text:'Trigger your oldest Work now. Draw 1 card.',req:g=>g.P.works.length?'':'You have no Work in play',play:async g=>{const w=g.P.works[0];if(w){g.S.chainPrev=null;await g.tickWork(w,false)}await g.draw(1)}},
 chisel:{name:'Chisel',disc:'Artists',rar:'Common',type:'Strike',cost:1,ink:1,tg:1,text:'Deal [D:6]. If you have 3 Works in play, draw 1 card.',play:async g=>{await g.strike(6);if(g.P.works.length>=3)await g.draw(1)}},
 perspective:{name:'Perspective',disc:'Artists',rar:'Uncommon',type:'Strike',cost:1,ink:1,tag:'Damage to all',text:'Deal [D:4] to all enemies.',play:async g=>{for(const e of g.live())await g.strike(4,e)}},
 commission:{name:'Commission',disc:'Artists',rar:'Uncommon',type:'Skill',cost:1,ink:1,tag:'+2 ink next turn',text:'At the start of your next turn, gain 2 ink.',play:async g=>{g.P.nextInk=(g.P.nextInk||0)+2;g.V.pop("inkwell",'+2 ink next turn','gold',-10)}},
 guild:{name:'Guild',disc:'Artists',rar:'Uncommon',type:'Work',cost:2,ink:1,tag:'Works +1',text:'Your other Works deal 1 more damage and give 1 more Insight.'},
 varnish:{name:'Varnish',disc:'Artists',rar:'Uncommon',type:'Guard',cost:1,ink:1,text:'Gain [G:4]. Your Masterpiece grows by 1.',play:async g=>{await g.guardC(4);const w=g.P.works.find(w=>w.c.id==='masterpiece');if(w&&w.n<5){w.n++;await g.mpGrow(w,w.n)}}},
 mosaic:{name:'Mosaic',disc:'Artists',rar:'Uncommon',type:'Work',cost:1,ink:1,tag:'2 dmg per Work',text:'At the start of your turn, deal 2 damage to a random enemy for each Work in play.',tick:g=>g.dmgRandom(2*g.P.works.length)},
 ishtar:{name:'Ishtar Gate',disc:'Artists',rar:'Rare',type:'Work',cost:3,ink:null,tag:'Guard, Insight to all',text:'At the start of your turn, gain [g:5] and [i:2] on all enemies.',tick:async g=>{await g.guard(5);await g.insightAll(2)}},
 finaltouch:{name:'Final Touch',disc:'Artists',rar:'Rare',type:'Skill',cost:1,ink:null,consume:true,tag:'Complete Masterpiece',text:'Your Masterpiece is complete at once. Consume.',req:g=>g.P.works.some(w=>w.c.id==='masterpiece'&&w.n<5)?'':'Needs an unfinished Masterpiece in play',play:async g=>{const w=g.P.works.find(w=>w.c.id==='masterpiece');if(w){w.n=5;await g.mpGrow(w,5)}}},
 grandworkshop:{name:'Grand Workshop',disc:'Artists',rar:'Rare',type:'Work',cost:2,ink:null,tag:'4 Works',text:'You can have 4 Works in play instead of 3.'},
 // Special
 synthesis:{name:'Synthesis',disc:'Philosophers',rar:'Token',type:'Token',cost:0,ink:null,consume:true,tg:1,text:'Deal [d:5] and gain [i:5]. Consume.',play:async g=>{const e=g.t();await g.dmg(5,e);await g.insight(5,e.dead?g.t():e)}},
 illusion:{name:'Comfortable Illusion',disc:'Event',rar:'Event',type:'Guard',cost:0,ink:null,tg:1,text:'Gain [G:4]. Apply 1 Doubt.',play:async g=>{const e=g.t();await g.guardC(4);await g.doubt(1,e)}},
 memento:{name:'Memento',disc:'Event',rar:'Event',type:'Strike',cost:1,ink:1,tg:1,text:'Deal [D:5], plus 1 for every 5 HP you are missing.',play:g=>g.strike(5+Math.floor((g.P.max-g.P.hp)/5))},
 decay:{name:'Decay',disc:'Curse',rar:'Curse',type:'Curse',cost:null,ink:0,tag:'Lose 2 HP',text:'Unplayable. At the end of your turn, lose 2 HP.'},
 guilt:{name:'Guilt',disc:'Curse',rar:'Curse',type:'Curse',cost:null,ink:0,tag:'Unplayable',text:'Unplayable. Takes up a slot in your hand.'}
};
CARDS.sand={name:'Sand',disc:'Curse',rar:'Curse',type:'Curse',cost:null,ink:0,clear:1,tag:'Ink to clear',text:'Unplayable. Ink it to clear it away (it adds no ink). Gone after the fight.'};
export const LAUNCH=['Neutral','Philosophers','Artists'];
export const GROUPS=[['Neutral',['rebuttal','shelter','inquiry','footnote','steady','second','blot','recollection','freshink','waxtablet']],
 ['Philosophers',['thesis','antithesis','gadfly','socratic','elenchus','aporia','zeno','knowthyself','syllogism','stoic','perplexity','counter','crossexam','dialogue','reductio','epoche','peripatetic','maieutics','academy','thesun','lyceum','irony']],
 ['Clergy',['prayer','penance','tithe','vigil','martyrdom','revelation','sermon','ziggurat']],
 ['Physicians',['bloodletting','choler','antidote','tincture','purgative','diagnosis','fourtemp','panacea']],
 ['Artists',['underdrawing','cavepainting','wallrelief','votive','charcoal','pigments','scaffold','frieze','apprentice','chisel','patron','workshop','masterpiece','perspective','commission','guild','varnish','mosaic','stele','ishtar','finaltouch','grandworkshop']],
 ['Events and curses (test only)',['illusion','memento','decay','guilt']]];
export const GLOSS={Doubt:'Doubt: that enemy deals 25% less damage. Drops by 1 after each of its turns.',Faith:'Faith stays for the whole fight.',Work:'Work: stays in play and acts at the start of each of your turns. Max 3 (Grand Workshop: 4).',Consume:'Consume: leaves the deck for this fight.',starterInk:'Starter cards give ½ ink when inked: two of them make 1 ink per turn.',humour:'Humours run 0 to 5. At 3+ they give a bonus, at 5 they cost 3 HP each turn.',Bile:'',Blood:'',Phlegm:''};
export const PRESETS={
 starter:{name:'Default starter',sub:'4 Rebuttal, 3 Shelter, 3 Inquiry. Free.',cards:{rebuttal:4,shelter:3,inquiry:3}},
 phil6:{name:'Test: Philosophers, budget 6',sub:'Dialectic and Doubt.',cards:{rebuttal:2,shelter:2,inquiry:1,thesis:1,antithesis:1,gadfly:1,socratic:1,counter:1}},
 art6:{name:'Test: Artists, budget 6',sub:'Works and Masterpiece.',cards:{rebuttal:2,shelter:2,inquiry:1,underdrawing:1,cavepainting:1,charcoal:1,scaffold:1,masterpiece:1}},
 mix6:{name:'Test: mixed, budget 6',sub:'Both disciplines.',cards:{rebuttal:2,shelter:2,inquiry:1,thesis:1,antithesis:1,cavepainting:1,underdrawing:1,perspective:1}},
 phil12:{name:'Test: Philosophers, budget 12',sub:'Doubt engine with The Academy.',cards:{rebuttal:1,shelter:2,thesis:1,antithesis:1,gadfly:1,socratic:1,counter:1,reductio:1,academy:1}},
 art12:{name:'Test: Artists, budget 12',sub:'Works engine with the Stele.',cards:{rebuttal:1,shelter:2,underdrawing:1,cavepainting:1,charcoal:1,scaffold:1,masterpiece:1,mosaic:1,stele:1}},
 mix12:{name:'Test: mixed, budget 12',sub:'Doubt and Works with The Lyceum.',cards:{rebuttal:1,shelter:2,thesis:1,antithesis:1,cavepainting:1,underdrawing:1,peripatetic:1,masterpiece:1,lyceum:1}},
 custom:{name:'Custom deck',sub:'Build your own from the launch pool.',cards:null}
};
export const HUM=[['Blood','#c0392b','Strikes +2 damage'],['Phlegm','#9fb7a6','Guard cards +2 Guard'],['Yellow Bile','#d9b23a','Draw 1 extra card'],['Black Bile','#9a8ab0','Study cards +2 Insight']];
