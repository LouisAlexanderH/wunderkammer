// Oracle: runs the untouched v1.6 single-file prototype headless in jsdom.
// Only change to the game code: gameplay randomness reads a seeded RNG (__RNG), cosmetic randomness keeps Math.random.
const fs=require('fs'),path=require('path');
const {JSDOM}=require('jsdom');
const {mulberry32}=require('./rng.cjs');

const COSMETIC=["const rnd=(a,b)=>a+Math.random()*(b-a)","d[i]=Math.random()*2-1","if(Math.random()<.18)continue","g.textContent=L[Math.floor(Math.random()*L.length)]","x/W*520+Math.random()*260,40+Math.random()*130,-50+Math.random()","const a=Math.random()*Math.PI*2,dist=rnd(50,95)"];

function loadSource(file){
  const html=fs.readFileSync(file,'utf8');
  const s=html.indexOf('<script>\n{'),e=html.lastIndexOf('</script>');
  let js=html.slice(s+8,e);
  const body=html.slice(0,s)+html.slice(e+9);
  const keep=COSMETIC.map((c,i)=>['@@COS'+i+'@@',c.split('Math.random()').join('__COS()')]);
  COSMETIC.forEach((c,i)=>{js=js.split(c).join(keep[i][0])});
  js=js.split('Math.random()').join('__RNG()');
  keep.forEach(([k,v])=>{js=js.split(k).join(v)});
  return {body,js};
}

function stub(w){
  const fakeAnim=()=>{const a={finished:Promise.resolve(),finish(){},cancel(){},play(){},pause(){},onfinish:null,playState:'finished'};return a};
  w.Element.prototype.animate=fakeAnim;
  if(w.SVGElement){w.SVGElement.prototype.getTotalLength=function(){return 100};w.SVGElement.prototype.getBBox=function(){return{x:0,y:0,width:100,height:100}}}
  const ctx=new Proxy({},{get(t,k){if(k==='getImageData')return(x,y,W,H)=>({data:new Uint8ClampedArray(Math.max(4,(W|0)*(H|0)*4)),width:W,height:H});if(k==='createImageData')return(W,H)=>({data:new Uint8ClampedArray(Math.max(4,(W|0)*(H|0)*4)),width:W,height:H});if(k==='measureText')return()=>({width:10});if(k==='canvas')return{width:1,height:1};return typeof t[k]!=='undefined'?t[k]:function(){}},set(t,k,v){t[k]=v;return true}});
  w.HTMLCanvasElement.prototype.getContext=function(){return ctx};
  w.HTMLCanvasElement.prototype.toDataURL=function(){return 'data:image/png;base64,'};
  const rect=function(){return{x:0,y:0,left:0,top:0,right:390,bottom:844,width:390,height:844,toJSON(){}}};
  w.Element.prototype.getBoundingClientRect=rect;
  for(const k of ['clientWidth','offsetWidth','scrollWidth'])Object.defineProperty(w.HTMLElement.prototype,k,{get(){return 390},configurable:true});
  for(const k of ['clientHeight','offsetHeight','scrollHeight'])Object.defineProperty(w.HTMLElement.prototype,k,{get(){return 844},configurable:true});
  let fakeT=0;w.requestAnimationFrame=cb=>{if(cb&&cb.name==='lightLoop')return 0;return setImmediate(()=>{fakeT+=1e6;cb(fakeT)})};w.cancelAnimationFrame=id=>clearImmediate(id);
  w.performance.now=()=>fakeT;
  w.navigator.vibrate=()=>true;
  w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}));
  w.HTMLElement.prototype.scrollTo=function(){};w.Element.prototype.scrollTo=function(){};
  w.Element.prototype.setPointerCapture=function(){};
  w.Image=class{constructor(){this.onload=null;this.onerror=null;this.complete=true;this.naturalWidth=1;this.naturalHeight=1}set src(v){this._s=v;setTimeout(()=>this.onload&&this.onload(),0)}get src(){return this._s}decode(){return Promise.resolve()}};
}

async function createOracle(seed,opts={}){
  const file=opts.file||path.join(__dirname,'reference','v1.6.html');
  const {body,js}=loadSource(file);
  const dom=new JSDOM(body,{runScripts:'outside-only',url:'https://wk.local/',pretendToBeVisual:true});
  const w=dom.window;stub(w);
  const rng=mulberry32(seed);const cos=mulberry32(seed^0x5bd1e995);
  w.__RNG=rng;w.__COS=cos;w.__wkTurbo=true;w.__wkSpeed=0;
  w.console.error=()=>{};
  if(opts.store)for(const [k,v] of Object.entries(opts.store))w.localStorage.setItem(k,JSON.stringify(v));
  const vm=require('vm');new vm.Script(js,{filename:'v16.js'}).runInContext(dom.getInternalVMContext(),{timeout:opts.timeout||8000});
  return {w,dom,wk:w.__wk,rng};
}
module.exports={createOracle,loadSource};

// adapter with the shape the bot expects; picks during an effect are answered by choose(list)
function fightAdapter(o,choose){
  const W=o.wk,T=W.T,w=o.w,tick=()=>new Promise(r=>setImmediate(r));
  async function drive(p){let done=false,err=null;Promise.resolve(p).then(()=>done=true,e=>{done=true;err=e});
    for(let i=0;i<4000&&!(done&&(!W.S||!W.S.busy||W.S.over));i++){await tick();
      const S=W.S;
      if(S&&S.picking){const r=S.picking.res;const c=choose(S.hand.slice());S.picking=null;r(c);continue}
      const ov=w.document.querySelector('#sheetOv.on');
      if(ov){const bs=[...ov.querySelectorAll('[data-pick]')];if(bs.length){const all=[...W.P.inkwell,...W.S.disc];const cands=bs.map(b=>all.find(c=>String(c.uid)===b.dataset.pick)).filter(Boolean);const c=choose(cands);bs.find(b=>b.dataset.pick===String(c.uid)).click();continue}}}
    for(let i=0;i<5;i++)await tick();if(err)throw err}
  return{get S(){return W.S},get P(){return W.P},get ES(){return W.ES},CARDS:W.CARDS,
    costOf:c=>T.costOf(c),playBlock:c=>T.playBlock(c),inkBlock:c=>T.inkBlock(c),income:()=>T.income(),intentOf:e=>T.intentOf(e),atkValue:(e,it)=>T.atkValue(e,it),live:()=>T.live(),
    play:(c,t)=>drive(W.playCard(c,t)),ink:c=>drive(W.inkCard(c)),end:()=>drive(W.endTurn()),
    async newFight(o2){W.setup(o2.setup||{});if(o2.custom)W.setCustom(o2.custom);await drive(W.newFight(o2.fight));}};
}
module.exports.fightAdapter=fightAdapter;

// run actions on v1.6 through its own screens: buttons are clicked, deck pickers answered
function runAdapter(o,choose){
  const A=fightAdapter(o,choose),W=o.wk,T=W.T,w=o.w,doc=w.document,tick=()=>new Promise(r=>setImmediate(r));
  const q=s=>doc.querySelector(s);
  const settle=async(n=40)=>{for(let i=0;i<n;i++)await tick()};
  async function until(f,max=6000){for(let i=0;i<max;i++){if(f())return true;await tick()}throw new Error('oracle timeout')}
  async function click(sel){const b=typeof sel==='string'?q(sel):sel;if(!b)throw new Error('missing '+sel);b.click();await settle()}
  async function pickDeck(idxs){await until(()=>q('#sheetOv.on [data-pi]')||q('#sheetOv.on #pOk'));for(const i of idxs)await click(`#sheet [data-pi="${i}"]`);await click('#pOk')}
  Object.defineProperty(A,'RUN',{get:()=>W.RUN});
  Object.assign(A,{SHOP_PRICE:{Common:35,Uncommon:60,Rare:100,curio:90,remove:75},
    reachable:()=>T.reachable(),
    async start(deck){W.setup({deck});W.startRun();await settle()},
    async travel(id){const prev=W.S;const p=W.travel(id);await p;await settle(5);const n=W.RUN.map[id];
      if(n.enc){await until(()=>W.S&&W.S!==prev&&!W.S.busy);return 'fight'}return n.type==='event'?(n.ev||'plato'):n.type},
    async defeat(){await until(()=>W.RUN.over)},
    offer(){return W.S.reward.offer.slice()},
    async take(i){await until(()=>W.S.reward&&!W.S.rewardBusy);await T.takeCard(i);await until(()=>!W.S.rewardBusy)},
    async afterFight(){const n=W.RUN.map[W.RUN.pos];T.runAfterFight();await settle();if(n.type==='guard')return (W.RUN.act||1)===1&&!W.RUN.over?'transition':'complete';return 'map'},
    transitionOpts(){return [...doc.querySelectorAll('#evOv [data-take]')].map(b=>b.dataset.take)},
    async transitionTake(id){await click(`#evOv [data-take="${id}"]`);await until(()=>W.RUN.act===2)},
    async node(kind,d,n){const c=d.choice;
      if(kind==='refuge'){if(c==='rest')await click('#rHeal');else{const p=click('#rUp');await pickDeck([d.idx]);await p}}
      else if(kind==='pal'){if(c==='scrape'){await click('#pScr');await pickDeck([d.idx])}else await click('#pLeave')}
      else if(kind==='find')await click(c==='take'?'#fTake':'#fLeave');
      else if(kind==='plato'){if(c==='stay')await click('#e1');else if(c==='climb'){await click('#e2');if(q('#sheetOv.on'))await pickDeck(d.picks||[])}else await click('#e3');await until(()=>q('#eOn'));await click('#eOn')}
      else if(kind==='resto'){if(c==='up'){await click('#rsUp');await pickDeck([d.idx])}else await click('#rsNo')}
      else if(kind==='shop'){for(const a of d.acts){if(a.buy)await click(`#evOv [data-sbuy="${a.buy}"]`);if(a.curio)await click('#evOv [data-scur]');if(a.remove!==undefined){await click('#evOv [data-srem]');await pickDeck([a.remove])}}await click('#shopOut')}
      else if(kind==='weighing'){if(c==='confess'){await click('#w1');await pickDeck([d.idx])}else await click(c==='claim'?'#w2':'#w3');await until(()=>q('#eOn'));await click('#eOn')}
      else if(kind==='scribe'){if(c==='copy'){await click('#s1');await pickDeck([d.idx])}else if(c==='own'){await click('#s2');await pickDeck([d.idx])}else await click('#s3');await until(()=>q('#eOn'));await click('#eOn')}
      else if(kind==='reeds'){await click(c==='rest'?'#f1':c==='plough'?'#f2':'#f3');await until(()=>q('#eOn'));await click('#eOn')}
      await settle();return W.RUN.over?'defeat':'map'}});
  return A;
}
module.exports.runAdapter=runAdapter;
