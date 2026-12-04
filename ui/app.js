// UI: rendering, animation, input and screens. Classic script sharing the page scope with art/art.js and ui/view.js.
// Game state and rules live in the engine (W); the UI reads W and calls engine actions. Content comes from CONTENT.
const {CARDS,FOES,ENC,CX,ACTS,PRESETS,GROUPS,GLOSS,LAUNCH,HUM,UPV,RAR_COST,NODE,REFUGE_HEAL,REWARD,PRICE,STARTERS,CURIO,SHOP_PRICE}=CONTENT;
const {D,mk,hasCur,income,live,tgt,intentOf,nextIntent,atkValue,deckCards,costOf,playBlock,inkBlock,canPlay,canInk,playCard,inkCard,endTurn,saveRun,saveMeta,metaBudget,wkCount,wkBudget,wkValid,isFound,canBuy,sumCards,budgetOf,deckValid,reachable,fightFragments,bankRun,randomCurio}=W;
const VERSION='v5.16';
const $=s=>document.querySelector(s);
const app=$('#app'),fx=$('#fx'),handEl=$('#hand');
let SPEED=1;
const TURBO=!!window.__wkTurbo;
const wait=ms=>TURBO?Promise.resolve():new Promise(r=>setTimeout(r,ms*SPEED));
window.__wkDiag={errs:[],outline:0};window.addEventListener('error',e=>{const D=window.__wkDiag;if(D.errs.length<6)D.errs.push(String(e.message||e).slice(0,90))});window.addEventListener('unhandledrejection',e=>{const D=window.__wkDiag;if(D.errs.length<6)D.errs.push('promise: '+String(e.reason&&e.reason.message||e.reason).slice(0,90))});
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const R=el=>{const a=app.getBoundingClientRect(),r=el.getBoundingClientRect();return{x:r.left-a.left,y:r.top-a.top,w:r.width,h:r.height,cx:r.left-a.left+r.width/2,cy:r.top-a.top+r.height/2}};
async function anim(el,frames,opts){if(!el)return;opts=Object.assign({fill:'forwards'},opts);if(opts.duration)opts.duration*=SPEED;if(opts.delay)opts.delay*=SPEED;const a=el.animate(frames,opts);if(TURBO)a.finish();try{await a.finished}catch(e){}const last=frames[frames.length-1];for(const k in last){if(k!=='offset'&&k!=='easing')el.style[k]=last[k]}a.cancel()}
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const sfx={boom:()=>{tone(75,32,.6,.42);noise(.7,'lowpass',420,.34);setTimeout(()=>noise(.5,'lowpass',260,.16),90)},swish:()=>noise(.14,'bandpass',1900,.10),thud:()=>{tone(140,45,.24,.35);noise(.12,'lowpass',500,.14)},slash:()=>noise(.3,'highpass',900,.16),
 chime:()=>{tone(880,880,.55,.07);setTimeout(()=>tone(1320,1320,.7,.05),80)},ink:()=>{noise(.4,'lowpass',360,.22);tone(95,55,.35,.14)},coin:()=>tone(1500,1150,.09,.05,'triangle'),guard:()=>tone(300,560,.14,.09,'triangle'),
 bell:()=>{tone(660,655,.9,.06);setTimeout(()=>tone(990,985,.8,.04),120)},wave:()=>noise(.9,'lowpass',260,.3),hurt:()=>tone(220,90,.3,.12,'triangle')};
// the Act I voice (S1): a sample from audio/ when it has loaded (ui/sound.js), the synthesized sound otherwise
Object.assign(sfx,{draw:()=>SND.fx('page',{g:.75,gap:.06})||sfx.swish(),quill:()=>SND.fx('quill')||sfx.ink(),
 tear:T=>SND.fx('tear',{g:.7+.1*(T||0),rate:rnd(1.02,1.1)-.05*(T||0)})||sfx.thud(),
 shimmer:T=>SND.fx('gold',{g:.65+.12*(T||0)})||(sfx.chime(),T>=2&&setTimeout(sfx.bell,90)),
 seal:()=>SND.fx('seal')||sfx.guard(),victory:()=>SND.fx('bell',{rate:1})||sfx.bell(),
 toll:()=>SND.fx('toll',{rate:1,gap:1})||(tone(110,104,2.6,.3),tone(55,53,3,.24)),chain:()=>SND.fx('chain')||sfx.swish(),
 cannon:()=>SND.fx('cannon',{rate:rnd(.94,1.02),gap:.3})||sfx.boom(),musket:()=>SND.fx('musket',{rate:rnd(.95,1.03),gap:.2})||sfx.boom(),seaWave:()=>SND.fx('wave',{rate:rnd(.95,1.03),gap:.4})||sfx.wave()});
SPEED=store.get('wk-fast',false)?.5:1;
if(window.__wkSpeed)SPEED=window.__wkSpeed;
function popAt(x,y,t,cls){const s=document.createElement('div');s.className='pop '+cls;s.textContent=t;s.style.left=x+'px';s.style.top=y+'px';fx.appendChild(s);anim(s,[{transform:'translate(-50%,10px) scale(.7)',opacity:0},{transform:'translate(-50%,0) scale(1.15)',opacity:1,offset:.2},{transform:'translate(-50%,-56px) scale(1)',opacity:0}],{duration:1100,easing:'ease-out'}).then(()=>s.remove())}
function popEl(el,t,cls,dy){const r=R(el);popAt(r.cx+rnd(-8,8),r.y+(dy||0),t,cls)}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;app.appendChild(d);setTimeout(()=>d.remove(),2900)}
function shake(el,m){const k=m||7;return anim(el,[{transform:'none'},{transform:`translate(${k}px,${-k/2}px)`},{transform:`translate(${-k}px,${k/2}px)`},{transform:`translate(${k/2}px,0)`},{transform:'none'}],{duration:280})}
function pulse(el){return anim(el,[{transform:'scale(1)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.3,1.5,.5,1)'})}
function slash(r,color,width,ms){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width',r.w);s.setAttribute('height',r.h);s.style.cssText=`position:absolute;left:${r.x}px;top:${r.y}px;overflow:visible`;
 const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',`M${r.w*.1} ${r.h*.15} Q ${r.w*.55} ${r.h*.35} ${r.w*.92} ${r.h*.88}`);p.setAttribute('stroke',color);p.setAttribute('stroke-width',width);p.setAttribute('stroke-linecap','round');p.setAttribute('fill','none');s.appendChild(p);fx.appendChild(s);
 const L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;
 anim(p,[{strokeDashoffset:L,opacity:1},{strokeDashoffset:0,opacity:1,offset:.45},{strokeDashoffset:0,opacity:0}],{duration:ms||420,easing:'ease-out'}).then(()=>s.remove())}
function flashRed(){anim($('#flash'),[{opacity:0},{opacity:1,offset:.25},{opacity:0}],{duration:520})}
function banner(t){const b=$('#banner');b.textContent=t;return anim(b,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none',offset:.25},{opacity:1,offset:.7},{opacity:0,transform:'translateY(-10px)'}],{duration:1000})}
function lift(el){const r=R(el);el.style.transition='none';fx.appendChild(el);el.style.transform=`translate(${r.cx-59}px,${r.cy-83}px)`;el.getBoundingClientRect();return r}
function flyTo(el,x,y,s,dur,rot,op){return anim(el,[{transform:el.style.transform||'none',opacity:getComputedStyle(el).opacity},{transform:`translate(${x-59}px,${y-83}px) rotate(${rot||0}deg) scale(${s||1})`,opacity:op===undefined?1:op}],{duration:dur||320,easing:'cubic-bezier(.2,.8,.2,1)'})}
function stage(){const a=R(app),st=R($('#strip'));return{x:a.w/2,y:st.y-60}}
async function glyphs(from,toEl,n){const t=R(toEl),L='ΑΒΓΔΘΛΞΣΦΨΩ';const ps=[];for(let i=0;i<n;i++){const g=document.createElement('span');g.className='glyph';g.textContent=L[Math.floor(Math.random()*L.length)];g.style.left=from.x+'px';g.style.top=from.y+'px';fx.appendChild(g);
 const mx=rnd(-60,60),my=rnd(-90,-40),tx=t.x+rnd(6,t.w-6)-from.x,ty=t.cy-from.y;
 ps.push(anim(g,[{transform:'translate(0,0) scale(.6)',opacity:0},{transform:`translate(${mx}px,${my}px) scale(1.1)`,opacity:1,offset:.4},{transform:`translate(${tx}px,${ty}px) scale(.5)`,opacity:.2}],{duration:600,delay:i*40,easing:'cubic-bezier(.5,0,.5,1)'}).then(()=>g.remove()))}await Promise.all(ps)}
const foeEl=e=>$('#foe'+e.i),sceneEl=e=>$('#e'+e.i+'scene');
async function hitStop(e,d){const sc=sceneEl(e);if(!sc)return;const fg=sc.querySelector('.fgL'),fl=sc.querySelector('.flashL'),ras=useRaster(e);fg.style.animationPlayState='paused';if(ras){fg.style.filter='brightness(2.3) saturate(.25)';const r=R(sc);sparks(r.cx+rnd(-20,20),r.y+r.h*.55,8+tierOf(d)*4,{color:'#E8CFA0',far:50+tierOf(d)*20})}else fl.style.opacity=.85;await wait([60,74,92,118][tierOf(d)]);fl.style.opacity=0;fg.style.filter='';fg.style.animationPlayState='';
 fg.animate([{transform:'translateX(0)'},{transform:'translateX(14px) skewX(-5deg) scaleY(.95)'},{transform:'translateX(-5px) skewX(1deg)'},{transform:'translateX(0)'}],{duration:420,easing:'ease-out',composite:'add'})}
/* a hit cuts a scratch in hard and fast, holds it a moment, then lets it fade: nothing stays on the figure (v4.6, Louis) */
function addScratch(e,T){const s=sceneEl(e)&&sceneEl(e).querySelector('.scratches');if(!s)return;const x=rnd(80,220),y=rnd(50,140),a=rnd(-50,50),k=(1+(T||0)*.2).toFixed(2);
 s.insertAdjacentHTML('beforeend',`<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${a.toFixed(0)}) scale(${k})" filter="url(#rough)" stroke-linecap="round"><path d="M-30 -5L30 5" stroke="#2A0E06" stroke-width="5" pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:100"/><path d="M-23 7L23 13" stroke="#6A1A0C" stroke-width="3" pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:100"/></g>`);
 const g=s.lastElementChild;g.querySelectorAll('path').forEach((p,i)=>anim(p,[{strokeDashoffset:100},{strokeDashoffset:0}],{duration:110,delay:i*45,easing:'ease-out'}));
 anim(g,[{opacity:.95},{opacity:.95,offset:.3},{opacity:0}],{duration:950,delay:120}).then(()=>g.remove())}
const LT={base:0,flare:0,zoom:0,tx:0,ty:0,gx:0,gy:0,glows:[],flames:[],lit:null,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches};
const flare=k=>{LT.flare=Math.min(1.5,LT.flare+k)};
function seeded(n){let s=n;return()=>(s=(s*16807)%2147483647)/2147483647}
function buildWall(act){const w=$('#wall'),a=R(app),W=a.w,H=a.h;let s='';
 if(act==='egypt'){w.setAttribute('viewBox',`0 0 ${W} ${H}`);w.setAttribute('preserveAspectRatio','none');const dusk=!!(window.W.S&&window.W.ES&&window.W.ES.some(e=>e.def.art==='serpent'));if(!dusk&&IMG.bgDay){const st=R($('#strip')),sy=Math.round(st.y-30),hz=H*.3;w.innerHTML=`<defs><linearGradient id="rgSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2614" stop-opacity="0"/><stop offset=".25" stop-color="#3A2614" stop-opacity=".55"/><stop offset="1" stop-color="#2A1A0C" stop-opacity=".8"/></linearGradient></defs><image href="${IMG.bgDay}" x="0" y="${-H*.2}" width="${W}" height="${H*1.2}" preserveAspectRatio="xMidYMid slice"/><g class="gh-birds" fill="none" stroke="#4A3A30" stroke-width="1.4" stroke-linecap="round"><path d="M0 ${hz*.5}q4-4 8 0q4-4 8 0"/><path d="M22 ${hz*.44}q3-3 6 0q3-3 6 0"/><path d="M14 ${hz*.56}q3-3 6 0q3-3 6 0"/></g><rect x="0" y="${sy}" width="${W}" height="${H-sy}" fill="url(#rgSh)"/>`;return}const L=egyptLand(W,H,dusk);w.innerHTML=`<image href="${svgURL(`<svg viewBox="0 0 ${W} ${H}">${L.stat}</svg>`,W,H)}" width="${W}" height="${H}" preserveAspectRatio="none"/>${L.live}`;return}
 if(act==='margins'||act==='workshop'||act==='cabinet'){w.setAttribute('viewBox',`0 0 ${W} ${H}`);w.setAttribute('preserveAspectRatio','none');w.innerHTML=marginsWall(W,H);
return}
 if(act!=='cave'){for(let i=0;i<14;i++)s+=`<ellipse cx="${rnd(0,480)}" cy="${rnd(0,900)}" rx="${rnd(40,140)}" ry="${rnd(30,90)}" fill="${['#6E4A2E','#3A2616','#8A6240'][i%3]}" opacity="${rnd(.05,.12).toFixed(2)}"/>`;w.innerHTML=s;return}
 const r=seeded(11);w.setAttribute('viewBox',`0 0 ${W} ${H}`);w.setAttribute('preserveAspectRatio','none');
 for(let i=0;i<12;i++)s+=`<ellipse cx="${(r()*W).toFixed(0)}" cy="${(r()*H).toFixed(0)}" rx="${(40+r()*130).toFixed(0)}" ry="${(30+r()*80).toFixed(0)}" fill="${['#7A5232','#2E1E12','#9A7048'][i%3]}" opacity="${(.06+r()*.08).toFixed(2)}"/>`;
 /* strata and ledges */
 for(let i=0;i<9;i++){const y=H*(.08+i*.105)+r()*20;let d=`M-10 ${y.toFixed(0)}`;for(let x=0;x<=W+20;x+=40)d+=` Q${(x+20).toFixed(0)} ${(y+(r()-.5)*22).toFixed(0)} ${(x+40).toFixed(0)} ${(y+(r()-.5)*10).toFixed(0)}`;
  s+=`<path d="${d}" fill="none" stroke="#120B06" stroke-width="${(1+r()*2.2).toFixed(1)}" opacity=".32"/><path d="${d}" transform="translate(0 3)" fill="none" stroke="#B08458" stroke-width="1" opacity=".1"/>`}
 /* flowstone streaks */
 for(let i=0;i<10;i++){const x=r()*W,h=40+r()*140;s+=`<path d="M${x.toFixed(0)} 0q${(r()*8-4).toFixed(0)} ${(h/2).toFixed(0)} ${(r()*6-3).toFixed(0)} ${h.toFixed(0)}" stroke="#C9A27A" stroke-width="${(2+r()*5).toFixed(1)}" opacity=".05" fill="none" stroke-linecap="round"/>`}
 /* faint paintings on the wall, far behind the enemies */
 const hand=(x,y,rot,k)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><circle r="70" fill="url(#spray)" opacity=".5"/><g fill="#5A3B24">${HAND}</g></g>`;
 s+=`<g opacity=".16" filter="url(#pigment)">${hand(W*.1,H*.5,-14,.42)}${hand(W*.9,H*.58,16,.36)}
  ${Array.from({length:7},(_,i)=>`<circle cx="${(W*.06+i*11).toFixed(0)}" cy="${(H*.36).toFixed(0)}" r="4" fill="#9C2A12"/>`).join('')}
  ${Array.from({length:5},(_,i)=>`<circle cx="${(W*.72+i*12).toFixed(0)}" cy="${(H*.47).toFixed(0)}" r="3.6" fill="#9C2A12"/>`).join('')}
  <g transform="translate(${(W*.76).toFixed(0)} ${(H*.2).toFixed(0)}) scale(.55)" fill="none" stroke="#1A120D" stroke-width="5" stroke-linecap="round"><path d="M0 30C10 10 30 4 50 8C70 2 90 4 100 18C104 30 98 40 96 52M96 52l-4 26M60 50l-2 28M20 46l-6 30M0 30c-6 6-10 16-8 24"/><path d="M50 8c4-8 10-12 16-10"/></g></g>`;
 s+=`<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".35"/>`;w.innerHTML=s}
/* The Margins (and, since v4.5, the Workshop with WS_PAGES): a manuscript page per enemy family (MG_PAGES in art/art.js, each with its panel box); the sheet is sized and
   placed so that its panel holds the enemies and its foot line sits just under the bars. Dark oak around it, candle shading at the foot. */
function marginsWall(W,H){const a=R(app),vs=[...document.querySelectorAll('.foe .vig')],bs=[...document.querySelectorAll('.foe .fbar.mys')],fs=[...document.querySelectorAll('.foe')];
 let l=W*.2,r=W*.8,top=H*.14,bot=H*.55;
 if(vs.length){l=Math.min(...vs.map(v=>R(v).x))-a.x;r=Math.max(...vs.map(v=>R(v).x+R(v).w))-a.x;top=Math.min(...fs.map(f=>R(f).y))-a.y;bot=Math.max(...bs.map(b=>R(b).y+R(b).h))-a.y+10}
 /* the page of the first enemy's family; the sheet is tall enough for its panel to hold intents, figures, names and bars,
    and wide enough for every figure */
 const a0=window.W.ES[0]&&window.W.ES[0].def.art,pg=pageOf(window.W.S.act,a0),[bl,br,bt,bb]=pg.box;app.classList.toggle('mg-light',!!pg.light);
 /* v4.6 (Louis: too close, the frame was lost): for the width only a third of the frame's margin is kept free, so a pair
    stands a little over the inner edge instead of pushing the whole page in */
 const wl=bl*.35,wr=1-(1-br)*.35;let ph,y0;
 /* a stage in perspective (the Workshop): feet on the floor, a person's eyes on the horizon; nearer than fmax the figure
    would be too big for the room, so the stage grows instead */
 const gd=pg.hz&&groundOf();
 if(gd){ph=Math.max((r-l+18)/((wr-wl)*pg.ar),W*1.02/pg.ar);let yf=pg.hz+.93*gd.Hp/ph;if(yf>pg.fmax){ph=.93*gd.Hp/(pg.fmax-pg.hz);yf=pg.fmax}y0=gd.F-yf*ph}
 else{ph=Math.max((bot-top+8)/(bb-bt),(r-l+18)/((wr-wl)*pg.ar),W*1.02/pg.ar);y0=bot-ph*bb}
 const pw=ph*pg.ar,x0=(l+r)/2-pw*(bl+br)/2;
 return `<defs><radialGradient id="mgOak" cx=".4" cy=".35" r=".9"><stop offset="0" stop-color="#3A2618"/><stop offset=".75" stop-color="#120D09"/></radialGradient>
  <linearGradient id="mgFoot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A0603" stop-opacity="0"/><stop offset=".3" stop-color="#0A0603" stop-opacity=".62"/><stop offset="1" stop-color="#0A0603" stop-opacity=".94"/></linearGradient>
  <radialGradient id="mgVig" cx=".5" cy=".4" r=".78"><stop offset=".6" stop-color="#0A0603" stop-opacity="0"/><stop offset="1" stop-color="#0A0603" stop-opacity=".7"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#mgOak)"/><image href="${pg.img}" x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" preserveAspectRatio="none" style="filter:brightness(.9) saturate(.93)"/>
  <rect width="${W}" height="${H}" fill="url(#mgVig)"/><rect x="0" y="${(bot+4).toFixed(0)}" width="${W}" height="${Math.max(0,H-bot).toFixed(0)}" fill="url(#mgFoot)"/>`}
/* where the first live figure stands on screen and how tall a person of its size would be (v4.6) */
function groundOf(){const e=window.W.ES.find(x=>!x.dead)||window.W.ES[0],sc=e&&sceneEl(e);if(!sc)return null;const A=EART[e.def.skin||e.def.art],a=R(app);let F,H;
 const rg=sc.querySelector('.rig');if(rg){const r=R(rg);if(!r.h)return null;F=r.y+r.h-a.y;H=r.h}
 else{const im=sc.querySelector('img.fgImg');if(!im||!A.far)return null;const r=R(im);if(!r.h)return null;const cw=r.w*.88,ch=r.h-r.w*.05;H=Math.min(ch,cw/A.far);F=r.y+r.h-r.w*.03-a.y}
 return{F,Hp:H/(A.hgt||1)}}
function buildFrameEgypt(fr){const o=12,a=R(app),W=a.w+2*o,H=a.h+2*o,top=R($('#top')),st=R($('#strip'));const lin=top.y+top.h+o+2,floor=st.y+o-6;
 const col=(x,flip)=>{const cw=34,cx=flip?W-x:x;return `<g transform="translate(${cx} 0) scale(${flip?-1:1} 1)"><rect x="-6" y="${lin+40}" width="${cw}" height="${floor-lin-30}" fill="#D9C79A" stroke="#3A2A1A" stroke-width="1.6"/>
  ${[6,12,18].map(v=>`<path d="M${v} ${lin+44}V${floor+6}" stroke="#B8A27A" stroke-width="1.2"/>`).join('')}
  <path d="M-12 ${lin+46}C-12 ${lin+18} ${cw+10} ${lin+18} ${cw+10} ${lin+46}Z" fill="#7A9A5A" stroke="#3A2A1A" stroke-width="1.6"/><path d="M-12 ${lin+46}h${cw+22}" stroke="#C9A24A" stroke-width="3"/>
  ${[0,8,16,24].map(v=>`<path d="M${v-4} ${lin+44}C${v-2} ${lin+30} ${v+4} ${lin+26} ${v+6} ${lin+22}" stroke="#4E6A3A" stroke-width="1.2" fill="none"/>`).join('')}
  <rect x="-6" y="${lin+50}" width="${cw}" height="5" fill="#24507A"/><rect x="-6" y="${lin+57}" width="${cw}" height="3" fill="#8E2414"/><rect x="-10" y="${floor-4}" width="${cw+8}" height="10" fill="#B8A27A" stroke="#3A2A1A"/></g>`};
 const fr2=Array.from({length:Math.ceil(W/14)},(_,i)=>`<rect x="${i*14}" y="${lin-2}" width="12" height="12" fill="${['#24507A','#8E2414','#2F5A45','#C9A24A'][i%4]}"/>`).join('');
 let sand=`M-2 ${H}V${floor}`;for(let x=0;x<=W+20;x+=20)sand+=`Q${x+10} ${floor-6+Math.sin(x/40)*4} ${x+20} ${floor+Math.sin(x/33)*3}`;sand+=`L${W+2} ${H}Z`;
 fr.innerHTML=`<svg width="${W}" height="${H}" aria-hidden="true"><rect x="0" y="${lin-14}" width="${W}" height="14" fill="#3A2A1A"/>${fr2}<path d="M0 ${lin+10}H${W}" stroke="#C9A24A" stroke-width="2.5"/><path d="M0 ${lin+13}H${W}" stroke="#3A2A1A" stroke-width="1.5"/>
  ${col(4,false)}${col(4,true)}<path d="${sand}" fill="#C9A060"/><path d="${sand}" fill="url(#grain)" opacity=".3"/><path d="M0 ${floor+1}H${W}" stroke="#E8D2A0" stroke-width="1.5" opacity=".7"/></svg>`;
 const b=document.createElement('div');b.className='sunbeam';app.appendChild(b);LT.sun=b;LT.glows.push(b)}
function buildFrame(){const fr=$('#frame');LT.glows.forEach(g=>g.remove());LT.glows=[];LT.flames=[];LT.lit=null;LT.sun=null;
 if(window.W.S&&window.W.S.act==='egypt'){fr.innerHTML='';const b=document.createElement('div');b.className='sunbeam';app.appendChild(b);LT.sun=b;LT.glows.push(b);return}
 if(window.W.S&&window.W.S.act==='margins'){fr.innerHTML='';const g=document.createElement('div');g.className='mgCandle';app.appendChild(g);LT.glows.push(g);return}
 if(window.W.S&&window.W.S.act==='cabinet'){fr.innerHTML='';return}
 if(window.W.S&&window.W.S.act==='workshop'){fr.innerHTML='';const b=document.createElement('div');b.className='sunbeam wsSun';app.appendChild(b);LT.sun=b;LT.glows.push(b);return}
 if(!window.W.S||window.W.S.act!=='cave'){fr.innerHTML='';return}
 const o=12,a=R(app),W=a.w+2*o,H=a.h+2*o,top=R($('#top')),st=R($('#strip'));const r=seeded(5);
 const lin=top.y+top.h+o+2,floor=st.y+o-6,cx=W/2;
 /* lintel with stalactites: long at the corners, short over the centre so intents stay clear */
 let pts=[];for(let x=W;x>=-1;x-=12+r()*10){const e=Math.abs(x-cx)/cx;pts.push([x,lin+(r()-.5)*7+e*e*22])}
 let d=`M0 -2H${W}V${pts[0][1].toFixed(1)}`;const stal=[];
 pts.forEach(([x,y],i)=>{const e=Math.abs(x-cx)/cx;d+=`L${x.toFixed(1)} ${y.toFixed(1)}`;
  if(i>0&&i<pts.length-1&&r()<.62){const L=(e>.66?40+r()*46:e>.38?16+r()*20:4+r()*7),w=7+r()*8+L*.14;
   d+=`L${(x-w*.35).toFixed(1)} ${(y+L*.55).toFixed(1)}L${(x-w*.5).toFixed(1)} ${(y+L).toFixed(1)}L${(x-w*.7).toFixed(1)} ${(y+L*.5).toFixed(1)}L${(x-w).toFixed(1)} ${(y+1).toFixed(1)}`;stal.push([x-w*.5,y+L])}});
 d+=`L0 ${pts[pts.length-1][1].toFixed(1)}Z`;
 /* side walls, narrow so the niches stay free */
 const side=(left)=>{let p=left?`M-2 ${lin-12}`:`M${W+2} ${lin-12}`;for(let y=lin-12;y<=floor+20;y+=16+r()*14){const bulge=Math.sin(y/47)*5+r()*9;const x=o+9+bulge+(y>floor-110?8:0)+(y<lin+50?10:0);p+=`L${(left?x:W-x).toFixed(1)} ${y.toFixed(1)}`}return p+(left?`L-2 ${floor+20}Z`:`L${W+2} ${floor+20}Z`)};
 /* floor ledge under the strip and hand, with short stalagmites at the sides */
 let f=`M-2 ${H}V${floor}`;for(let x=0;x<=W+12;x+=14+r()*10){const e=Math.abs(x-cx)/cx;let y=floor+(r()-.5)*7;f+=`L${x.toFixed(1)} ${y.toFixed(1)}`;
  if(e>.8&&r()<.5){const L=10+r()*18;f+=`L${(x+3).toFixed(1)} ${(y-L).toFixed(1)}L${(x+7).toFixed(1)} ${y.toFixed(1)}`}}f+=`L${W+2} ${H}Z`;
 const all=d+side(true)+side(false)+f;
 const cracks=Array.from({length:14},()=>{const x=r()*W,y=r()<.5?r()*lin:floor+r()*40;return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(r()*16-8).toFixed(0)} ${(r()*10+4).toFixed(0)}l${(r()*12-6).toFixed(0)} ${(r()*8+3).toFixed(0)}"/>`}).join('');
 const vg=document.querySelector('.foe .vig'),vt=vg?R(vg).y+o:lin+90,ty=Math.max(lin+48,Math.min(lin+(floor-lin)*.3,vt-6));const T1=[o+28,ty+6],T2=[W-o-28,ty-6];
 const stick=([x,y],l)=>`<g transform="translate(${x} ${y})"><path d="M${l?-22:22} 34L0 2" stroke="#2A1A0E" stroke-width="6" stroke-linecap="round"/><path d="M${l?-22:22} 34L0 2" stroke="#7A5230" stroke-width="2" stroke-linecap="round" opacity=".8"/><path d="M${l?-12:12} 18l${l?-5:5} 4" stroke="#1A100A" stroke-width="5"/><path d="M${l?-26:26} 30l${l?8:-8} 8" stroke="#140C06" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="2" rx="5" ry="3" fill="#1A100A"/></g>`;
 fr.innerHTML=`<svg width="${W}" height="${H}" aria-hidden="true"><defs><linearGradient id="rockF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E2015"/><stop offset=".5" stop-color="#1C130C"/><stop offset="1" stop-color="#120C08"/></linearGradient><clipPath id="rockC"><path d="${all}"/></clipPath></defs>
  <path d="${all}" transform="translate(0 4)" fill="#000" opacity=".45" filter="url(#rough)"/>
  <path d="${all}" fill="url(#rockF)" filter="url(#rough)"/>
  <g clip-path="url(#rockC)">${Array.from({length:40},()=>`<ellipse cx="${(r()*W).toFixed(0)}" cy="${(r()<.5?r()*(lin+60):r()<.5?floor+r()*60:lin+r()*(floor-lin)).toFixed(0)}" rx="${(6+r()*22).toFixed(0)}" ry="${(4+r()*12).toFixed(0)}" fill="${r()<.5?'#5A3E28':'#0A0604'}" opacity="${(.25+r()*.3).toFixed(2)}"/>`).join('')}<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".6"/><g fill="none" stroke="#070402" stroke-width="1.4" opacity=".7">${cracks}</g></g>
  ${stick(T1,true)}${stick(T2,false)}</svg>
  <svg id="frameLit" width="${W}" height="${H}" aria-hidden="true"><defs><radialGradient id="litG"><stop offset="0" stop-color="rgb(255,176,96)" stop-opacity=".75"/><stop offset=".5" stop-color="rgb(255,150,70)" stop-opacity=".16"/><stop offset="1" stop-color="rgb(255,150,70)" stop-opacity="0"/></radialGradient></defs>
  <g clip-path="url(#rockC)"><circle cx="${T1[0]}" cy="${T1[1]}" r="210" fill="url(#litG)"/><circle cx="${T2[0]}" cy="${T2[1]}" r="190" fill="url(#litG)"/></g>
  <g clip-path="url(#rockC)"><path d="${all}" fill="none" stroke="rgb(255,160,80)" stroke-width="7" opacity=".22" filter="url(#rough)"/></g><path d="${all}" fill="none" stroke="rgb(255,190,120)" stroke-width="1.8" opacity=".8" filter="url(#rough)"/></svg>`;
 LT.lit=$('#frameLit');
 [T1,T2].forEach(([x,y])=>{const fl=document.createElement('div');fl.className='fl';fl.style.left=x+'px';fl.style.top=(y+2)+'px';fl.innerHTML='<i></i><i></i><i></i><b></b><b></b>';fr.appendChild(fl);LT.flames.push(fl);
  const g=document.createElement('div');g.className='glowT';g.style.left=(x-o)+'px';g.style.top=(y-o-14)+'px';app.appendChild(g);LT.glows.push(g)})}
let ltLast=0;
function lightLoop(ts){
 /* a scene hidden behind the book, the map or an event page stands still: no light flicker, no parallax, CSS loops paused */
 const cov=!!document.querySelector('#rewardOv.on,#mapOv.on,#evOv.on');if(cov!==LT.covered){LT.covered=cov;app.classList.toggle('covered',cov)}
 if(cov){ltLast=ts;requestAnimationFrame(lightLoop);return}
 const t=ts/1000,dt=Math.min(.05,Math.max(0,(ts-ltLast)/1000));ltLast=ts;LT.flare*=Math.pow(.035,dt);
 const n=(k)=>.8+.08*Math.sin(t*7.3+k)+.06*Math.sin(t*12.7+k*2.1)+.05*Math.sin(t*21.9+k*3.7)*Math.sin(t*1.3+k);
 const add=LT.base+LT.flare,I0=n(0)+add,I1=n(2.4)+add;
 LT.glows.forEach((g,i)=>{if(g===LT.sun){g.style.opacity=Math.min(1,.55+.12*Math.sin(t*.35)+LT.flare*.35+LT.base*.4).toFixed(3);g.style.transform=`rotate(${(Math.sin(t*.12)*3).toFixed(2)}deg)`;return}const I=i?I1:I0;g.style.opacity=Math.min(1,.62*I).toFixed(3);g.style.transform=`scale(${(.9+.12*I).toFixed(3)})`});
 if(LT.lit)LT.lit.style.opacity=Math.min(1,.25+.6*(I0+I1)/2).toFixed(3);
 (LT.scenes||[]).forEach(el=>{el.style.opacity=Math.min(1,.3+.55*I0).toFixed(3)});
 LT.flames.forEach((fl,i)=>{fl.style.transform=`scale(${(1+LT.flare*.45+LT.base*.5+(i?I1:I0)*.06).toFixed(3)})`});
 LT.gx+=(LT.tx-LT.gx)*Math.min(1,dt*3);LT.gy+=(LT.ty-LT.gy)*Math.min(1,dt*3);
 const z=1+LT.zoom*.07;
 if(!LT.reduce){const ox=Math.sin(t*.21)*.6+LT.gx,oy=Math.sin(t*.16+1.3)*.5+LT.gy;
  $('#frame').style.transform=`translate3d(${(ox*5).toFixed(2)}px,${(oy*3).toFixed(2)}px,0) scale(${(1+LT.zoom*.1).toFixed(4)})`;
  $('#enemies').style.transform=`translate3d(${(ox*1.6).toFixed(2)}px,${oy.toFixed(2)}px,0) scale(${z.toFixed(4)})`;
  $('#wall').style.transform=`translate3d(${(-ox*2.6).toFixed(2)}px,${(-oy*1.6).toFixed(2)}px,0) scale(${(1.03+LT.zoom*.04).toFixed(4)})`}
 else $('#enemies').style.transform=LT.zoom?`scale(${z.toFixed(4)})`:'';
 requestAnimationFrame(lightLoop)}
requestAnimationFrame(lightLoop);
window.addEventListener('deviceorientation',e=>{if(e.gamma==null)return;LT.tx=Math.max(-1,Math.min(1,e.gamma/25))*.9;LT.ty=Math.max(-1,Math.min(1,((e.beta||45)-45)/25))*.6});
let frameT=null;
window.addEventListener('resize',()=>{clearTimeout(frameT);frameT=setTimeout(()=>{if(W.S){buildWall(W.S.act);buildFrame();placeTally()}},150)});
function tween(key,to,ms){if(TURBO){LT[key]=to;return Promise.resolve()}return new Promise(res=>{const from=LT[key],t0=performance.now(),Dm=Math.max(1,ms*SPEED);const step=t=>{const k=Math.min(1,(t-t0)/Dm);LT[key]=from+(to-from)*(1-Math.pow(1-k,3));k<1?requestAnimationFrame(step):res()};requestAnimationFrame(step)})}
const tierOf=n=>n>=20?3:n>=12?2:n>=6?1:0;
const PENTA=[1,9/8,5/4,3/2,5/3,2,9/4,5/2,3,10/3,4,9/2];
sfx.note=k=>{const f=392*PENTA[Math.max(0,Math.min(PENTA.length-1,k-1))];tone(f,f,.34,.06,'triangle');tone(f*2,f*2,.2,.022)};
sfx.chord=()=>{[392,494,587,784,988].forEach((f,i)=>setTimeout(()=>tone(f,f,1.5-i*.14,.05,'triangle'),i*85))};
sfx.boom=()=>{tone(105,34,.75,.36);noise(.55,'lowpass',320,.22)};
sfx.tick=k=>tone(1200+k*30,1200+k*30,.035,.025,'triangle');
sfx.shatter=()=>{noise(.45,'highpass',2600,.12);noise(.35,'bandpass',800,.2);setTimeout(()=>noise(.3,'bandpass',1400,.1),90)};
sfx.page=()=>SND.fx('page',{g:.9,gap:.08})||noise(.22,'bandpass',2600,.08);
function sparks(x,y,n,o){o=o||{};const ps=[];for(let i=0;i<n;i++){const s=document.createElement('div');s.className='spark';s.style.left=x+'px';s.style.top=y+'px';if(o.color){s.style.background=o.color;s.style.boxShadow=`0 0 8px 2px ${o.color}`}
 const a=o.up?rnd(-Math.PI*.9,-Math.PI*.1):rnd(0,Math.PI*2),dist=rnd(30,o.far||110),z=rnd(.5,1.4);fx.appendChild(s);
 ps.push(anim(s,[{transform:`translate(0,0) scale(${z})`,opacity:1},{transform:`translate(${Math.cos(a)*dist}px,${Math.sin(a)*dist+(o.up?0:20)}px) scale(.2)`,opacity:0}],{duration:rnd(500,950),easing:'cubic-bezier(.2,.7,.3,1)'}).then(()=>s.remove()))}return Promise.all(ps)}
function whiteFlash(k){return anim($('#whiteflash'),[{opacity:0},{opacity:k||.8,offset:.15},{opacity:0}],{duration:520})}
function goldArc(a,b,ms){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','arc');s.setAttribute('width',1);s.setAttribute('height',1);s.style.cssText='position:absolute;left:0;top:0;overflow:visible';
 const mx=(a.x+b.x)/2,my=Math.min(a.y,b.y)-40-Math.abs(a.x-b.x)*.15,d=`M${a.x} ${a.y}Q${mx} ${my} ${b.x} ${b.y}`;
 s.innerHTML=`<path d="${d}" fill="none" stroke="rgba(241,213,138,.35)" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#FFF1C4" stroke-width="2.4" stroke-linecap="round" style="filter:drop-shadow(0 0 4px #F1D58A)"/>`;fx.appendChild(s);
 const ps=[...s.querySelectorAll('path')],L=ps[1].getTotalLength();ps.forEach(p=>{p.style.strokeDasharray=L;p.style.strokeDashoffset=L});sfx.coin();
 const go=Promise.all(ps.map(p=>anim(p,[{strokeDashoffset:L,opacity:1},{strokeDashoffset:0,opacity:1,offset:.55},{strokeDashoffset:-L*.98,opacity:.2}],{duration:(ms||300)*1.8,easing:'ease-in-out'}))).then(()=>s.remove());
 return wait((ms||300)*.9).then(()=>{sparks(b.x,b.y,6);return go&&null})}
const roman=n=>{let s='';for(const [v,r] of [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){s+=r;n-=v}return s};
function placeTally(){}
function renderTally(){if(!W.S)return;const t=$('#tally'),k=W.S.combo;t.classList.toggle('on',k>0&&!W.S.over);if(!k)return;
 t.querySelector('.med').textContent=roman(k);t.style.setProperty('--g',Math.min(1,k/6).toFixed(2));const T=W.S.tot;
 t.querySelector('.sub').innerHTML=(T.dmg?`<span>${ic('sword','#FF9A7A',2.6,12)}${T.dmg}</span>`:'')+(T.ins?`<span>${ic('eye','#A9D2F5',2.6,12)}${T.ins}</span>`:'')+(T.grd?`<span>${ic('shield','#9FD8B4',2.6,12)}${T.grd}</span>`:'')}
function escalate(){const k=W.S.combo;LT.base=Math.min(.42,(k-1)*.07);sfx.note(k);const p=stage();sparks(p.x,p.y,2+k*3,{up:1,far:70+k*12});
 renderTally();pulse($('#tally .med'))}
async function featureOpen(o){const a=R(app),cx=a.w/2,cy=R($('#enemies')).cy;const lay=document.createElement('div');lay.className='feat';
 lay.innerHTML=`<div class="fdim"></div><div class="rays" style="left:${cx}px;top:${cy}px;--rc:${o.rc||'255,236,180'}"></div><div class="fpre" style="top:${cy-178}px">${o.pre||''}</div><div class="ftitle" style="top:${cy-150}px">${o.title}</div><div class="bar2 t"></div><div class="bar2 b"></div>`;fx.appendChild(lay);
 const q=s=>lay.querySelector(s);sfx.swish();
 anim(q('.fdim'),[{opacity:0},{opacity:1}],{duration:420});anim(q('.bar2.t'),[{transform:'translateY(-100%)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});anim(q('.bar2.b'),[{transform:'translateY(100%)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
 tween('zoom',1,900);
 if(o.fuse){const mk2=id=>{const el=document.createElement('div');el.className='mini glow';el.innerHTML=miniHTML({id,uid:0});el.style.transition='none';fx.appendChild(el);return el};
  const A=mk2(o.fuse[0]),B=mk2(o.fuse[1]),y=cy-83,T=(x,r,s)=>`translate(${x-59}px,${y}px) rotate(${r}deg) scale(${s})`;
  await Promise.all([anim(A,[{transform:T(-70,-18,1.25),offset:0},{transform:T(cx-80,-8,1.3),offset:.3},{transform:T(cx-46,-4,1.32),offset:.85},{transform:T(cx,0,.9),opacity:1,offset:1}],{duration:1150,easing:'linear'}),
   anim(B,[{transform:T(a.w+70,18,1.25),offset:0},{transform:T(cx+80,8,1.3),offset:.3},{transform:T(cx+46,4,1.32),offset:.85},{transform:T(cx,0,.9),opacity:1,offset:1}],{duration:1150,easing:'linear'})]);
  A.remove();B.remove()}
 else await wait(350);
 /* the fuse: flash, shockwave, rays, chord */
 sfx.chord();sfx.boom();vib([30,40,30,40,80]);flare(1.3);whiteFlash(1);
 const ring=document.createElement('div');ring.className='ring';ring.style.left=cx+'px';ring.style.top=cy+'px';lay.appendChild(ring);
 anim(ring,[{transform:'scale(.2)',opacity:1},{transform:'scale(2.8)',opacity:0}],{duration:800,easing:'cubic-bezier(.2,.8,.3,1)'}).then(()=>ring.remove());
 sparks(cx,cy,44,{far:190});
 anim(q('.rays'),[{opacity:0,transform:'rotate(0) scale(.6)'},{opacity:1,transform:'rotate(25deg) scale(1)'}],{duration:900,easing:'ease-out'});
 q('.rays').animate([{transform:'rotate(25deg)'},{transform:'rotate(385deg)'}],{duration:24000,iterations:Infinity,composite:'add'});
 anim(q('.ftitle'),[{opacity:0,letterSpacing:'22px',transform:'translateY(12px)'},{opacity:1,letterSpacing:'3px',transform:'none'}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'});
 anim(q('.fpre'),[{opacity:0},{opacity:1}],{duration:500,delay:200});
 await wait(650);
 return{x:cx,y:cy,async close(){tween('zoom',0,600);await Promise.all([anim(q('.ftitle'),[{opacity:1},{opacity:0,transform:'translateY(-14px)'}],{duration:380}),anim(q('.fpre'),[{opacity:1},{opacity:0}],{duration:300}),
  anim(q('.rays'),[{opacity:1},{opacity:0}],{duration:500}),anim(q('.fdim'),[{opacity:1},{opacity:0}],{duration:500}),
  anim(q('.bar2.t'),[{transform:'none'},{transform:'translateY(-100%)'}],{duration:500}),anim(q('.bar2.b'),[{transform:'none'},{transform:'translateY(100%)'}],{duration:500})]);lay.remove()}}}
const MPS=[];
for(let k=1;k<=5;k++)MPS.push(`.mg${k} .L${k} .ln{stroke-dasharray:100;animation:mpdraw calc(1s * var(--sp,1)) ease-out both}.mg${k} .L${k} .fi{animation:mpfade calc(.9s * var(--sp,1)) ease-out both}.mg${k} .L${k} .br{animation:mpdrop calc(.34s * var(--sp,1)) cubic-bezier(.3,1.4,.5,1) both;animation-delay:calc(var(--d) * var(--sp,1))}.mg${k} .L${k}.fr{animation:mpframe calc(.8s * var(--sp,1)) cubic-bezier(.2,.8,.2,1) both}`);
document.head.insertAdjacentHTML('beforeend',`<style>${MPS.join('')}</style>`);
const mpAct=()=>W.S&&MP[W.S.act]?W.S.act:'meso';
function mpSVG(act,k,grow){return `<svg class="mpsvg${grow?' mg'+grow:''}" viewBox="0 0 160 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${MP[act].draw(k)}</svg>`}
function mpSound(act,k){if(k===5)return;if(k<=2&&act!=='meso'){for(let i=0;i<4;i++)setTimeout(()=>noise(.16,'highpass',3200,.05),i*160)}else if(act==='meso'&&k<=2){for(let i=0;i<6;i++)setTimeout(()=>tone(1400+rnd(-200,200),900,.06,.03,'triangle'),i*70)}else if(k===3)noise(.7,'lowpass',900,.12);else sfx.chime();setTimeout(()=>sfx.note(k+1),120)}
async function mpGrow(w,to){const act=mpAct(),A=MP[act],chip=document.querySelector(`.work[data-work="${w.c.uid}"]`),cr=chip?R(chip):stage();
 const en=R($('#enemies')),cx=R(app).w/2,fin=to>=5;let fm=null;if(fin)fm=await featureOpen({title:'Masterpiece',pre:A.name+' · '+A.medium});
 const cy=fin?en.y+en.h*.45+60:en.y+en.h*.45;
 const el=document.createElement('div');el.className='mpstage'+(fin?' fin':'');el.style.left=cx+'px';el.style.top=cy+'px';el.style.setProperty('--sp',SPEED);
 el.innerHTML=`<div class="mpwin">${mpSVG(act,Math.max(1,to-1),to===1?1:0)}</div><div class="mpcap">${A.name} · ${A.stages[to-1]}${fin?'':' · '+to+' / 5'}</div>`;fx.appendChild(el);
 const from=`translate(${cr.cx-cx}px,${cr.cy-cy}px) scale(.16)`;
 await anim(el,[{transform:from,opacity:.4},{transform:'none',opacity:1}],{duration:280,easing:'cubic-bezier(.2,.8,.2,1)'});
 if(to>1)el.querySelector('.mpwin').innerHTML=mpSVG(act,to,to);mpSound(act,to);
 await wait(fin?1100:950);
 if(fin){const r=R(el);sparks(r.cx,r.cy,30,{far:170});flare(1);vib([30,40,80]);await wait(900);await fm.close()}else await wait(150);
 const c2=document.querySelector(`.work[data-work="${w.c.uid}"]`),r2=c2?R(c2):cr;
 await anim(el,[{transform:'none',opacity:1},{transform:`translate(${r2.cx-cx}px,${r2.cy-cy}px) scale(.16)`,opacity:.3}],{duration:300,easing:'cubic-bezier(.6,0,.4,1)'});el.remove();
 renderTable();const c3=document.querySelector(`.work[data-work="${w.c.uid}"]`);if(c3){c3.classList.remove('tick');void c3.offsetWidth;c3.classList.add('tick')}}
function showMp(w){const act=mpAct(),A=MP[act],z=$('#zoom'),wr=$('#zoomWrap'),W=Math.min(app.clientWidth-40,380);
 wr.style.cssText=`width:${W}px;height:${W*110/160}px`;wr.innerHTML=`<div class="mpwin big">${mpSVG(act,w.n,0)}</div>`;
 $('#zoomBtns').innerHTML='<button class="btn quiet" id="zClose">Close</button>';$('#zClose').onclick=closeZoom;
 $('#zoomWhy').textContent=`${A.name}, ${A.medium}. Stage ${w.n} of 5: ${A.stages[w.n-1]}. ${fmtPlain(CARDS.masterpiece.text)} Now ${w.n} each.`;z.classList.add('on')}
async function crumble(e){const ok=e.overkill||0,K=ok>=12?2:ok>=5?1:0,sc=sceneEl(e),r=R(sc),cols=[4,5,7][K],rows=cols,tw=r.w/cols,th=r.h/rows,html=sc.innerHTML,v=1+K*.6;sc.style.visibility='hidden';const ts=[];
 if(K){whiteFlash(.45+K*.25);sfx.shatter();shake(app,6+K*4);flare(.6+K*.4);sparks(r.cx,r.cy,14+K*16,{color:'#D9B88F',far:120+K*60});if(K>1)popAt(r.cx,r.y+r.h*.15,'Overkill','gold')}
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const t=document.createElement('div');t.className='tile';t.style.cssText=`left:${r.x+i*tw}px;top:${r.y+j*th}px;width:${tw+.6}px;height:${th+.6}px`;t.innerHTML=`<div style="position:absolute;left:${-i*tw}px;top:${-j*th}px;width:${r.w}px;height:${r.h}px;--dim:${EART[e.def.skin||e.def.art].dim};--acc:${EART[e.def.skin||e.def.art].acc}">${html}</div>`;fx.appendChild(t);ts.push(t)}
 sfx.thud();setTimeout(sfx.thud,200);vib([40,30,70]);
 await Promise.all(ts.map(t=>anim(t,[{transform:'none',opacity:1},{transform:`translate(${rnd(-50,50)*v*(K?1.6:1)}px,${rnd(180,340)*(K?.9:1)+(K?rnd(-120,0):0)}px) rotate(${rnd(-80,80)*v}deg)`,opacity:0}],{duration:rnd(700,1050)*(K?1.15:1),delay:rnd(0,220),easing:'cubic-bezier(.5,0,.9,.6)'})));ts.forEach(t=>t.remove())}
async function dissolve(e){const sc=sceneEl(e),r=R(sc),cb=R($('#codexBtn')),W=CX[e.def.art].words;sfx.chime();setTimeout(sfx.chime,300);const ps=[];
 for(let k=0;k<10;k++){const s=document.createElement('span');s.className='word';s.textContent=W[k%W.length];const x=r.x+rnd(0,Math.max(10,r.w-80)),y=r.y+rnd(10,r.h-20);s.style.left=x+'px';s.style.top=y+'px';fx.appendChild(s);
  ps.push(anim(s,[{transform:'translate(0,0)',opacity:0},{transform:'translate(0,-12px)',opacity:1,offset:.3},{transform:`translate(${cb.cx-x}px,${cb.cy-y}px) scale(.35)`,opacity:0}],{duration:1300,delay:k*70,easing:'ease-in'}).then(()=>s.remove()))}
 anim(sc,[{filter:'none',opacity:1},{filter:'blur(7px) sepia(1)',opacity:0}],{duration:1200,easing:'ease-in'});await Promise.all(ps);pulse($('#codexBtn'))}
function fmt(t,live,up){return t.replace(/\[([DGIdgi]):(\d+)\]/g,(m,k,n)=>{const K=k.toUpperCase(),map=KC[K];const b=(live&&k===K&&W.P&&W.P.hum[map[3]]>=3?2:0)+(up&&k===K?UPV[K]:0);
  return `<span class="kw${b?' up':''}" style="color:${map[1]}">${ic(map[0],map[1])}${+n+b} ${map[2]}</span>`}).replace(/(\d+) Doubt/g,(m,n)=>`<span class="kw" style="color:#5B4A86">${ic('doubt','#5B4A86')}${n} Doubt</span>`)}
const fmtPlain=t=>t.replace(/\[[a-zA-Z]:(\d+)\]/g,(m,n)=>n).replace(/<[^>]+>/g,'').replace(/\[([DGIdgi]):(\d+)\]/g,'$2');
function summary(d,up){const out=[];if(d.up)up=false;
 d.text.replace(/\[([DGIdgi]):(\d+)\]/g,(m,k,n)=>{const K=k.toUpperCase(),map=KC[K];const b=(k===K&&W.P&&W.P.hum[map[3]]>=3?2:0)+(up&&k===K?UPV[K]:0);if(out.length<2)out.push(`<span class="ef" style="color:${map[1]}">${ic(map[0],map[1])}${+n+b}</span>`)});
 const dm=d.text.match(/(\d+) Doubt/);if(dm&&out.length<2&&d.type!=='Work')out.push(`<span class="ef" style="color:#5B4A86">${ic('doubt','#5B4A86')}${dm[1]}</span>`);
 if(d.chain&&out.length<2)out.push(`<span class="ef" style="color:#8A6A2A">${ic('link','#8A6A2A',2)}</span>`);
 if(d.tag&&out.length<2)out.push(`<span class="ef t">${d.tag}</span>`);
 return out.join('')}
// ink a card would give under today's rules; null when it cannot be inked
function inkOf(d){if(d.ink===null||d.ink===undefined)return null;if(d.type==='Curse'&&!d.clear&&!W.R.curseInk)return null;if(d.rar==='Starter'){if(W.R.starterInk===null)return null;return d.ink*W.R.starterInk}return d.ink}
const inkLabel=v=>'+'+(v%1?(Math.floor(v)||'')+'½':v);
const DROP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z" fill="currentColor"/></svg>';
// what inking a card gives, as panel lines: ink every turn with the per-turn total before and after, and the When inked effect (v2.7)
function inkInfoHTML(c){const d=D(c),v=inkOf(d),ib=inkBlock(c);
 if(v===null)return `<div class="ipl no">${d.type==='Curse'?'Curses cannot be inked.':'This card cannot be inked.'}</div>`;
 if(ib)return `<div class="ipl no">${ib}</div>`;
 const sum=W.P.inkwell.reduce((a,x)=>a+W.inkValue(x),0),lab=x=>{const t=Math.min(10,W.R.baseInk+x);return Math.floor(t)+(t<10&&x%1?'½':'')};
 const main=d.clear?'<b>Ink it to clear it away</b> (adds no ink)':`<b>${DROP}Ink it: ${inkLabel(v)} ink every turn</b><span class="ipt">ink per turn ${lab(sum)} → ${lab(sum+v)}</span>`;
 return `<div class="ipl">${main}</div>${d.marg?`<div class="ipl mg"><b>✦ When inked:</b> ${fmtPlain(d.marg)}</div>`:''}`}
function inkBanner(c){let b=$('#inkBanner');if(!b){b=document.createElement('div');b.id='inkBanner';app.appendChild(b)}
 $('#inkinfo').classList.toggle('bn',!!c);if(!c){b.classList.remove('on');return}
 b.innerHTML=inkInfoHTML(c)+'<div class="ipf">Release to ink</div>';const st=$('#strip').getBoundingClientRect(),ar=app.getBoundingClientRect();b.style.bottom=(ar.bottom-st.top+10)+'px';b.classList.add('on')}
function quillCoin(d,cls){const v=inkOf(d);if(v===null)return `<div class="coin ${cls} no">${QUILL('#8A7A60')}</div>`;return `<div class="coin ${cls}">${QUILL(d.marg?'#FFE9A8':'#F1D58A')}${v&&(cls.includes('mquill')||cls==='q')?`<i class="iv${d.marg?' mg':''}">${DROP}${inkLabel(v)}${d.marg?'<s>✦</s>':''}</i>`:''}</div>`}
// what inking this card would give, shown beside the inkwell while the card is dragged
function inkPreview(c){const d=D(c),v=inkOf(d),ib=inkBlock(c);
 if(v===null)return `<b>Ink</b><span>${d.type==='Curse'?'Curses cannot be inked.':'This card cannot be inked.'}</span>`;
 if(ib)return `<b>Ink</b><span>${ib}</span>`;
 const what=d.clear?'Clears it away (no ink)':`${inkLabel(v)} ink every turn`;
 return `<b>Ink it: ${what}</b>${d.marg?`<span class="pm">✦ When inked: ${fmtPlain(d.marg)}</span>`:`<span>From your next turn on.</span>`}`}
const inkRaw=()=>W.R.baseInk+W.P.inkwell.reduce((s,c)=>s+W.inkValue(c),0);
const inkRuleText=()=>`Base ${W.R.baseInk}, cap 10.${W.R.starterInk!==null&&W.R.starterInk<1?' Starter cards give ½ ink: two make 1.':''}${W.R.curseInk?'':' Curses cannot be inked (Sand can).'}`;
function miniHTML(c){const d=D(c),k=W.S?costOf(c):d.cost;const cc=k===null?'-':k;const cls=k===null||k===d.cost?'':k>d.cost?' up':' down';
 return `<div class="mb" style="--tc:${tcol(d)}"><div class="mg"><div class="mp${d.type==='Curse'?' curse':''}"><div class="mart"><div>${cardArt(c.id,true)}<i class="tint"></i></div></div><div class="mname">${d.name}${c.up?'<b class="upm">+</b>':''}</div><div class="mband">${ic(TYPEI[d.type],'#F8F0DE',2.2)}<span>${d.type}</span></div><div class="msum">${summary(d,c.up)}</div></div></div><i class="gem"></i>
 <div class="coin mcost${cls}">${cc}</div>${quillCoin(d,'mquill')}</div>`}
function fullHTML(id,up){const fake={id,up:!!up},d=D(fake);const k=W.S&&W.P?costOf(fake):d.cost;
 const gl=[];const all=d.text+(d.marg||'');for(const w of ['Doubt','Revealed','Faith','Work','Consume','Requires'])if(all.includes(w)||d.type===w)gl.push(GLOSS[w]);if(/\[[gG]:|Guard/.test(all))gl.push(GLOSS.Guard);if(/\[[iI]:|Insight/.test(all))gl.push(GLOSS.Insight);if(/humour|Blood|Phlegm|Bile/.test(all))gl.push(GLOSS.humour);if(d.rar==='Starter'&&W.R.starterInk!==null&&W.R.starterInk<1)gl.push(GLOSS.starterInk);
 return `<div class="full" style="--tc:${tcol(d)}"><i class="gem"></i><div class="g"><div class="p"><div class="fh"><div class="coin c">${k===null?'-':k}</div><h3>${d.name}${up?'<b class="upm">+</b>':''}</h3>${quillCoin(d,'q')}</div>
 <div class="fart"><div>${cardArt(id)}<i class="tint"></i></div></div><div class="fband"><span>${ic(TYPEI[d.type],'#F8F0DE',2.2)}${d.type} · ${d.disc}</span><span>${d.rar}</span></div>
 <div class="ftext"><p>${fmt(d.text,true,up&&!CARDS[id].up)}</p>${d.marg?`<div class="mstrip"><div class="coin">${QUILL()}</div><span><b style="font-variant:small-caps">When inked:</b> ${fmt(d.marg,true)}</span></div>`:''}${gl.length?`<p class="gl">${gl.join(' ')}</p>`:''}</div>
 ${d.quote?`<p class="flav">“${d.quote[0]}” <span>· ${d.quote[1]}</span></p>`:''}</div></div></div>`}
function renderTop(){$('#hpN').textContent=`${W.P.hp} / ${W.P.max}`;$('#hpB').style.width=(W.P.hp/W.P.max*100)+'%';
 const g=$('#guardB');g.classList.toggle('on',W.P.guard>0);g.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/></svg><b>${W.P.guard}</b>`;g.setAttribute('aria-label',W.P.guard+' Guard');$('.hp').classList.toggle('guarded',W.P.guard>0);$('.hp').classList.toggle('low',W.P.hp<=W.P.max*.3);
 const f=$('#faithB');f.classList.toggle('on',W.P.faith>0);f.innerHTML=ic('flame','#F0BC5A',2.2,14)+'Faith '+W.P.faith;
 const n=$('#numbB');n.classList.toggle('on',!!W.P.numb);n.innerHTML=ic('snow','#BFE3F5',2,14)+'Numb'+(W.P.numb>1?' '+W.P.numb:'');
 $('#turnLbl').textContent=W.S.turn?'Turn '+W.S.turn:''}
/* the Spotlight (Act III, v5.4): the beam swings from a high window above the left of the screen to the enemy in the light; with no one in it, it rests on the floor beside the lone enemy */
function spotBeam(){const b=$('#cbBeam');if(!b||!W.S||!W.S.spotOn)return;const box=$('#enemies'),bx=R(box);if(!bx.w)return;const ox=bx.w*.18,oy=-bx.y-40;let t=W.ES.find(e=>W.lit(e)),x;
 if(t){const r=R(sceneEl(t)||foeEl(t));x=r.cx-bx.x}else{const l=live()[0];if(!l){b.style.opacity=0;return}const r=R(foeEl(l));x=r.cx-bx.x+(r.cx-bx.x<bx.w/2?1:-1)*Math.min(r.w*.9,bx.w*.3)}
 b.style.opacity='';b.style.left=(ox-130)+'px';b.style.top=oy+'px';b.style.height=(bx.h*.62-oy)+'px';const a=-Math.atan2(x-ox,bx.h*.5-oy)*180/Math.PI;b.style.transform=`rotate(${a.toFixed(1)}deg)`}
function renderFoe(e){const el=foeEl(e);if(!el)return;aimPose(e,el);if(W.S.spotOn){el.classList.toggle('lit',W.lit(e));el.classList.toggle('unlit',!W.lit(e)&&!e.dead)}
 const vb=$('#e'+e.i+'vit'),mb=$('#e'+e.i+'mys');
 vb.querySelector('i').style.width=Math.max(0,e.vit/e.maxVit*100)+'%';vb.querySelector('span').innerHTML=ic('sword','#fff',2.2,11)+Math.max(0,e.vit)+' / '+e.maxVit;
 mb.querySelector('i').style.width=Math.min(100,e.mys/e.maxMys*100)+'%';mb.querySelector('span').innerHTML=ic('eye','#fff',2.2,11)+e.mys+' / '+e.maxMys;
 mb.classList.toggle('half',!!e.def.flood&&!e.warned);const rv=W.revealed(e);mb.classList.toggle('revealed',rv);mb.classList.toggle('revmark',!rv&&!e.dead&&W.R.revealMult>1&&!(e.def.flood&&!e.warned));
 const sc=sceneEl(e),gp=sc.querySelector('.goldP');if(gp){const p=Math.min(1,e.mys/e.maxMys),gl=sc.querySelector('.goldL');gp.style.strokeDashoffset=100-p*100;if(!gl.classList.contains('goldO'))gl.style.opacity=p>0?(.4+p*.6).toFixed(2):0}
 const dp=1-Math.max(0,e.vit)/e.maxVit;sc.querySelectorAll('.crack').forEach((c,i)=>{const f=Math.max(0,Math.min(1,(dp-i*.11)/.38));c.style.strokeDashoffset=100-f*100});
 const w=sc.querySelector('.water');if(w)w.style.transform=`translateY(${Math.max(-30,66-Math.min(e.level,12)*8)}px)`;
 const it=intentOf(e),ie=$('#e'+e.i+'int');
 let ico,bg,val='',lab=it.l;
 let kind;
 if(it.k==='atk'||it.k==='wave'){kind='atk';ico=ic(it.k==='wave'?'wave':'sword','#FFE2D6',2.4);val=atkValue(e,it)}
 else if(it.k==='guard'){kind='grd';ico=ic('shield','#DDF5E6',2.4);val=it.n}
 else if(it.k==='roar'||it.k==='esc'||it.k==='howl'){kind='buff';ico=ic('roar','#2A1C08',2.6)}
 else if(it.k==='lurk'){kind='grd';ico=ic('shield','#DDF5E6',2.4);val=it.n}
 else if(it.k==='heal'){kind='buff';ico=ic('heart','#2A1C08',2.4);val=it.n}
 else if(it.k==='dawn'){kind='debuff';ico=ic('snow','#EDE4FF',2.4)}
 else if(it.k==='bury'){kind='debuff';ico=ic('curse','#EDE4FF',2.4);val=it.n}
 else if(it.k==='obscure'){kind='obs';ico=ic('blot','#E8DDC8',2);val=it.n}
 else{kind='debuff';ico=ic(it.k==='pilfer'?'hand':'curse','#EDE4FF',2.4)}
 ie.dataset.kind=kind;
 ie.innerHTML=`<span class="ico">${ico}</span>${val!==''?`<b>${val}</b>`:''}<span class="lab">${lab}</span>${(hasCur('wedjat')||hasCur('camera')||(e.def.legible&&W.revealed(e)))&&!e.dead?`<span class="nx">then ${nextIntent(e).l}</span>`:''}`;
 ie.style.visibility=e.dead||W.S.over?'hidden':'visible';
 const ch=[];if(rv)ch.push(`<span class="chip revealed" data-tip="revealed">Revealed ×${W.R.revealMult}</span>`);if(e.guard>0)ch.push(`<span class="chip grd" data-tip="guard">${ic('shield','#9FD8B4',2.2,12)}${e.guard}</span>`);if(e.doubt>0)ch.push(`<span class="chip doubt" data-tip="doubt">${ic('doubt','#D9CFF0',2.2,12)}${e.doubt}</span>`);
 if(e.roar>0)ch.push(`<span class="chip" data-tip="roar">Roused +${e.roar}</span>`);if(e.esc>0)ch.push(`<span class="chip" data-tip="esc">Enraged +${e.esc}</span>`);if(e.def.half&&W.ES.length===1)ch.push('<span class="chip" data-tip="half">Halves damage</span>');if(e.def.gaze)ch.push('<span class="chip" data-tip="gaze">Gaze</span>');if(e.def.legible)ch.push('<span class="chip" data-tip="legible">Legible</span>');if(e.def.reflect)ch.push('<span class="chip" data-tip="reflect">Reflects 25%</span>');
 if(e.def.fire)ch.push(`<span class="chip fire${e.calm?'':' warn'}" data-tip="fire">${ic('flame2','#F7C27A',2,12)}Fire ${e.level}${e.calm?' · held':''}</span>`);if(e.def.liar)ch.push('<span class="chip" data-tip="liar">Liar</span>');
 if(W.S.spotOn&&!e.dead&&W.candleWhy&&!W.candleWhy(e.i))ch.push(`<button class="chip candle" data-candle="${e.i}" aria-label="Move the light here"><svg viewBox="0 0 10 14" width="9" height="13" aria-hidden="true"><path d="M5 1C6.6 3.4 7.4 5 7.4 6.4A2.4 2.4 0 0 1 2.6 6.4C2.6 5 3.4 3.4 5 1Z" fill="#E8A23A"/><rect x="3.6" y="8.6" width="2.8" height="4.6" fill="#F2E6CC"/></svg>Light</button>`);
 if(e.def.merc&&!e.dead)ch.push(W.canBribe(e)?`<button class="chip bribe" data-bribe="${e.i}">Pay ${ducIc(e.def.merc)}</button>`:'<span class="chip" data-tip="merc">Mercenary</span>');
 if(e.def.flood)ch.push(`<span class="chip water" data-tip="flood">${ic('wave','#A9D2F5',2,12)}Water ${e.level}${e.warned?' · held':''}</span>`);if(e.risen)ch.push('<span class="chip" data-tip="risen">Risen</span>');if(e.def.stone)ch.push('<span class="chip" data-tip="stone">Stone</span>');if(e.def.clock)ch.push(`<span class="chip${(e.hours||0)>=9?' warn':''}" data-tip="clock">Hour ${(e.hours||0)+1} of ${e.def.clock}</span>`);
 if(e.dead)ch.length=0,ch.push(`<span class="chip">${e.path==='force'?'By force':e.path==='bribed'?'Paid off':'Understood'}</span>`);
 $('#e'+e.i+'chips').innerHTML=ch.join('');
 el.classList.toggle('tgt',!e.dead&&!W.S.over&&e===tgt()&&live().length>1)}
/* the Musketeers (v5.7): while the musket is aimed (the next move is the volley) the figure shows the frame's aiming pose */
function aimPose(e,el){const A=EART[e.def.skin||e.def.art];if(!A||!A.aim||!rasterAct())return;const im=el.querySelector('img.fgImg');if(!im)return;const it=!e.dead&&W.intentOf(e),u=it&&it.k==='atk'?A.aim:A.img;if(im.getAttribute('src')!==u){im.setAttribute('src',u);traceFoes()}}
function renderFoes(){W.ES.forEach(renderFoe);spotBeam();const T=tgt();$('#trait').textContent=T?(W.ES.length>1?T.def.name+': ':'')+T.def.trait:'';
 renderContract()}
/* contracts (v4.6, Louis: not on screen all the time): stated in the fight brief, then a wax seal under the menu button.
   Tap it for the goal and how it stands; the pause menu lists it too. When it breaks, the seal greys and says so once. */
const CT_BROKE=new WeakSet();
function contractNow(){return W.S&&W.S.run&&W.S.node&&W.S.node.contract||null}
function contractState(){const ct=contractNow();if(!ct)return null;const S=W.S,g=ct.goal;
 if(g==='understand'){const bad=W.ES.some(e=>e.dead&&e.path!=='understanding');return bad?{broken:1,t:'Broken: an enemy fell another way.'}:{t:'Holds so far.'}}
 if(g==='swift'){return S.turn>5?{broken:1,t:'Broken: turn 5 has passed.'}:{t:`Turn ${S.turn} of 5.`}}
 if(g==='nostrike'){return S.inkedStrike?{broken:1,t:'Broken: a Strike went into the inkwell.'}:{t:'Holds so far.'}}
 if(g==='masterpiece'){const w=W.P.works.find(x=>x.c.id==='masterpiece');return{t:w?`Masterpiece at stage ${w.n} of 3.`:'No Masterpiece in play yet.'}}
 return{t:''}}
function renderContract(){const cs=$('#ctSeal'),ct=contractNow();if(!cs)return;
 if(!ct){cs.style.display='none';return}
 const st=contractState(),txt=W.CONTRACT_GOALS[ct.goal];
 const tb=R($('#top')),ap=R(app);cs.style.top=(tb.y+tb.h-ap.y+4)+'px';if(!cs.firstChild)cs.innerHTML=`<svg viewBox="-12 -12 24 26" width="36" height="39" aria-hidden="true">${SEAL_IC}</svg>`;cs.style.display='';cs.classList.toggle('broken',!!st.broken);
 if(st.broken&&!CT_BROKE.has(W.S)){CT_BROKE.add(W.S);toast('Contract broken. '+txt+'.')}}
function flashInsight(e){const sc=sceneEl(e),gl=sc&&sc.querySelector('.goldO');if(!gl)return;clearTimeout(gl._t);gl.style.transition='opacity .25s';gl.style.opacity=1;
 gl._t=setTimeout(()=>{gl.style.transition='opacity 1.2s';gl.style.opacity=0},1500*SPEED)}
// a Work's effect on the table, readable on the dark chip: its numbers (with upgrade and humour bonus), else its short tag
const WKC={D:'#EE9A86',G:'#93D3AC',I:'#A5C8F0'};
function workFx(d,up){const out=[];d.text.replace(/\[([DGIdgi]):(\d+)\]/g,(m,k,n)=>{const K=k.toUpperCase(),map=KC[K];const b=(k===K&&W.P&&W.P.hum[map[3]]>=3?2:0)+(up&&k===K?UPV[K]:0);if(out.length<2)out.push(`<i style="color:${WKC[K]}">${ic(map[0],WKC[K],2.2)}${+n+b}</i>`)});
 if(d.tick&&!out.length&&/Doubt/.test(d.text))out.push(`<i style="color:#C3B4EE">${ic('doubt','#C3B4EE',2.2)}1</i>`);
 if(!out.length&&d.tag)out.push(`<i class="t">${d.tag}</i>`);return out.join('')}
function renderTable(){const used=[...W.S.draw,...W.S.hand,...W.S.disc,...W.P.inkwell].some(c=>D(c).disc==='Physicians')||W.P.hum.some(h=>h);
 let h='';if(W.P.works.length)h+=`<div class="works">${W.P.works.map(w=>w.c.id==='masterpiece'?`<button class="work mpw${w.n>=5?' done':''}" data-work="${w.c.uid}"><span class="mpthumb">${mpSVG(mpAct(),w.n,0)}</span><span>${D(w.c).name}</span><b class="n">${w.n>=5?'★':w.n+'/5'}</b></button>`:`<button class="work wk" data-work="${w.c.uid}" style="--tc:${tcol(D(w.c))}" aria-label="${D(w.c).name}: tap to read"><span class="wthumb">${cardArt(w.c.id,true)}</span><span class="wtx"><span class="wnm">${D(w.c).name}${w.c.up?'<b class="upm">+</b>':''}</span><span class="wfx">${workFx(D(w.c),w.c.up)}</span></span></button>`).join('')}</div>`;
 if(used)h+=`<div class="humours">${W.P.hum.map((v,i)=>`<div class="vial${v>=5?' ex':v>=3?' on':''}" title="${HUM[i][2]}"><span style="color:${HUM[i][1]};font-weight:600">${HUM[i][0].split(' ').map(w=>w[0]).join('')}</span><span class="pips">${[0,1,2,3,4].map(j=>`<b style="${j<v?'background:'+HUM[i][1]:''}"></b>`).join('')}</span></div>`).join('')}</div>`;
 $('#table').innerHTML=h}
function renderInk(){$('#inkN').textContent=W.P.ink;const hf=income()<10&&inkRaw()%1?'½':'';$('#inkSub').innerHTML=`+${income()}${hf?'<small class="inkhalf">½</small>':''} per turn · ${W.P.inkActions>0?(W.P.inkActions>1?W.P.inkActions+' ink actions':'ink ready'):'inked'}`;$('#inkwell').classList.toggle('ready',W.P.inkActions>0&&!W.S.busy&&!W.S.over&&W.S.hand.some(canInk))}
function renderPiles(){$('#drawN').textContent=W.S.draw.length;$('#discN').textContent=W.S.disc.length}
function renderPick(){$('#pickBar').textContent=W.S.picking?W.S.picking.prompt:'';$('#pickBar').classList.toggle('on',!!W.S.picking)}
function renderHand(){W.S.hand.forEach(c=>{if(!c.el)return;c.el.innerHTML=miniHTML(c);c.el.classList.toggle('cheated',!!c.cheated)});layoutHand()}
function needOf(c){const ms=c.el&&c.el.querySelector('.msum');const w=ms&&ms.offsetWidth?ms.offsetLeft+ms.offsetWidth+3:0;return Math.max(54,w)}
// the card last looked at stays open in the fan (whole, slightly raised); sliding a finger sideways over the hand moves it (v2.5)
let handFocus=null;
function focusIdx(){const h=window.W.S.hand;const f=h.findIndex(c=>c.uid===handFocus);return f<0?h.length-1:f}
function setFocus(c){if(!c||handFocus===c.uid)return false;handFocus=c.uid;layoutHand();return true}
function layoutHand(){const W=handEl.clientWidth,n=window.W.S.hand.length,cw=118;const mid=(n-1)/2,rot=Math.min(1.6,8/Math.max(1,n));const f=focusIdx();
 const need=window.W.S.hand.slice(0,-1).map(needOf),sum=need.reduce((a,b)=>a+b,0),avail=W-cw-2;
 const k=sum>avail?Math.max(.8,(W-2)/(sum+cw)):1;/* tight hands shrink slightly instead of hiding effects */
 const fit=(W-2)/k-cw;let steps=sum>fit?need.map(v=>v*fit/sum):need.map(v=>Math.max(v,Math.min(90,v+(fit-sum)/need.length)));
 if(f<n-1&&n>1){const full=cw+4,others=steps.reduce((a,v,i)=>i===f?a:a+v,0),room=Math.max(0,fit-full),sc=others>room?room/Math.max(1,others):1;steps=steps.map((v,i)=>i===f?full:Math.max(16,v*sc))}
 const total=steps.reduce((a,b)=>a+b,0),start=(W-k*(cw+total))/2-cw*(1-k)/2;let acc=0;
 window.W.S.hand.forEach((c,i)=>{const el=c.el;if(!el)return;const a=(i-mid)*rot,x=start+acc;acc+=(steps[i]||0)*k;const y=6+((i-mid)/Math.max(1,mid))**2*7-(i===f&&n>1?8:0);el.style.transform=`translate(${x}px,${y}px) rotate(${i===f?0:a}deg)${k<1?` scale(${k.toFixed(3)})`:''}`;el.style.zIndex=i===f?n+2:i+1;el.classList.toggle('focus',i===f);el.style.opacity=1;
  const p=canPlay(c);el.classList.toggle('can',p&&!window.W.S.busy);el.classList.toggle('cant',!p&&!window.W.S.picking&&D(c).cost!==null&&window.W.P.ink<costOf(c));el.classList.toggle('pick',!!window.W.S.picking)})}
function renderAll(){renderTop();renderFoes();renderTable();renderInk();renderPiles();renderPick();renderHand();
 $('#endBtn').disabled=W.S.busy||W.S.over||!!W.S.picking;$('#endBtn').textContent=W.S.busy&&!W.S.picking&&W.S.enemyPhase?'Enemies act':'End turn'}
let GDEFS=null;
const gdefs=()=>GDEFS||(GDEFS=document.querySelector('svg[width="0"] defs').innerHTML);
function svgURL(svg,w,h,filt){let o=svg.indexOf('>');const head=svg.slice(0,o).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'+(w?` width="${w}" height="${h}"`:''));
 const body=svg.slice(o+1,svg.lastIndexOf('</svg>'));const f=filt||'';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`${head}><defs>${gdefs()}${f}</defs>${f?'<g filter="url(#bk)">'+body+'</g>':body}</svg>`)}
function bakeFilter(acc,paint){const P=paint?`<feColorMatrix in="SourceGraphic" type="matrix" values=".86 0 0 0 .11  0 .86 0 0 .075  0 0 .86 0 .045  0 0 0 1 0" result="warm"/><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3" result="t"/><feDisplacementMap in="warm" in2="t" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="w"/><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#FFF4DE" result="l"><feDistantLight azimuth="235" elevation="38"/></feDiffuseLighting><feComponentTransfer in="l" result="l2"><feFuncR type="linear" slope=".55" intercept=".52"/><feFuncG type="linear" slope=".55" intercept=".5"/><feFuncB type="linear" slope=".5" intercept=".52"/></feComponentTransfer><feBlend in="w" in2="l2" mode="multiply" result="sh"/><feSpecularLighting in="b" surfaceScale="5" specularConstant=".55" specularExponent="16" lighting-color="#FFE6B8" result="sp"><feDistantLight azimuth="235" elevation="44"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feBlend in="sp2" in2="sh" mode="screen" result="lit"/><feComposite in="lit" in2="w" operator="in" result="ART"/>`:'<feOffset in="SourceGraphic" result="ART"/>';
 const ol=paint?'#5A3A1E':'#0A0604',gl=paint?'rgba(0,0,0,0)':acc;
 return `<filter id="bk" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">${P}<feMorphology in="SourceAlpha" operator="dilate" radius="${paint?.8:1.4}" result="d"/><feFlood flood-color="${ol}" flood-opacity="${paint?.55:1}"/><feComposite in2="d" operator="in" result="O"/><feGaussianBlur in="SourceAlpha" stdDeviation="7" result="gb"/><feFlood flood-color="${gl}" flood-opacity=".9"/><feComposite in2="gb" operator="in" result="G"/><feMerge><feMergeNode in="G"/><feMergeNode in="O"/><feMergeNode in="ART"/></feMerge></filter>`}
const BAKED={};
function bakedFg(art,egypt){const k=art+(egypt?'_p':'');if(!BAKED[k]){const A=EART[art];BAKED[k]=svgURL(A.fg,600,400,bakeFilter(A.acc,egypt))}return BAKED[k]}
/* acts whose enemies are painted figures on the act's own ground (no vignette box): Egypt and The Margins */
const rasterAct=()=>!!W.S&&(W.S.act==='egypt'||W.S.act==='margins'||W.S.act==='workshop'||W.S.act==='cabinet');
const pageAct=()=>!!W.S&&(W.S.act==='margins'||W.S.act==='workshop'||W.S.act==='cabinet');
/* the stage of a fight: the act's page table, keyed by the first enemy's family (v5.7: The Cabinet too) */
const pageOf=(act,a0)=>act==='workshop'?WS_PAGES[WS_PAGE_OF[a0]]||WS_PAGES.piazza:act==='cabinet'?CB_PAGES[CB_PAGE_OF[a0]]||CB_PAGES.guardroom:MG_PAGES[MG_PAGE_OF[a0]]||MG_PAGES.rabbit;
const useRig=e=>rasterAct()&&!!EART[e.def.skin||e.def.art].rig,useRaster=e=>rasterAct()&&!!(EART[e.def.skin||e.def.art].rig||EART[e.def.skin||e.def.art].img);
function fgHTML(e){const A=EART[e.def.skin||e.def.art];if(useRig(e)){const d=-(e.i*1.3).toFixed(1);return `<div class="rig" style="--rw:${A.rig.w};--rh:${A.rig.h}">${A.rig.parts.map(p=>`<img class="rp ${p.c}" alt="" src="${p.src}" style="${p.o?`transform-origin:${p.o};`:''}animation-delay:${d}s">`).join('')}${traced(e)?goldO(A.rig.w,A.rig.h,'none',''):''}</div>`}
 const twin=W.ES.slice(0,e.i).some(x=>(x.def.skin||x.def.art)===(e.def.skin||e.def.art));
 const cls=`fgImg${A.img&&rasterAct()?' raster':''}${A.ph?' ph':''}${twin&&pageAct()?' twin':''}${A.wide&&W.ES.length===1&&pageAct()?' wide':''}`,ras=A.img&&rasterAct();
 return `<img class="${cls}" alt="" src="${ras?A.img:bakedFg(e.def.art,W.S.act==='egypt')}">${traced(e)?goldO(ras?0:600,ras?0:400,ras?'xMidYMax meet':'xMidYMid slice',cls):''}`}
/* Insight line (v3.4): figures without a hand-drawn gold line get one traced from their own outline.
   The image's alpha is read once into a small grid, dilated, and the largest shape's boundary is followed (Moore neighbourhood),
   simplified and smoothed. The path lives in the image's own coordinates, so it sits on the figure however the image is fitted. */
const traced=e=>rasterAct()&&!!EART[e.def.skin||e.def.art].trace;
const goldO=(w,h,par,cls)=>`<svg class="goldO goldL ${cls}" ${w?`viewBox="0 0 ${w} ${h}"`:''} preserveAspectRatio="${par}" style="opacity:0" aria-hidden="true"><path class="goldP" d="" pathLength="100" fill="none" stroke="#F1D58A" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" style="stroke-dasharray:100;stroke-dashoffset:100"/></svg>`;
const OUTL={};
function outlineSrc(e){const A=EART[e.def.skin||e.def.art];if(A.rig)return{key:'rig:'+(e.def.skin||e.def.art),srcs:A.rig.parts.map(p=>p.src),w:A.rig.w,h:A.rig.h};
 if(A.img&&rasterAct()){const im=A.aim&&sceneEl(e)&&sceneEl(e).querySelector('img.fgImg'),u=(im&&im.getAttribute('src'))||A.img;return{key:u,srcs:[u],...(A.tr||{})}}const u=bakedFg(e.def.art,W.S.act==='egypt');return{key:'baked:'+e.def.art+W.S.act,srcs:[u],w:600,h:400}}
function loadImg(src){return new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=no;i.src=src})}
async function outlineOf(o){if(OUTL[o.key])return OUTL[o.key];
 const P=(async()=>{const ims=await Promise.all(o.srcs.map(loadImg)),w=o.w||ims[0].naturalWidth,h=o.h||ims[0].naturalHeight;
  const G=o.G||150,k=G/Math.max(w,h),pad=6,gw=Math.ceil(w*k)+pad*2,gh=Math.ceil(h*k)+pad*2;
  const cv=document.createElement('canvas');cv.width=gw;cv.height=gh;const cx=cv.getContext('2d');ims.forEach(im=>cx.drawImage(im,pad,pad,w*k,h*k));
  const px=cx.getImageData(0,0,gw,gh).data,m=new Uint8Array(gw*gh);for(let i=0;i<gw*gh;i++)m[i]=px[i*4+3]>(o.a||100)?1:0;
  const r=o.r||2,dm=new Uint8Array(gw*gh);for(let y=pad-r;y<gh-pad+r;y++)for(let x=pad-r;x<gw-pad+r;x++){let on=0;for(let j=-r;j<=r&&!on;j++)for(let i=-r;i<=r;i++){if(i*i+j*j>r*r+1)continue;const xx=x+i,yy=y+j;if(xx>=0&&yy>=0&&xx<gw&&yy<gh&&m[yy*gw+xx]){on=1;break}}dm[y*gw+x]=on}
  // keep the largest shape
  const lab=new Int32Array(gw*gh);let best=0,bestN=0,id=0;for(let s0=0;s0<gw*gh;s0++){if(!dm[s0]||lab[s0])continue;id++;let n=0;const q=[s0];lab[s0]=id;while(q.length){const c=q.pop();n++;const x=c%gw,y=(c/gw)|0;for(const d of [c-1,c+1,c-gw,c+gw]){if(d<0||d>=gw*gh||(d===c-1&&x===0)||(d===c+1&&x===gw-1))continue;if(dm[d]&&!lab[d]){lab[d]=id;q.push(d)}}}if(n>bestN){bestN=n;best=id}}
  if(!best)return '';const on=(x,y)=>x>=0&&y>=0&&x<gw&&y<gh&&lab[y*gw+x]===best;
  // follow the boundary clockwise (screen coordinates)
  const DX=[1,1,0,-1,-1,-1,0,1],DY=[0,1,1,1,0,-1,-1,-1],dirOf=(dx,dy)=>DX.findIndex((v,i)=>v===dx&&DY[i]===dy);
  let s1=-1;for(let i=0;i<gw*gh;i++)if(lab[i]===best){s1=i;break}
  let x=s1%gw,y=(s1/gw)|0,b=4;const sx=x,sy=y,pts=[[x,y]];let guard=0;
  while(guard++<20000){let moved=false;for(let t=1;t<=8;t++){const d=(b+t)%8,nx=x+DX[d],ny=y+DY[d];if(on(nx,ny)){const pd=(b+t+7)%8,bx=x+DX[pd],by=y+DY[pd];x=nx;y=ny;b=dirOf(bx-x,by-y);moved=true;break}}
   if(!moved)break;if(x===sx&&y===sy&&pts.length>2)break;pts.push([x,y])}
  // simplify (Douglas-Peucker), then round the corners (Chaikin)
  const dp=(a,eps)=>{if(a.length<3)return a;const[x1,y1]=a[0],[x2,y2]=a[a.length-1],L=Math.hypot(x2-x1,y2-y1)||1;let mi=0,md=0;for(let i=1;i<a.length-1;i++){const d=Math.abs((x2-x1)*(y1-a[i][1])-(x1-a[i][0])*(y2-y1))/L;if(d>md){md=d;mi=i}}return md>eps?[...dp(a.slice(0,mi+1),eps).slice(0,-1),...dp(a.slice(mi),eps)]:[a[0],a[a.length-1]]};
  const half=pts.length>>1;let ring=[...dp(pts.slice(0,half+1),.75).slice(0,-1),...dp([...pts.slice(half),pts[0]],.75).slice(0,-1)];
  for(let it=0;it<2;it++){const o2=[];for(let i=0;i<ring.length;i++){const a=ring[i],c=ring[(i+1)%ring.length];o2.push([a[0]*.75+c[0]*.25,a[1]*.75+c[1]*.25],[a[0]*.25+c[0]*.75,a[1]*.25+c[1]*.75])}ring=o2}
  const f=v=>(v/k).toFixed(1);return{w,h,d:'M'+ring.map(([px2,py2])=>f(px2-pad+.5)+' '+f(py2-pad+.5)).join('L')+'Z'}})().catch(err=>{window.__wkDiag.outline++;const D=window.__wkDiag;if(D.errs.length<6)D.errs.push('outline: '+String(err&&err.message||err).slice(0,70));return null});
 OUTL[o.key]=P;return P}
function traceFoes(){W.ES.forEach(e=>{if(!traced(e))return;const sc=sceneEl(e),sv=sc&&sc.querySelector('.goldO');if(!sv)return;
 outlineOf(outlineSrc(e)).then(r=>{if(!r||!sv.isConnected)return;if(!sv.getAttribute('viewBox'))sv.setAttribute('viewBox',`0 0 ${r.w} ${r.h}`);const pa=sv.querySelector('path');pa.setAttribute('d',r.d);
  // a steady 2.6 px line whatever the figure's size (vector-effect would break the dash that draws the line)
  requestAnimationFrame(()=>{const b=sv.getBoundingClientRect(),cs=getComputedStyle(sv),bw=b.width-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0),bh=b.height-(parseFloat(cs.paddingTop)||0)-(parseFloat(cs.paddingBottom)||0),par=sv.getAttribute('preserveAspectRatio');
   const k=par==='none'?bw/r.w:par.includes('slice')?Math.max(bw/r.w,bh/r.h):Math.min(bw/r.w,bh/r.h);if(k>0)pa.setAttribute('stroke-width',(2.6/k).toFixed(2))})})})}
/* where a raster figure is actually drawn inside its image box (contain, bottom, padding 2% 6% 3%), in app coordinates */
function drawBox(e){const sc=sceneEl(e),im=sc&&sc.querySelector('img.fgImg'),A=EART[e.def.skin||e.def.art];if(!im||!A.far)return null;const r=R(im);if(!r.w)return null;
 const cw=r.w*.88,ch=r.h-r.w*.05,dw=Math.min(cw,ch*A.far),dh=dw/A.far;return{x:r.x+r.w*.06+(cw-dw)/2,y:r.y+r.h-r.w*.03-dh,w:dw,h:dh}}
/* the War Machine's idle smoke: three puffs rising in turn from its smoking gun */
function fitSmoke(){W.ES.forEach(e=>{const A=EART[e.def.skin||e.def.art];if(!A.smoke||!pageAct())return;const sc=sceneEl(e),fg=sc&&sc.querySelector('.fgL'),b=drawBox(e);if(!fg||!b)return;
 let w=fg.querySelector('.wisps');if(!w){w=document.createElement('div');w.className='wisps';w.innerHTML='<i></i><i></i><i></i>';fg.appendChild(w)}
 const f=R(fg);w.style.cssText=`left:${(b.x-f.x).toFixed(1)}px;top:${(b.y-f.y).toFixed(1)}px;width:${b.w.toFixed(1)}px;height:${b.h.toFixed(1)}px;--sx:${A.smoke[0]*100}%;--sy:${A.smoke[1]*100}%`})}
/* the War Machine fires: a jolt back, muzzle flashes along the rim, smoke rolling up from every gun */
async function cannonFire(e,it){const A=EART[e.def.skin||e.def.art],vg=foeEl(e).querySelector('.vig'),b=drawBox(e);if(!b){shake(app,9);return}
 const k=b.w/300,pts=A.guns.map(([u,v])=>({x:b.x+u*b.w,y:b.y+v*b.h}));
 await anim(vg,[{transform:'none'},{transform:'translateY(3px) scale(1.01)'}],{duration:180,easing:'ease-in'});
 sfx.cannon();anim(vg,[{transform:'translateY(3px) scale(1.01)'},{transform:'translateY(-7px) scale(.965)',offset:.12},{transform:'translateY(-2px) scale(.99)',offset:.45},{transform:'none'}],{duration:760,easing:'ease-out'});
 pts.forEach((p,i)=>setTimeout(()=>{
  const f=document.createElement('div');f.className='mflash';const s=52*k;f.style.cssText=`left:${p.x-s/2}px;top:${p.y-s/2}px;width:${s}px;height:${s}px`;fx.appendChild(f);
  anim(f,[{transform:'scale(.2)',opacity:1},{transform:'scale(1.35)',opacity:1,offset:.35},{transform:'scale(.6)',opacity:0}],{duration:220,easing:'ease-out'}).then(()=>f.remove());
  for(let j=0;j<3;j++){const q=document.createElement('div');q.className='puff';const z=(30+j*12)*k,dx=(p.x<b.x+b.w/2?-1:1)*(6+j*9)*k;q.style.cssText=`left:${p.x-z/2}px;top:${p.y-z/2}px;width:${z}px;height:${z}px`;fx.appendChild(q);
   anim(q,[{transform:'translate(0,0) scale(.35)',opacity:.9},{transform:`translate(${dx}px,${-60*k}px) scale(1.7)`,opacity:.65,offset:.35},{transform:`translate(${dx*1.8}px,${-160*k}px) scale(3)`,opacity:0}],{duration:2500+j*500,delay:50+j*110,easing:'ease-out'}).then(()=>q.remove())}
 },i*65));
 await wait(170);shake(app,10);vib([45,30,45]);await wait(330)}
function fitRigs(){W.ES.forEach(e=>{if(!useRig(e))return;const sc=sceneEl(e),rg=sc&&sc.querySelector('.rig');if(!rg)return;const A=EART[e.def.skin||e.def.art].rig,r=sc.getBoundingClientRect(),k=Math.min(r.width*.92/A.w,r.height*.95/A.h)*(EART[e.def.skin||e.def.art].scale||1);rg.style.width=(A.w*k)+'px';rg.style.height=(A.h*k)+'px'})}
async function sandDissolve(e){const sc=sceneEl(e),fr=R(sc),imgs=[...sc.querySelectorAll('.fgL img')];const W=Math.round(fr.w),H=Math.round(fr.h);
 const off=document.createElement('canvas');off.width=W;off.height=H;const oc=off.getContext('2d');
 imgs.forEach(im=>{const b=R(im),cs=getComputedStyle(im),pl=parseFloat(cs.paddingLeft)||0,pr=parseFloat(cs.paddingRight)||0,pt=parseFloat(cs.paddingTop)||0,pb=parseFloat(cs.paddingBottom)||0;const bw=b.w-pl-pr,bh=b.h-pt-pb,iw=im.naturalWidth,ih=im.naturalHeight;if(!iw)return;const k=Math.min(bw/iw,bh/ih),dw=iw*k,dh=ih*k;oc.drawImage(im,b.x-fr.x+pl+(bw-dw)/2,b.y-fr.y+pt+(bh-dh),dw,dh)});
 let px;try{px=oc.getImageData(0,0,W,H).data}catch(_){return crumble(e)}
 const P=[],st=2;for(let y=0;y<H;y+=st)for(let x=0;x<W;x+=st){const i=(y*W+x)*4;if(px[i+3]>90)P.push([x,y,px[i],px[i+1],px[i+2],x/W*520+Math.random()*260,40+Math.random()*130,-50+Math.random()*50])}
 const pad=140,CW=W+pad*2,CH=H+pad,cv=document.createElement('canvas');cv.width=CW;cv.height=CH;cv.style.cssText=`position:absolute;left:${fr.x-pad}px;top:${fr.y-pad}px;width:${CW}px;height:${CH}px;pointer-events:none;z-index:31`;fx.appendChild(cv);
 const ctx=cv.getContext('2d'),buf=ctx.createImageData(CW,CH),d=buf.data;sc.style.visibility='hidden';sfx.swish();setTimeout(sfx.swish,180);vib([20,30,20]);sparks(fr.cx,fr.y+fr.h*.8,14,{color:'#D9B88F',far:90});
 const t0=performance.now(),dur=1500;await new Promise(res=>{const step=now=>{const T=now-t0;d.fill(0);let alive=0;
  for(const p of P){const t=Math.max(0,(T-p[5])/900);if(t>=1)continue;alive++;const x=Math.round(p[0]+pad+p[6]*t+Math.sin(t*6+p[1]*.05)*6*t),y=Math.round(p[1]+pad+p[7]*t+30*t*t);if(x<0||y<0||x>=CW-1||y>=CH-1)continue;const a=Math.round(255*(1-t)*(1-t*.3));
   const m=Math.min(1,t*1.6),R_=p[2]+(217-p[2])*m,G_=p[3]+(184-p[3])*m,B_=p[4]+(143-p[4])*m;for(const o of [0,4,CW*4,CW*4+4]){const j=(y*CW+x)*4+o;d[j]=R_;d[j+1]=G_;d[j+2]=B_;d[j+3]=a}}
  ctx.putImageData(buf,0,0);if(alive&&T<dur+900)requestAnimationFrame(step);else{cv.remove();res()}};requestAnimationFrame(step)})}
/* the fight's page and figures appear together (v4.6.2): if any is not decoded yet, both stay hidden until all are, at most 1.6 s */
function artWait(){if(!pageAct()||!W.S)return;const urls=new Set();const a0=W.ES[0]&&W.ES[0].def.art,pg=pageOf(W.S.act,a0);if(pg)urls.add(pg.img);
 W.ES.forEach(e=>{const A=EART[e.def.skin||e.def.art];if(A.rig)A.rig.parts.forEach(p=>urls.add(p.src));else if(A.img)urls.add(A.img)});
 const list=[...urls];list.forEach(u=>warmArt(u,true));if(list.every(artReady))return;app.classList.add('artwait');const S0=W.S;
 Promise.race([Promise.all(list.map(u=>{const i=KEEP.get(u);return i&&i.decode?i.decode().catch(()=>{}):Promise.resolve()})),wait(1600)]).then(()=>{if(W.S===S0)app.classList.remove('artwait')})}
function buildScene(){closeTip();const n=W.ES.length;const box=$('#enemies');
 app.className='act-'+W.S.act;$('#actS').textContent=ACTS[W.S.act].s;$('#actB').textContent=ACTS[W.S.act].b;
 const mg=pageAct(),vw=n===1?(mg?'min(60vw,240px,27dvh)':'min(74vw,300px,38dvh)'):n===2?'min(45vw,200px,28dvh)':'min(30vw,140px)';
 box.style.cssText=`--vw:${vw};--va:${n===1?(mg?'1/1':'3/2.1'):'1/1.08'};--fs:${n===1?26:n===2?19:15}px;--ih:${n===1?36:30}px;--ifs:${n===1?20:16}px`;
 const L=`viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice"`;
 box.innerHTML=(W.S.spotOn?'<div class="cbBeam" id="cbBeam" aria-hidden="true"><img src="art/img/cb-beam.webp" alt=""></div>':'')+W.ES.map(e=>{const A=EART[e.def.skin||e.def.art];return `<div class="foe" id="foe${e.i}" data-i="${e.i}" style="--acc:${A.acc};--dim:${A.dim}">
  <button class="intent" id="e${e.i}int" data-intent="${e.i}"></button>
  <div class="vig"><i class="reti"></i><div class="g"><div class="scene" id="e${e.i}scene">
   ${rasterAct()?'<div class="layer shadowL"></div>':`<div class="layer bgL">${A.bg}</div>`}<div class="layer fgL ${useRig(e)?'':A.idle}" style="animation-delay:-${(e.i*1.7).toFixed(1)}s${A.ws?';--ws:'+A.ws:''}">${fgHTML(e)}</div><svg class="layer scratches" ${L}></svg>${pageAct()?'':`<svg class="layer" ${L}>${CRACKS}</svg>`}
   ${rasterAct()?'':`<svg class="layer" ${L}><rect width="300" height="200" fill="url(#vig)"/></svg>`}${traced(e)?'':`<svg class="layer goldL" ${L} style="opacity:0">${A.gold}</svg>`}<div class="layer torchL"></div><div class="layer flashL"></div></div></div></div>
  <div class="fname${n===1&&e.def.name.length>20?' long':''}" data-tip="trait">${e.def.name}</div>
  <div class="fbar vit" id="e${e.i}vit" data-tip="vit"><i></i><span></span></div><div class="fbar mys" id="e${e.i}mys" data-tip="mys"><i></i><span></span></div>
  <div class="chips" id="e${e.i}chips"></div></div>`}).join('');
 W.ES.forEach(e=>{const A=EART[e.def.skin||e.def.art],f=sceneEl(e).querySelector('.fgL');
  if(A.flakes)for(let i=0;i<24;i++){const k=document.createElement('i');k.className='flake';const z=rnd(2,4.5);k.style.cssText=`left:${rnd(-10,100)}%;width:${z}px;height:${z}px;opacity:${rnd(.5,.95).toFixed(2)};animation-duration:${rnd(4,8).toFixed(1)}s;animation-delay:${(-rnd(0,8)).toFixed(1)}s`;f.appendChild(k)}
  if(A.rain)for(let i=0;i<26;i++){const k=document.createElement('i');k.className='rain';k.style.cssText=`left:${rnd(0,120)}%;animation-duration:${rnd(.6,1.1).toFixed(2)}s;animation-delay:${(-rnd(0,1)).toFixed(2)}s`;sceneEl(e).appendChild(k)}});
 W.ES.forEach(e=>anim(foeEl(e),[{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],{duration:600,delay:e.i*120,easing:'ease-out'}));
 app.classList.toggle('dusk',W.ES.some(e=>e.def.art==='serpent'));requestAnimationFrame(fitRigs);requestAnimationFrame(fitSmoke);traceFoes();buildWall(W.S.act);showBrief();artWait();buildFrame();placeTally();LT.scenes=[...document.querySelectorAll('.torchL')];if(pageAct())requestAnimationFrame(()=>buildWall(W.S.act))}
function makeMini(c){const el=document.createElement('div');el.className='mini';el.innerHTML=miniHTML(c);el.setAttribute('role','button');el.setAttribute('aria-label',D(c).name);attach(c,el);return el}
function hideHint(){hideBrief();const h=$('#hint');if(h.style.display==='none')return;store.set('wk-hint-done',1);anim(h,[{opacity:1},{opacity:0}],{duration:400}).then(()=>h.style.display='none')}
/* the fight brief (v4.6, Louis): instead of the controls hint, every fight opens with what its enemies do and, in a run, its contract.
   It floats over the foot of the stage (the layout does not jump when it goes) and folds away with the first action (or a tap); the enemy's name then gives its trait, the seal the contract. */
const BRIEFED=new WeakSet();
function showBrief(){const b=$('#brief');if(!b||!W.S||W.S.over||BRIEFED.has(W.S))return;BRIEFED.add(W.S);
 const seen=new Set(),rows=W.ES.filter(e=>{const k=e.def.name+'|'+e.def.trait;if(seen.has(k))return false;seen.add(k);return true}).map(e=>`<p><b>${e.def.name}</b>${e.def.trait}</p>`);
 const ct=contractNow();if(ct)rows.push(`<p class="bct"><svg viewBox="-11 -11 22 22" width="18" height="18" aria-hidden="true">${SEAL_IC}</svg><span><b>Contract</b>${W.CONTRACT_GOALS[ct.goal]}</span></p>`);
 b.innerHTML=rows.join('');b.style.display='block';const st=R($('#strip')),ap=R(app);b.style.bottom=(ap.y+ap.h-st.y+8)+'px';b.classList.add('on');anim(b,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})}
function hideBrief(){const b=$('#brief');if(!b||!b.classList.contains('on'))return;b.classList.remove('on');anim(b,[{opacity:1},{opacity:0}],{duration:350}).then(()=>{if(!b.classList.contains('on'))b.style.display='none'});const cs=$('#ctSeal');if(cs&&cs.style.display!=='none')pulse(cs)}
function attach(c,el){el.addEventListener('pointerdown',e=>{if(!W.S||W.S.over)return;if(W.S.busy&&!W.S.picking)return;audio();const hr=handEl.getBoundingClientRect();el.classList.add('press');el.dataset.z=el.style.zIndex;el.style.zIndex=90;const st={x:e.clientX,y:e.clientY};let dragging=false,peek=false,lastX=e.clientX,px=0,py=0,cx=null,cy=0,cs=1.12,dock=false,tilt=0,vx=0,raf=0;const loop=()=>{tilt+=(Math.max(-12,Math.min(12,vx*1.4))-tilt)*.3;vx*=.8;if(cx===null){cx=px;cy=py}cx+=(px-cx)*.45;cy+=(py-cy)*.45;cs+=((dock?.55:1.12)-cs)*.35;el.style.transform=`translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) rotate(${(dock?0:tilt).toFixed(2)}deg) scale(${cs.toFixed(3)})`;raf=requestAnimationFrame(loop)};try{el.setPointerCapture(e.pointerId)}catch(_){}
 // hold = read: the card pops up big while the finger stays down (v2.6)
 const holdT=W.S.picking?0:setTimeout(()=>{if(dragging)return;peek=true;el.classList.remove('press');el.style.zIndex=el.dataset.z;handFocus=c.uid;layoutHand();openPeek(c,st.y);vib(10)},320);
 const move=ev=>{if(W.S.picking)return;const dx=ev.clientX-st.x,dy=ev.clientY-st.y;
  // moving while reading puts the big card away and picks the card up
  if(peek){if(Math.hypot(dx,dy)<=60)return;peek=false;closePeek(true)}
  if(!dragging&&Math.hypot(dx,dy)>12){clearTimeout(holdT);dragging=true;el.classList.add('drag');el.style.zIndex=99;showDrop(c,true);sfx.swish()}
  if(dragging){px=ev.clientX-hr.left-59;py=ev.clientY-hr.top-110;vx+=ev.clientX-lastX;lastX=ev.clientX;
   // over the inkwell the card shrinks into it, so the text beside the inkwell (what inking gives) stays readable
   const zk=zone(c,ev),wasDock=dock;dock=!!zk&&zk.k==='ink';if(dock!==wasDock)inkBanner(dock?c:null);if(dock){const iw=$('#inkwell').getBoundingClientRect();px=iw.left+iw.width/2-hr.left-59;py=iw.top+iw.height/2-hr.top-83}
   if(!raf)loop();updateDrop(c,ev)}};
 const up=ev=>{clearTimeout(holdT);cancelAnimationFrame(raf);raf=0;el.classList.remove('press');el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);
  inkBanner(null);if(peek){closePeek();return}
  if(!dragging){el.style.zIndex=el.dataset.z;if(W.S.picking){if(W.S.hand.includes(c)){const r=W.S.picking.res;W.S.picking=null;renderPick();r(c)}return}handFocus=c.uid;layoutHand();sfx.tick&&sfx.tick(3);return}
  el.classList.remove('drag');const z=zone(c,ev);showDrop(c,false);if(z&&z.k==='ink')inkCard(c);else if(z&&z.k==='play')playCard(c,z.t);else layoutHand()};
 el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)})}
let dropT=null;
function foeAt(ev){if(dropT!==null){const k=W.ES[dropT];if(k&&!k.dead){const r=foeEl(k).getBoundingClientRect();if(ev.clientX>r.left-24&&ev.clientX<r.right+24&&ev.clientY>r.top-24&&ev.clientY<r.bottom+24)return k}}for(const e of live()){const r=foeEl(e).getBoundingClientRect();if(ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom)return e}return null}
function zone(c,ev){const iw=$('#inkwell').getBoundingClientRect(),hz=$('#handzone').getBoundingClientRect();
 // inking needs a deliberate drag: the finger must be out of the hand and over the inkwell (its margin no longer reaches into the hand)
 if(ev.clientY<hz.top-4&&ev.clientX>iw.left-24&&ev.clientX<iw.right+24&&ev.clientY>iw.top-24&&ev.clientY<Math.min(iw.bottom+12,hz.top-4))return canInk(c)?{k:'ink'}:null;
 if(ev.clientY<hz.top-20){if(!canPlay(c))return null;const f=D(c).tg?foeAt(ev):null;return{k:'play',t:f?f.i:null}}return null}
function showDrop(c,on){const pz=$('#playzone');const ii=$('#inkinfo');if(on){let pv=$('#inkpv');if(!pv){pv=document.createElement('div');pv.id='inkpv';ii.appendChild(pv)}pv.innerHTML=inkPreview(c)}ii.classList.toggle('pv',on);const b=playBlock(c);pz.textContent=b?b:D(c).tg&&live().length>1?'Release on an enemy to target it':'Release to play';pz.classList.toggle('on',on);pz.classList.remove('hot');$('#inkwell').classList.toggle('ready',on&&canInk(c));
 if(!on){dropT=null;$('#inkwell').classList.remove('hot');$('#playzone').classList.remove('off');document.querySelectorAll('.foe.drophot').forEach(x=>x.classList.remove('drophot'));renderInk()}}
function updateDrop(c,ev){const z=zone(c,ev);$('#inkwell').classList.toggle('hot',!!z&&z.k==='ink');$('#playzone').classList.toggle('hot',!!z&&z.k==='play');$('#playzone').classList.toggle('off',!!z&&z.k==='ink');
 const nt=z&&z.k==='play'?z.t:null;if(nt!==null&&nt!==dropT){vib(8);sfx.tick(5)}dropT=nt;W.ES.forEach(e=>foeEl(e).classList.toggle('drophot',!!z&&z.k==='play'&&z.t===e.i))}
function pingWork(w){const b=document.querySelector(`.work[data-work="${w.c.uid}"]`);if(b){b.classList.remove('tick');void b.offsetWidth;b.classList.add('tick');const r=R(b);W.S.src={x:r.cx,y:r.cy}}}
async function defeat(){const s=W.S;await anim(app,[{filter:'none'},{filter:'grayscale(1) brightness(.5)'}],{duration:900});app.style.filter='none';if(W.S===s)showEnd()}
function openZoom(c){if(W.S.over)return;sfx.swish();c.el.classList.remove('shine');void c.el.offsetWidth;c.el.classList.add('shine');showCard(c.id,c.up);
 const d=D(c),pb=playBlock(c),ib=inkBlock(c),T=tgt();
 $('#zoomBtns').innerHTML=`<button class="btn" id="zPlay" ${pb?'disabled':''}>Play${d.cost!==null?' · '+costOf(c)+' ink':''}</button><button class="btn quiet" id="zClose">Close</button>`;
 // inking happens only by dragging a card onto the inkwell (Louis, 28 Nov): reading a card must never cost it
 const inkHint=inkOf(d)!==null&&!ib?(d.clear?'To clear it, drag it onto the inkwell.':`Drag it onto the inkwell to ink it: ${inkLabel(inkOf(d))} ink every turn${d.marg?', and '+fmtPlain(d.marg).replace(/\.$/,'')+' at once':''}.`):'';
 $('#zoomWhy').textContent=[pb||(d.tg&&live().length>1?`Target: ${T.def.name}. Tap an enemy to change it.`:''),inkHint].filter(Boolean).join(' ');
 $('#zPlay').onclick=()=>playCard(c);$('#zClose').onclick=closeZoom}
let peekTok=0;
// a long press must not open the phone's image or text menu
handEl.addEventListener('contextmenu',e=>e.preventDefault());
function inkHintText(c){const d=D(c),ib=inkBlock(c);return inkOf(d)!==null&&!ib?(d.clear?'Swipe it onto the inkwell to clear it.':`Swipe it onto the inkwell to ink it: ${inkLabel(inkOf(d))} ink every turn${d.marg?', and '+fmtPlain(d.marg).replace(/\.$/,'')+' at once':''}.`):''}
function openPeek(c,fy){peekTok++;const z=$('#zoom');z.classList.add('peek');showCard(c.id,c.up);$('#zoomBtns').innerHTML='';
 const d=D(c),pb=playBlock(c),T=tgt(),tl=pb||(d.tg&&live().length>1?`Target: ${T.def.name}. Swipe onto another enemy to change it.`:'');
 const why=$('#zoomWhy');why.innerHTML=(tl?`<div class="ipl tg">${tl}</div>`:'')+inkInfoHTML(c);
 // nothing under the finger: the panel sits at the top, the card ends above the hand
 const hz=$('#handzone').getBoundingClientRect(),ar=app.getBoundingClientRect(),w=$('#zoomWrap');
 const bottom=Math.min((fy||hz.top+40)-34,ar.bottom-8),k=Math.max(.5,Math.min((app.clientWidth-16)/360,(bottom-ar.top-why.offsetHeight-30)/504,1.2));w.style.cssText=`width:${360*k}px;height:${504*k}px`;$('#zoomCard').style.transform=`scale(${k})`}
function closePeek(fast){const z=$('#zoom');if(!z.classList.contains('peek'))return;const tok=++peekTok;
 if(fast){z.classList.remove('on','peek');return}
 anim($('#zoomWrap'),[{transform:'none',opacity:1},{transform:'translateY(70px) scale(.5)',opacity:0}],{duration:170,easing:'cubic-bezier(.4,0,1,1)'}).then(()=>{if(tok===peekTok)z.classList.remove('on','peek')})}
function fitFull(el){const t=el&&el.querySelector('.ftext');if(!t)return;let f=parseFloat(getComputedStyle(t).fontSize)||18;const sub=[...t.querySelectorAll('.gl,.mstrip')];while(t.scrollHeight>t.clientHeight+1&&f>12.5){f-=.5;t.style.fontSize=f+'px';sub.forEach(x=>x.style.fontSize=(f*.78).toFixed(1)+'px')}}
function showCard(id,up,dir){const z=$('#zoom'),w=$('#zoomWrap');w.innerHTML=`<div id="zoomCard">${fullHTML(id,up)}</div>`;
 const k=Math.min((app.clientWidth-24)/360,(app.clientHeight-170)/504,1.15);w.style.cssText=`width:${360*k}px;height:${504*k}px`;$('#zoomCard').style.transform=`scale(${k})`;$('#zoomCard').style.transformOrigin='0 0';
 z.classList.add('on');fitFull($('#zoomCard .full'));const zb=$('#zoomBtns');zb.style.pointerEvents='none';clearTimeout(showCard.t);showCard.t=setTimeout(()=>zb.style.pointerEvents='',380);anim(w,[{transform:dir?`translateX(${dir*70}px)`:'translateY(30px) scale(.9)',opacity:0},{transform:'none',opacity:1}],{duration:dir?200:260,easing:'cubic-bezier(.2,.8,.2,1)'})}
function closeZoom(){$('#zoom').classList.remove('on');$('#zoom').style.zIndex='';ZSET=null;navZ()}
// a card view opened from a row of cards can be swiped left and right (v2.8); show(i,dir) draws card i
let ZSET=null;
function zoomSet(n,i,show){ZSET={n,i,show};show(i,0);navZ()}
function stepZ(d){if(!ZSET||ZSET.n<2)return;ZSET.i=(ZSET.i+d+ZSET.n)%ZSET.n;sfx.swish();ZSET.show(ZSET.i,d);navZ()}
function navZ(){let nav=$('#zoomNav');if(!nav){nav=document.createElement('div');nav.id='zoomNav';$('#zoom').insertBefore(nav,$('#zoomBtns'))}
 if(!ZSET||ZSET.n<2){nav.innerHTML='';nav.style.display='none';return}nav.style.display='';
 nav.innerHTML=`<button class="iconbtn" id="zPrev" aria-label="Previous card">&lsaquo;</button><span>${ZSET.i+1} of ${ZSET.n} · swipe</span><button class="iconbtn" id="zNext" aria-label="Next card">&rsaquo;</button>`;
 $('#zPrev').onclick=()=>stepZ(-1);$('#zNext').onclick=()=>stepZ(1)}
function listZoom(el){const root=el.closest('#sheet')||el.closest('.overlay')||document;const items=[...root.querySelectorAll('[data-show]')].filter(x=>x.offsetParent!==null);const i=Math.max(0,items.indexOf(el));
 zoomSet(items.length,i,(j,dir)=>{const k=items[j].dataset.show;showCard(k.replace('+',''),k.endsWith('+'),dir);$('#zoom').style.zIndex=60;$('#zoomBtns').innerHTML='<button class="btn quiet" id="zClose">Close</button>';$('#zoomWhy').textContent='';$('#zClose').onclick=closeZoom})}
let zsw=null;$('#zoom').addEventListener('pointerdown',e=>{if($('#zoom').classList.contains('peek'))return;zsw={x:e.clientX,y:e.clientY,bg:e.target.id==='zoom'}});
$('#zoom').addEventListener('pointerup',e=>{if(!zsw)return;const dx=e.clientX-zsw.x,dy=e.clientY-zsw.y,bg=zsw.bg;zsw=null;
 if(ZSET&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){stepZ(dx<0?1:-1);return}
 if(bg&&e.target.id==='zoom'&&Math.hypot(dx,dy)<12)closeZoom()});
let sheetLocked=false;
function sheet(html,locked){sheetLocked=!!locked;$('#sheet').onclick=null;$('#sheet').innerHTML=html;$('#sheetOv').classList.add('on');$('#sheet').scrollTop=0}
function closeSheet(){$('#sheetOv').classList.remove('on');$('#sheet').onclick=null;sheetLocked=false}
$('#sheetOv').addEventListener('click',e=>{if(e.target.id==='sheetOv'&&!sheetLocked&&W.S)closeSheet()});
function pileSheet(title,cards,note){const cnt={};cards.forEach(c=>{cnt[c.id]=(cnt[c.id]||0)+1});
 const rows=Object.keys(cnt).sort((a,b)=>CARDS[a].name.localeCompare(CARDS[b].name)).map(id=>`<li><b>${cnt[id]}×</b><span>${CARDS[id].name} <span class="small">· ${fmtPlain(CARDS[id].text)}</span></span></li>`).join('');
 sheet(`<h2>${title}</h2><p class="small">${note}</p><ul class="list">${rows||'<li>Empty</li>'}</ul><div class="row" style="margin-top:12px"><button class="btn" data-close>Close</button></div>`)}
function rules(){return `<h3>How a turn works</h3>
<p>You draw 5 cards. Tap a card to bring it forward, hold it to read it. Swipe it up to play it, or onto the inkwell to ink it. You may ink one card per turn: it goes face down into the inkwell and adds its ink value to your ink every turn. ${inkRuleText()}</p>
<p>Defeat each enemy by force (empty its Vitality) or by understanding (fill its Mystery). From half Mystery an enemy is Revealed and takes double damage. Guard blocks damage only, never Insight. Drop a single-target card onto an enemy, or tap an enemy, to target it.</p>
<p>Doubt: that enemy deals 20% less damage; it drops by 1 after each of its turns. Works stay in play (max 3). Curses can be inked with value 0 to bury them.</p>`}
// the two currencies (v4.0): Fragments (diamond) for the Wunderkammer, Ducats (coin) for the run
const fragIc=n=>`<span class="frag">${ic('diamond','#F1D58A',2.2,13)}${n}</span>`;
const ducIc=n=>`<span class="frag duc">${ic('coin','#F1D58A',2,14)}${n}</span>`;
function setupSheet(){wkScreen()}
function testSheet(){
 const deckOpts=Object.entries(PRESETS).map(([k,p])=>`<button class="opt${W.setup.deck===k?' sel':''}" data-deck="${k}">${p.name}<small>${k==='custom'?`${sumCards(W.custom)} cards · budget ${budgetOf(W.custom)}`:p.sub}</small></button>`).join('');
 let encOpts='',last='';
 for(const [k,e] of Object.entries(ENC)){if(e.act!==last){encOpts+=`<div class="grp">${ACTS[e.act].s} · ${ACTS[e.act].b}</div>`;last=e.act}
  encOpts+=`<button class="opt${W.setup.enc===k?' sel':''}" data-enc="${k}">${e.name}<small>${e.tier} · ${e.foes.map(f=>FOES[f].vit+' / '+FOES[f].mys).join(' and ')}</small></button>`}
 if(W.setup.deck==='wk')W.setup.deck='starter';const ok=W.setup.deck!=='custom'||deckValid();
 sheet(`<svg class="emblem" viewBox="0 0 220 120" aria-hidden="true"><defs><linearGradient id="embG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1D58A"/><stop offset="1" stop-color="#A47A22"/></linearGradient></defs>
 <g fill="none" stroke="url(#embG)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
 <path d="M70 112V44C70 22 88 8 110 8S150 22 150 44V112Z"/><path d="M76 112V46C76 27 91 14 110 14S144 27 144 46V112"/><path d="M76 58H144M76 82H144M110 14V112" opacity=".7"/>
 <path d="M60 112H160"/><path d="M64 116H156" opacity=".6"/></g>
 <g fill="url(#embG)"><circle cx="93" cy="50" r="5"/><path d="M122 52l6-12 6 12z"/><path d="M86 76c0-6 4-10 7-10s7 4 7 10z"/><rect x="120" y="66" width="12" height="10" rx="2"/><path d="M90 104c0-8 3-12 6-12s5 4 5 12z"/><path d="M118 104l8-14 8 14z"/></g>
 <path d="M30 60h28M162 60h28" stroke="#C9A24A" stroke-width="1" opacity=".6"/><circle cx="30" cy="60" r="2" fill="#C9A24A"/><circle cx="190" cy="60" r="2" fill="#C9A24A"/></svg><h2 style="text-align:center">Testing</h2><p class="small" style="text-align:center">Test builds and single fights for balancing. Players never see this.</p><div class="row"><button class="btn sm" id="backWk">Back to the Wunderkammer</button></div>

 <h3>Wunderkammer room</h3><p class="small">${W.colCount()} of ${Object.keys(CONTENT.COLLECTION.areas).length} places filled, ${W.colState().pend.length} waiting to be revealed. Pieces earned here show when you go back to the room.</p><div class="col"><button class="btn sm quiet" id="colThree">Earn three random pieces</button><button class="btn sm quiet" id="colAll">Fill every place (no reveal)</button><button class="btn sm quiet" id="colNone">Empty the room, take the decor back</button></div>

 <h3>Starter deck</h3>${deckOpts}${W.setup.deck==='custom'?`<button class="btn sm" id="editDeck" style="width:100%">Edit custom deck</button>`:''}
 <h3>Cave run</h3><p class="small">Act I as a short run: the Itinerarium, fights with card choices, a Refuge, an event and the Act Guardian. Uses the starter deck chosen below.</p><div class="col">${W.RUN&&!W.RUN.over?`<button class="btn" id="runCont">Continue your run (${W.RUN.hp} / ${W.RUN.max} Vitality)</button>`:''}<button class="btn${W.RUN&&!W.RUN.over?' quiet':''}" id="runGo" ${ok?'':'disabled'}>${W.RUN&&!W.RUN.over?'Start a new run':'Start a Cave run'}</button><button class="btn sm quiet" id="act2Go">Start a journey in Act II (test)</button><button class="btn sm quiet" id="act3Go">Start a journey in Act III (test)</button><button class="btn sm quiet" id="act3Cd">Start in Act III with the Candle (test)</button><button class="btn sm" id="act3Tgl">End journeys after Act II (test): ${store.get('wk-runacts',null)===2?'on':'off'}</button></div><p class="small">Since v5.12 every journey plays all three acts of Chapter II, as for players. The buttons above skip Act I or Acts I and II. Switched on, journeys end after the Bonfire as they did before v5.12.</p>
 <h3 style="margin-top:22px">Single fight</h3>${encOpts}
 <div class="col" style="margin-top:16px"><button class="btn" id="begin" ${ok?'':'disabled'}>Begin the fight</button>${ok?'':'<p class="small" style="text-align:center">The custom deck needs 10 cards within budget, or test mode.</p>'}</div>
 <details style="margin-top:12px"><summary class="small">Rules in brief</summary>${rules()}</details>`,!W.S);
 $('#sheet').onclick=ev=>{const t=ev.target.closest('button');if(!t)return;const y=$('#sheet').scrollTop;
  if(t.id==='backWk'){wkScreen();return}
  if(t.id==='colThree'){const free=Object.keys(CONTENT.COLLECTION.areas).filter(k=>!W.colState().got[k]).sort(()=>Math.random()-.5).slice(0,3);W.colGrant(free);toast(free.length?`${free.length} earned: they show in the room`:'The room is full');testSheet();$('#sheet').scrollTop=y;return}
  if(t.id==='colAll'){W.colSet(Object.keys(CONTENT.COLLECTION.areas));toast('Every place filled');testSheet();$('#sheet').scrollTop=y;return}
  if(t.id==='colNone'){W.colSet([],{});toast('The room is empty again');testSheet();$('#sheet').scrollTop=y;return}
  if(t.dataset.deck){W.setup.deck=t.dataset.deck;testSheet();$('#sheet').scrollTop=y}
  else if(t.dataset.enc){W.setup.enc=t.dataset.enc;testSheet();$('#sheet').scrollTop=y}
  else if(t.id==='editDeck')builderSheet();
  else if(t.id==='begin'){store.set('wk-setup3',W.setup);closeSheet();audio();newFight()}
  else if(t.id==='runGo'){store.set('wk-setup3',W.setup);startRun()}
  else if(t.id==='runCont'){closeSheet();audio();showMap(true)}
  else if(t.id==='act3Cd'){store.set('wk-setup3',W.setup);W.startRun();W.RUN.transition={h:0,opts:[]};W.transitionTake(null);W.RUN.transition={h:0,opts:[]};W.transitionTake(null);W.grantCurio('candle');closeSheet();audio();showMap(true)}
  else if(t.id==='act3Go'){store.set('wk-setup3',W.setup);W.startRun();W.RUN.transition={h:0,opts:[]};W.transitionTake(null);W.RUN.transition={h:0,opts:[]};W.transitionTake(null);closeSheet();audio();showMap(true)}
  else if(t.id==='act3Tgl'){store.set('wk-runacts',store.get('wk-runacts',null)===2?null:2);testSheet();$('#sheet').scrollTop=y}
  else if(t.id==='act2Go'){store.set('wk-setup3',W.setup);W.startRun();W.RUN.transition={h:0,opts:[]};W.transitionTake(null);closeSheet();audio();showMap(true)}
}}
function builderSheet(){const n=sumCards(W.custom),b=budgetOf(W.custom);
 const warn=W.testMode?(n<5?'Test mode still needs at least 5 cards.':''):[n!==10?`A starter deck has exactly 10 cards (now ${n}).`:'',b>W.budget?`Over budget by ${b-W.budget}.`:''].filter(Boolean).join(' ');
 const rows=GROUPS.filter(([g])=>LAUNCH.includes(g)||g.startsWith('Events')).map(([g,ids])=>`<div class="grp">${g}</div>`+ids.map(id=>{const d=CARDS[id],k=W.custom[id]||0;return `<div class="brow"><button class="nm" data-show="${id}">${d.name}<small>${d.rar} · ${d.type} · cost ${d.cost===null?'-':d.cost} · ${d.ink===null?'not inkable':'ink '+d.ink} · ${RAR_COST[d.rar]} pt</small></button>
  <button class="step" data-m="${id}" ${k?'':'disabled'}>−</button><span class="ct">${k}</span><button class="step" data-p="${id}">+</button></div>`}).join('')).join('');
 sheet(`<div class="bhead"><h2 style="font-size:26px">Custom deck</h2>
  <div>${n} cards · budget ${b} / <select id="bud">${[6,7,8,9,10,11,12,13,14,15].map(v=>`<option ${v===W.budget?'selected':''}>${v}</option>`).join('')}</select>
  <label style="margin-left:10px"><input type="checkbox" id="tm" ${W.testMode?'checked':''}> test mode</label></div>
  <div class="warn">${warn}</div>
  <div class="row" style="justify-content:flex-start;margin-top:6px"><button class="btn sm" id="bDone">Done</button><button class="btn sm quiet" id="bClear">Clear</button>${Object.entries(PRESETS).filter(([k])=>k!=='custom').map(([k,p])=>`<button class="btn sm quiet" data-load="${k}">${p.name.split(' ')[0]}</button>`).join('')}</div></div>
  <p class="small">Tap a name to see the card. Test mode ignores size and budget so you can try any card.</p>${rows}`,!W.S);
 $('#bud').onchange=e=>{W.budget=+e.target.value;store.set('wk-budget',W.budget);keep(builderSheet)};
 $('#tm').onchange=e=>{W.testMode=e.target.checked;store.set('wk-test',W.testMode);keep(builderSheet)};
 $('#sheet').onclick=ev=>{const t=ev.target.closest('button');if(!t)return;
  if(t.dataset.show){listZoom(t)}
  else if(t.dataset.p){W.custom[t.dataset.p]=(W.custom[t.dataset.p]||0)+1;saveC();keep(builderSheet)}
  else if(t.dataset.m){W.custom[t.dataset.m]--;if(!W.custom[t.dataset.m])delete W.custom[t.dataset.m];saveC();keep(builderSheet)}
  else if(t.dataset.load){W.custom={...PRESETS[t.dataset.load].cards};saveC();keep(builderSheet)}
  else if(t.id==='bClear'){W.custom={};saveC();keep(builderSheet)}
  else if(t.id==='bDone')testSheet()}}
function keep(f){const y=$('#sheet').scrollTop;f();$('#sheet').scrollTop=y}
function saveC(){store.set('wk-custom',W.custom)}
function menuSheet(){if(W.S&&W.S.run&&W.RUN)return runMenu();
 sheet(`<h2>Menu</h2><p class="small">${VERSION} · ${PRESETS[W.setup.deck].name} vs ${ENC[W.setup.enc].name}</p><div class="col">
  <button class="btn" id="mRestart">Restart this fight</button><button class="btn" id="mSetup">Change deck or encounter</button><button class="btn" id="mDeck">View whole deck</button>
  <button class="btn" id="mSpeed">Animations: ${SPEED<1?'fast':'normal'}</button><button class="btn" id="mSound">Sound: ${muted?'off':'on'}</button></div>${rules()}<div class="row" style="margin-top:12px"><button class="btn" data-close>Close</button></div>`);
 $('#sheet').onclick=ev=>{const t=ev.target.closest('button');if(!t)return;
  if(t.dataset.close!==undefined)closeSheet();
  if(t.id==='mRestart'){closeSheet();newFight()}
  if(t.id==='mSetup')setupSheet();
  if(t.id==='mDeck')pileSheet('Whole deck',[...W.S.draw,...W.S.hand,...W.S.disc,...W.P.inkwell,...W.P.works.map(w=>w.c)],PRESETS[W.setup.deck].name);
  if(t.id==='mSpeed'){SPEED=SPEED<1?1:.5;store.set('wk-fast',SPEED<1);menuSheet()}
  if(t.id==='mSound'){setMuted(!muted);menuSheet()}}}
/* the Codex (v5.14, Louis: menus clearer): grouped by act, enemies, events and places, each with a count; an entry not yet
   read shows how to unlock it. Chapter I's pages appear only once read (Plato's Cave belongs to the Workshop since P6). */
function codexSheet(){const ACT_KEYS=['margins','workshop','cabinet'],evs=CONTENT.MAP_RULES||{},kn=k=>!!W.codex[k];
 const foesOf=a=>[...new Set(Object.values(ENC).filter(e=>e.act===a).flatMap(e=>e.foes.map(f=>FOES[f].art)))].filter(k=>CX[k]);
 const nameOf=k=>{const f=Object.values(FOES).find(x=>x.art===k);return CX[k].title||(f&&f.name)||k};
 const used=new Set(),groups=ACT_KEYS.map((a,i)=>{const fo=foesOf(a),ev=((evs[i+1]||{}).events||[]).filter(k=>CX[k]),pl=i===0&&CX.palimpsest?['palimpsest']:[];[...fo,...ev,...pl].forEach(k=>used.add(k));return {t:ACTS[a].b,s:ACTS[a].s,rows:[...fo.map(k=>[k,'Enemy','Defeat it by understanding']),...ev.map(k=>[k,'Event','Answer it on a journey']),...pl.map(k=>[k,'Place','Visit it on a journey'])]}});
 const older=Object.keys(CX).filter(k=>!used.has(k)&&kn(k));if(older.length)groups.push({t:'Earlier pages',s:'Chapter I',rows:older.map(k=>[k,'Entry',''])});
 const all=groups.flatMap(g=>g.rows),got=all.filter(([k])=>kn(k)).length;
 const row=([k,kind,how])=>kn(k)?`<details class="cxrow"><summary><b>${nameOf(k)}</b><small>${kind}</small></summary><p class="codex">${CX[k].codex}</p></details>`:`<div class="cxrow off"><b>${icn('lock',13)} Unknown ${kind.toLowerCase()}</b><small>${how}</small></div>`;
 sheet(shHead('Codex',`${got} of ${all.length} entries · tap one to read it`)+groups.map(g=>{const n=g.rows.filter(([k])=>kn(k)).length;return `<h3 class="cxh">${g.t}<span>${g.s} · ${n} of ${g.rows.length}</span></h3><div class="cxlist">${g.rows.map(row).join('')}</div>`}).join(''));
 $('#sheet').onclick=ev=>{if(ev.target.closest('[data-close]'))closeSheet()}}
function pathsText(){const f=W.ES.filter(e=>e.path==='force').length,u=W.ES.filter(e=>e.path==='understanding').length;const b=W.ES.filter(e=>e.path==='bribed').length;return `${f} by force, ${u} by understanding${b?`, ${b} paid off`:''}`}
function resultText(){const st=W.S.st;return `Wunderkammer ${VERSION} | Deck: ${W.S.run?'run deck ('+W.RUN.deck.length+' cards)':PRESETS[W.setup.deck].name}${!W.S.run&&W.setup.deck==='custom'?' ('+Object.entries(W.custom).map(([k,n])=>n+' '+CARDS[k].name).join(', ')+')':''} | Encounter: ${ENC[W.S.encKey].name}${W.S.run?' (run)':''} | Result: ${W.S.won?'Victory':'Defeat'} (${pathsText()}) | Turns: ${W.S.turn} | HP left: ${W.P.hp}/${W.P.max} | Damage dealt: ${st.dmg} | Insight: ${st.ins} | Damage taken: ${st.taken} | Cards played: ${st.played} | Cards inked: ${st.inked} | Ink per turn at end: ${income()}${W.S.reward&&W.S.reward.taken?' | Card reward: '+W.S.reward.offer.map(id=>CARDS[id].name).join(', ')+' > '+(W.S.reward.taken==='skipped'?'skipped':CARDS[W.S.reward.taken].name):''}`}
async function reveal(el,dy){el.classList.remove('rv');await anim(el,[{opacity:0,transform:`translateY(${dy||10}px)`},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.8,.2,1)'})}
function scrollTo(el){const pg=$('#rpage');if(!pg||!el)return;const top=el.offsetTop+el.offsetHeight-pg.clientHeight+24;if(top>pg.scrollTop)pg.scrollTo({top,behavior:'smooth'})}
/* a fulfilled contract is celebrated (v5.9.1, Louis: the reward has to be pressed on you, not found): the patron's seal stamps down
   over the reward screen and the choice waits there, upgrade or Ducats, before the card reward. */
async function contractCelebrate(){const ct=W.S.reward.contract,ov=$('#rewardOv');if(!ov||$('#ctCele'))return;const x=ct.x,pay=(CONTENT.CONTRACT_PAY||40)*x,can=W.RUN.deck.some(upgradable);
 const el=document.createElement('div');el.id='ctCele';el.className='ctCele';el.setAttribute('role','dialog');el.setAttribute('aria-label','Contract fulfilled');
 el.innerHTML=`<div class="ccBox"><svg class="ccSeal" viewBox="-15 -15 30 30" width="96" height="96" aria-hidden="true">${SEAL_IC}</svg><h2>Contract fulfilled</h2><p class="ccGoal">${W.CONTRACT_GOALS[ct.goal]}</p><p>The patron is pleased and pays. Choose your reward:</p>
  <div class="ccRow"><button class="opt ccOpt" id="ccUp" ${can?'':'disabled'}><b>Upgrade ${x>1?x+' cards':'a card'}</b><small>${can?'A Strike, Guard or Study card for good: +2 damage, +2 Guard or +1 Insight.':'No card can be improved.'}</small></button>
  <button class="opt ccOpt" id="ccDuc"><b>+${pay} Ducats</b><small>To spend at the next market.</small></button></div></div>`;
 ov.appendChild(el);sfx.bell&&sfx.bell();setTimeout(()=>sfx.chime&&sfx.chime(),260);vib([30,60,30]);
 const seal=el.querySelector('.ccSeal');anim(el,[{opacity:0},{opacity:1}],{duration:250});anim(el.querySelector('.ccBox'),[{transform:'translateY(30px) scale(.92)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1.2)'});
 anim(seal,[{transform:'scale(2.4) rotate(-25deg)',opacity:0},{transform:'scale(.9) rotate(4deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:560,delay:180,easing:'cubic-bezier(.5,0,.3,1)'}).then(()=>{const r=R(seal);if(window.sparksIn||typeof sparksIn==='function')sparksIn(ov,r.cx,r.cy,16);sfx.thud&&sfx.thud()});
 const done=msg=>{toast(msg);const b=$('#ctBox');if(b)b.remove();anim(el,[{opacity:1},{opacity:0}],{duration:250}).then(()=>el.remove())};
 el.onclick=async ev=>{const t=ev.target.closest('button');if(!t||t.disabled)return;audio();ev.stopPropagation();
  if(t.id==='ccUp'){const p=await deckPick(x>1?`Contract: upgrade ${x} cards`:'Contract: upgrade a card',upgradable,x,'The upgraded numbers are shown.',true);if(p&&p.length){W.contractTake('up',p);sfx.chime();done(p.map(i=>CARDS[W.RUN.deck[i].id].name+'+').join(', '))}}
  if(t.id==='ccDuc'){const r=W.contractTake('duc');if(r){sfx.coin();setTimeout(sfx.coin,90);done(`+${pay} Ducats`)}}}}
async function showReward(){const st=W.S.st,f=W.ES.filter(e=>e.path==='force').length,u=W.ES.filter(e=>e.path==='understanding').length;
 const title=W.ES.length===1?(f?'Victory by force':'Victory by understanding'):'Victory';
 const cxKeys=W.ES.filter(e=>e.path==='understanding').map(e=>e.def.art).filter((v,i,a)=>a.indexOf(v)===i);
 const offer=W.S.reward.offer;
 const lines=[];{const cu=W.S.reward.curio;if(cu){lines.push(`<div class="rline rv">${curioIcon(cu)}<span><b>${CURIO[cu].name}</b>: ${CURIO[cu].text}</span></div>`)}}
 if(W.S.run){const ct=W.S.reward.contract;if(ct)lines.push(`<div class="rline rv ctl${ct.ok?' ok':''}"><svg viewBox="-11 -11 22 22" width="18" height="18" aria-hidden="true">${SEAL_IC}</svg><span><b>Contract</b>: ${W.CONTRACT_GOALS[ct.goal]}. ${ct.ok?`Fulfilled: ${contractPayText(ct.x)}.`:'Not fulfilled.'}</span></div>`);lines.push(`<div class="rline rv">${ic('coin','#7A5A14',2,18)}<span>+${W.fightDucats()} Ducats${f?' (doubled: victory by force)':''}</span></div>`);const fg=fightFragments();if(fg)lines.push(`<div class="rline rv">${ic('diamond','#7A5A14',2.2,18)}<span>+${fg} Fragments for the Wunderkammer</span></div>`)}else if(f)lines.push(`<div class="rline rv">${ic('coin','#7A5A14',2,18)}<span>Ducats for ${f} ${f>1?'enemies':'enemy'} defeated by force</span></div>`);
 cxKeys.forEach(k=>{const name=Object.values(FOES).find(x=>x.art===k).name,txt=CX[k].codex;lines.push(`<div class="rv cxe" data-new="${W.S.newCodex.includes(k)?1:0}"><h3>${name}${W.S.newCodex.includes(k)?' <span class="small">· new Codex entry</span>':''}</h3><p class="codex"><span class="initial">${txt[0]}</span>${txt.slice(1)}</p></div>`)});
 const lab=r=>r==='Rare'?'Rare':r==='Uncommon'?'Uncommon':'Common';
 $('#codex').innerHTML=`<div class="page" id="rpage">
  <h2 class="rv"><span class="ini2">${title[0]}</span>${title.slice(1)}</h2><p class="small rv" style="clear:both">${ENC[W.S.encKey].name} · ${ENC[W.S.encKey].tier} · ${W.S.turn} ${W.S.turn===1?'turn':'turns'}</p>
  ${lines.join('')}
  <h3 class="rv" id="chooseH">${offer.length?'Choose a card':'No card: the mercenaries were paid off'}</h3>
  <div class="offer" id="offer">${offer.map((id,i)=>{const r=CARDS[id].rar;return `<div class="rslot ${r==='Rare'?'rare':r==='Uncommon'?'unc':''}" data-i="${i}" style="opacity:0"><div class="inner"><div class="back"></div><div class="face"><div class="mini">${miniHTML({id,uid:0})}</div></div></div><div class="rlab">${lab(r)}</div></div>`}).join('')}</div>
  <p class="small rv" id="offerHint" style="text-align:center;margin-top:24px">Tap a card to read it, then take it.</p>
  <div class="row rv" id="skipRow">${W.S.run&&hasCur('movable')&&offer.length?'<button class="btn sm quiet" id="rCopy" style="color:#4E3D2A;border-color:#A08A62">Movable Type: copy a card</button>':''}<button class="btn sm quiet" id="rSkip" style="color:#4E3D2A;border-color:#A08A62">${offer.length?'Skip the card':'Continue'}</button></div>
  <div id="rAfter" style="display:none">${W.S.run&&W.S.reward.contract&&W.S.reward.contract.ok?`<div class="ctbox" id="ctBox"><p><b>The patron pays.</b> Choose your reward.</p><div class="row"><button class="btn" id="ctUp">Upgrade ${W.S.reward.contract.x>1?W.S.reward.contract.x+' cards':'a card'}</button><button class="btn" id="ctDuc">+${(CONTENT.CONTRACT_PAY||40)*W.S.reward.contract.x} Ducats</button></div></div>`:''}
   <div class="stats"><span>Enemies</span><span>${pathsText()}</span><span>HP left</span><span>${W.P.hp} / ${W.P.max}</span><span>Damage dealt</span><span>${st.dmg}</span><span>Insight gained</span><span>${st.ins}</span><span>Damage taken</span><span>${st.taken}</span><span>Cards played</span><span>${st.played}</span><span>Cards inked</span><span>${st.inked}</span><span>Ink per turn at end</span><span>${income()}</span></div>
   <p class="small">Target fight length is 5 to 8 turns. Copy the result and paste it into the chat for balancing.</p>
   <div class="col">${W.S.run?'<button class="btn" id="runOn">Continue the journey</button>':''}<button class="btn${W.S.run?' quiet':''}" id="copyRes">Copy result</button>${W.S.run?'':'<button class="btn" id="again">Fight again</button><button class="btn" id="chg">Change deck or encounter</button>'}</div></div></div>
  <div class="leaf" style="z-index:3"></div><div class="leaf" style="z-index:4"></div>
  <div class="cover"><div>Codex<i></i></div></div>`;
 const ov=$('#rewardOv');ov.classList.add('on');W.S.rewardBusy=true;
 await anim(ov,[{opacity:0},{opacity:1}],{duration:300});
 const cov=$('#codex .cover');await anim(cov,[{transform:'translateY(30px) scale(.9)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'});await wait(250);
 sfx.page();await anim(cov,[{transform:'rotateY(0)'},{transform:'rotateY(-165deg)',opacity:.6}],{duration:620,easing:'cubic-bezier(.5,0,.3,1)'});cov.remove();
 for(const lf of [...document.querySelectorAll('#codex .leaf')].reverse()){sfx.page();await anim(lf,[{transform:'rotateY(0)'},{transform:'rotateY(-170deg)',opacity:.4}],{duration:280,easing:'cubic-bezier(.5,0,.3,1)'});lf.remove()}
 const pg=$('#rpage'),items=[...pg.querySelectorAll('.rv')];
 for(const el of items){if(el.id==='offerHint'||el.id==='skipRow')continue;
  if(el.id==='chooseH'){await reveal(el);scrollTo($('#offer'));await dealOffer();continue}
  await reveal(el);scrollTo(el);
  if(el.classList.contains('cxe')){sfx.bell();const ini=el.querySelector('.initial');if(ini){const r=R(ini);sparksIn($('#rewardOv'),r.cx,r.cy,12);anim(ini,[{transform:'scale(.4) rotate(-12deg)',filter:'brightness(2)'},{transform:'scale(1.15)',offset:.6},{transform:'none',filter:'none'}],{duration:600,easing:'cubic-bezier(.3,1.5,.5,1)'})}await wait(380)}
  else if(el.classList.contains('rline')){sfx.coin();setTimeout(sfx.coin,90);await wait(220)}
  else if(el.tagName==='H2'){const r=R(el.querySelector('.ini2'));sparksIn($('#rewardOv'),r.cx,r.cy,10);sfx.chime();await wait(250)}
  else await wait(120)}
 await reveal($('#offerHint'));await reveal($('#skipRow'));scrollTo($('#skipRow'));W.S.rewardBusy=false;
 if(W.S.run&&W.S.reward.contract&&W.S.reward.contract.ok&&!W.S.reward.contract.taken)contractCelebrate();
 pg.onclick=async ev=>{if(W.S.rewardBusy)return;const t=ev.target.closest('button,.rslot');if(!t)return;
  if(t.classList.contains('rslot')&&!W.S.reward.taken){audio();zoomSet(offer.length,+t.dataset.i,(i,dir)=>{const id=offer[i];showCard(id,false,dir);
   $('#zoomBtns').innerHTML='<button class="btn" id="zTake">Take this card</button><button class="btn quiet" id="zClose">Back</button>';$('#zoomWhy').textContent=CARDS[id].rar+' · '+CARDS[id].disc;
   $('#zTake').onclick=()=>{closeZoom();takeCard(i)};$('#zClose').onclick=closeZoom})}
  if(t.id==='rSkip')takeCard(-1);
  if(t.id==='rCopy'&&!W.S.reward.taken){audio();const p=await deckPick('Movable Type: copy a card',x=>!['Curse','Token'].includes(CARDS[x.id].type)&&CARDS[x.id].rar!=='Event',1,'A second copy joins your deck instead of a new card.');if(p&&p.length){W.takeCopy(p[0]);takeCard(-2)}}
  if(t.id==='ctUp'){audio();const x=W.S.reward.contract.x,p=await deckPick(x>1?`Contract: upgrade ${x} cards`:'Contract: upgrade a card',upgradable,x,'The upgraded numbers are shown.',true);if(p&&p.length){W.contractTake('up',p);sfx.chime();toast(p.map(i=>CARDS[W.RUN.deck[i].id].name+'+').join(', '));$('#ctBox').remove()}}
  if(t.id==='ctDuc'){audio();const r=W.contractTake('duc');if(r){sfx.coin();setTimeout(sfx.coin,90);toast(`+${(CONTENT.CONTRACT_PAY||40)*r.x} Ducats`);$('#ctBox').remove()}}
  if(t.id==='copyRes'){try{await navigator.clipboard.writeText(resultText());t.textContent='Copied'}catch(e){t.textContent='Copy failed: select the text below';t.insertAdjacentHTML('afterend',`<p class="small" style="margin-top:10px">${resultText()}</p>`)}}
  if(t.id==='again'){ov.classList.remove('on');newFight()}
  if(t.id==='chg'){ov.classList.remove('on');setupSheet()}
  if(t.id==='runOn'){ov.classList.remove('on');runAfterFight()}}}
async function dealOffer(){const slots=[...document.querySelectorAll('#offer .rslot')];
 for(const s of slots){sfx.swish();await anim(s,[{opacity:0,transform:'translateY(-60px) rotate(-8deg) scale(.8)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'});await wait(60)}
 await wait(220);
 for(const s of slots){s.classList.add('flip');sfx.page();await wait(340);const r=R(s);
  if(s.classList.contains('rare')){sfx.chord();vib([30,40,60]);flare(.8);
   const ray=document.createElement('div');ray.className='rays';ray.style.cssText=`left:${r.cx}px;top:${r.cy}px;width:300px;height:300px;margin:-150px 0 0 -150px;z-index:55`;$('#rewardOv').appendChild(ray);
   anim(ray,[{opacity:0,transform:'rotate(0) scale(.4)'},{opacity:1,transform:'rotate(40deg) scale(1)',offset:.35},{opacity:0,transform:'rotate(90deg) scale(1.2)'}],{duration:1500,easing:'ease-out'}).then(()=>ray.remove());
   sparksIn($('#rewardOv'),r.cx,r.cy,30);
   await anim(s,[{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:500,easing:'cubic-bezier(.3,1.5,.5,1)'});await wait(250)}
  else if(s.classList.contains('unc')){sfx.chime();await wait(120)}
  else await wait(60)}}
function sparksIn(host,x,y,n){for(let i=0;i<n;i++){const s=document.createElement('div');s.className='spark';s.style.left=x+'px';s.style.top=y+'px';host.appendChild(s);const a=rnd(0,Math.PI*2),d=rnd(40,150);
 anim(s,[{transform:'translate(0,0) scale(1.2)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.2)`,opacity:0}],{duration:rnd(600,1100),easing:'cubic-bezier(.2,.7,.3,1)'}).then(()=>s.remove())}}
async function takeCard(i){if(W.S.reward.taken&&i!==-2)return;W.S.rewardBusy=true;const slots=[...document.querySelectorAll('#offer .rslot')];
 if(i>=0){W.takeCard(i);
  slots.forEach((s,k)=>{if(k!==i)s.classList.add('gone')});const s=slots[i];sfx.chime();setTimeout(sfx.coin,150);vib(25);
  await anim(s,[{transform:'none'},{transform:'translateY(-14px) scale(1.12)',offset:.4},{transform:'translateY(-6px) scale(1.04)'}],{duration:520,easing:'cubic-bezier(.3,1.4,.5,1)'});
  const r=R(s);sparksIn($('#rewardOv'),r.cx,r.cy,16)}
 else{if(i===-1)W.takeCard(-1);slots.forEach(s=>s.classList.add('gone'))}
 {const tk=W.S.reward.taken,d=tk&&CARDS[tk],sale=d&&!W.META.owned[tk]&&(d.rar==='Uncommon'||d.rar==='Rare')&&W.found[tk]===1;
 $('#offerHint').textContent=i===-2?`A second ${CARDS[W.S.reward.taken.slice(5)].name} joins your deck for this run.`:i>=0?(W.S.run?`${d.name} joins your deck for this run.${sale?' It is now on sale for your starter deck in the Wunderkammer.':''}`:`${d.name} is now on sale for the starter deck in the Wunderkammer.`):W.S.reward.offer.length?'No card taken.':'The mercenaries take their pay and leave.'}$('#skipRow').style.display='none';
 const a=$('#rAfter');a.style.display='block';await reveal(a,16);scrollTo(a);W.S.rewardBusy=false}
function showEnd(){if(W.S.won)return showReward();if(W.S.run)return runDefeat();showDefeat()}
function showDefeat(){const st=W.S.st,f=W.ES.filter(e=>e.path==='force').length,u=W.ES.filter(e=>e.path==='understanding').length;
 const title=W.S.won?(W.ES.length===1?(f?'Victory by force':'Victory by understanding'):'Victory'):'The torch goes out';
 const rew=[];if(f)rew.push(`Ducats for ${f} ${f>1?'enemies':'enemy'} defeated by force`);if(u)rew.push(`${u} Codex ${u>1?'entries':'entry'}`);
 const cx=W.ES.filter(e=>e.path==='understanding').map(e=>e.def.art).filter((v,i,a)=>a.indexOf(v)===i).map(k=>`<p class="codex">${CX[k].codex}</p>`).join('');
 sheet(`<h2>${title}</h2><p>${W.S.won?'Reward: '+rew.join(', ')+'.':'The epoch closes over you.'}</p>${cx}
 <div class="stats"><span>Turns</span><span>${W.S.turn}</span><span>Enemies</span><span>${pathsText()}</span><span>HP left</span><span>${W.P.hp} / ${W.P.max}</span><span>Damage dealt</span><span>${st.dmg}</span><span>Insight gained</span><span>${st.ins}</span><span>Damage taken</span><span>${st.taken}</span><span>Cards played</span><span>${st.played}</span><span>Cards inked</span><span>${st.inked}</span><span>Ink per turn at end</span><span>${income()}</span></div>
 <p class="small">Target fight length is 5 to 8 turns. Copy the result and paste it into the chat for balancing.</p>
 <div class="col"><button class="btn" id="copyRes">Copy result</button><button class="btn" id="again">Fight again</button><button class="btn" id="chg">Change deck or encounter</button></div>`,true);
 $('#sheet').onclick=async ev=>{const t=ev.target.closest('button');if(!t)return;
  if(t.id==='copyRes'){try{await navigator.clipboard.writeText(resultText());t.textContent='Copied'}catch(e){t.textContent='Copy failed: select the text below';$('#sheet').insertAdjacentHTML('beforeend',`<p class="small" style="margin-top:10px">${resultText()}</p>`)}}
  if(t.id==='again'){closeSheet();newFight()}if(t.id==='chg')setupSheet()}}
function startRun(){W.startRun();closeSheet();audio();showMap(true)}
const MGP={
 rabbit:'<path d="M-5 -19c-3 6-3 12 0 15M3 -20c3 6 2 12-1 16" stroke="#8E3A1E" stroke-width="3.6" fill="none" stroke-linecap="round"/><ellipse cx="-1" cy="1" rx="8" ry="7" fill="#8E3A1E"/><circle cx="-5" cy="0" r="1.3" fill="#F1E6C8"/><path d="M-6 17c0-6 2-10 5-10s5 4 5 10z" fill="#8E3A1E"/><path d="M13 18V-12" stroke="#5E3A18" stroke-width="2.2"/><path d="M13 -20l3.5 7h-7z" fill="#24507A" stroke="#14100C" stroke-width=".8"/>',
 snail:'<path d="M-18 12h27c5 0 8-2 8-6" stroke="#5E3A18" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="-3" cy="-1" r="11.5" fill="#C9A24A" stroke="#5E3A18" stroke-width="2"/><path d="M-3 -1m-6.5 0a6.5 6.5 0 1 1 6.5 6.5a3.6 3.6 0 1 1-3.6-3.6" fill="none" stroke="#5E3A18" stroke-width="1.8"/><path d="M14 5l2-9M16 6l6-7" stroke="#5E3A18" stroke-width="1.7" stroke-linecap="round"/>',
 worm:'<path d="M-16 4c4-8 8-8 12 0s8 8 12 0 8-8 10-2" stroke="#7A8A3A" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="18" cy="2" r="1.4" fill="#14100C"/>',
 vikings:'<g stroke="#5E3A18" stroke-width="2.6" stroke-linecap="round"><path d="M-14 16L10 -14"/><path d="M14 16L-10 -14"/></g><path d="M6 -16c6 0 10 4 9 10l-7-4z" fill="#9AA4AE" stroke="#14100C" stroke-width="1"/><path d="M-6 -16c-6 0-10 4-9 10l7-4z" fill="#9AA4AE" stroke="#14100C" stroke-width="1"/>',
 dragon:'<path d="M-18 10c6-2 10-8 14-8s6 6 12 6 8-6 10-10" stroke="#9C2A12" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-4 0l-4-16 10 9z" fill="#B5321E" stroke="#4A1208" stroke-width="1"/><path d="M4 2l8-15 2 13z" fill="#B5321E" stroke="#4A1208" stroke-width="1"/><circle cx="18" cy="-4" r="4" fill="#9C2A12"/><path d="M21 -5l6-2M21 -3l6 1" stroke="#E8902E" stroke-width="2" stroke-linecap="round"/>',
 basilisk:'<path d="M-16 14C-10 2 2 2 4 8S14 14 14 2C14 -6 8 -10 2 -10" fill="none" stroke="#2F5A45" stroke-width="6" stroke-linecap="round"/><circle cx="2" cy="-10" r="5" fill="#2F5A45"/><path d="M-3 -16l2-5 3 4 3-4 2 5z" fill="#C9A24A" stroke="#6E5418" stroke-width=".8"/><circle cx="4" cy="-11" r="1.4" fill="#F1D58A"/>',
 plague:'<path d="M-11 -4a11 11 0 0 1 22 0c0 6-3 8-4 9v5h-14v-5c-1-1-4-3-4-9z" fill="#EADFC4" stroke="#14100C" stroke-width="2"/><circle cx="-4.5" cy="-3" r="3.4" fill="#14100C"/><circle cx="4.5" cy="-3" r="3.4" fill="#14100C"/><path d="M0 2l-2 4h4z" fill="#14100C"/><path d="M-4 10v4M0 10v4M4 10v4" stroke="#14100C" stroke-width="1.4"/>'};
const PICT2={
 robber:'<circle cx="-2" cy="-8" r="5" fill="#8E3A1E"/><path d="M-8 -2h12l2 18h-16z" fill="#8E3A1E"/><path d="M8 -6l4-10" stroke="#5E3A18" stroke-width="2.5"/><path d="M10 -18c2 3 4 4 3 7-1 2-4 2-5 0 0-3 1-4 2-7z" fill="#E8902E"/>',
 robbers:'<g transform="translate(-7 0) scale(.8)"><circle cx="-2" cy="-8" r="5" fill="#8E3A1E"/><path d="M-8 -2h12l2 18h-16z" fill="#8E3A1E"/></g><g transform="translate(8 2) scale(.8)"><circle cx="-2" cy="-8" r="5" fill="#A44624"/><path d="M-8 -2h12l2 18h-16z" fill="#A44624"/></g>',
 jackals:'<g transform="translate(-24 -16) scale(.18)"><path d="'+JACKAL+'" fill="#1A1612"/></g>',
 robjack:'<g transform="translate(-26 -14) scale(.14)"><path d="'+JACKAL+'" fill="#1A1612"/></g><circle cx="10" cy="-6" r="4" fill="#8E3A1E"/><path d="M5 -2h10l1 14h-12z" fill="#8E3A1E"/>',
 sandstorm:'<path d="M-14 -6c8-6 20-4 24 2M-16 2c10-6 24-4 30 2M-12 10c8-4 18-3 22 1" stroke="#8A6A3A" stroke-width="3" fill="none" stroke-linecap="round"/>',
 croc:'<g transform="translate(-26 -24) scale(.18)"><path d="'+CROC+'" fill="#4E5A3A"/></g>',
 mummy:'<ellipse cx="0" cy="-4" rx="9" ry="11" fill="#E9DDBE" stroke="#9C8A62"/><path d="M-8 -8l16 4M-8 0l16-3M-6 6h12" stroke="#9C8A62" stroke-width="1.4"/><path d="M-5 -4h3M2 -4h3" stroke="#C9A24A" stroke-width="2"/>',
 colossus:'<path d="M-10 -2C-10 -14 -5 -18 0 -18S10 -14 10 -2L13 12H-13Z" fill="#C9A24A" stroke="#2A2016"/><g stroke="#24507A" stroke-width="2"><path d="M-9 -8H9M-10 -2H10M-11 4H11"/></g><ellipse cx="0" cy="-6" rx="5" ry="6" fill="#B89A70" stroke="#2A2016"/>',
 serpent:'<path d="M-18 12C-12 -2 0 -2 4 6C8 14 18 12 18 2C18 -6 12 -10 6 -10" fill="none" stroke="#3A2A44" stroke-width="7" stroke-linecap="round"/><circle cx="6" cy="-10" r="4" fill="#3A2A44"/><circle cx="14" cy="-14" r="5" fill="#D9542C" opacity=".8"/>',
 shop:'<path d="M-16 -6h32l-4 6h-24z" fill="#8E2414"/><path d="M-12 0v14M12 0v14" stroke="#5E3A18" stroke-width="2.5"/><path d="M-6 12c0-6 2-9 5-9s5 3 5 9z" fill="#D9C79A" stroke="#5E3A18"/>',
 /* Act I, The Margins: small drolleries in red ink and gold, until the places are drawn properly (Louis, later) */
 rabbit:MGP.rabbit, snail:MGP.snail, vikings:MGP.vikings, dragon:MGP.dragon, basilisk:MGP.basilisk, plague:MGP.plague,
 worm:'<rect x="-14" y="-12" width="22" height="26" rx="2" fill="#8E2414" stroke="#14100C" stroke-width="1.6"/><path d="M-10 -12v26" stroke="#C9A24A" stroke-width="1.4"/><g transform="translate(6 2) scale(.7)">'+MGP.worm+'</g>',
 vikbook:'<g transform="translate(-6 -3) scale(.75)">'+MGP.vikings+'</g><g transform="translate(8 11) scale(.55)">'+MGP.worm+'</g>',
 snails:'<g transform="translate(-8 -5) scale(.62)">'+MGP.snail+'</g><g transform="translate(7 7) scale(.62)">'+MGP.snail+'</g>',
 wormsnail:'<g transform="translate(-5 2) scale(.72)">'+MGP.snail+'</g><g transform="translate(10 -9) scale(.55)">'+MGP.worm+'</g>',
 /* Act II, The Workshop: placeholder pictograms in sepia and red */
 landsknechts:'<path d="M-10 16L4 -16M4 16L-6 -14" stroke="#5E3A18" stroke-width="2.4"/><path d="M4 -16l-2.6 5h5.2zM-6 -14l-2.4 4.6h4.8z" fill="#8E959C"/><circle cx="-2" cy="2" r="5" fill="#8E2414"/><path d="M-6 -2c2-5 6-5 8 0" fill="#E8D3AC"/>',
 censor:'<rect x="-10" y="-13" width="20" height="26" rx="1.5" fill="#EADFC4" stroke="#1A120D" stroke-width="1.6"/><path d="M-6 -6h12M-6 -1h12M-6 4h8" stroke="#6E5236" stroke-width="1.4"/><path d="M-9 -4L9 7" stroke="#8E2414" stroke-width="3" stroke-linecap="round"/>',
 censorlk:'<g transform="translate(-6 -2) scale(.72)"><rect x="-10" y="-13" width="20" height="26" rx="1.5" fill="#EADFC4" stroke="#1A120D" stroke-width="2"/><path d="M-9 -4L9 7" stroke="#8E2414" stroke-width="3.5"/></g><path d="M4 16L14 -14" stroke="#5E3A18" stroke-width="2.4"/><path d="M14 -14l-2.6 5h5z" fill="#8E959C"/>',
 poisoner:'<path d="M-8 -12h16c0 9-4 13-8 13s-8-4-8-13z" fill="#C9A24A" stroke="#6E5418" stroke-width="1.2"/><path d="M0 1v9M-6 12h12" stroke="#6E5418" stroke-width="2.2" stroke-linecap="round"/><path d="M-5 -9h10" stroke="#2F5A45" stroke-width="3"/>',
 rival:'<path d="M-13 9c0-12 9-19 18-17s9 11 2 12-3 6-9 7-11 4-11-2z" fill="#D9C79A" stroke="#5E3A18" stroke-width="1.4"/><circle cx="-5" cy="1" r="2" fill="#8E2414"/><circle cx="1" cy="-4" r="2" fill="#24507A"/><circle cx="6" cy="0" r="2" fill="#2F5A45"/><path d="M8 12L16 -12" stroke="#3A2A1C" stroke-width="2.2" stroke-linecap="round"/>',
 prince:'<path d="M-11 6l-1-12 6 6 6-9 6 9 6-6-1 12z" fill="#C9A24A" stroke="#6E5418" stroke-width="1.2"/><path d="M-11 6h22v4h-22z" fill="#8E2414"/><path d="M-4 -4c2 2 6 2 8 0" stroke="#1A120D" stroke-width="1.4" fill="none"/>',
 warmachine:'<path d="M-15 8a15 10 0 0 1 30 0z" fill="#8E7A5A" stroke="#3A2A1C" stroke-width="1.6"/><path d="M0 -2v-8" stroke="#3A2A1C" stroke-width="2"/><g fill="#1A120D"><circle cx="-10" cy="5" r="1.6"/><circle cx="-3" cy="3" r="1.6"/><circle cx="4" cy="3" r="1.6"/><circle cx="11" cy="5" r="1.6"/></g><path d="M-16 9h32" stroke="#3A2A1C" stroke-width="2.4"/>',
 bonfire:'<path d="M-17 15H17L12 6H-12Z" fill="#6E4524" stroke="#1A120D" stroke-width="1.5"/><path d="M-12 6H12L8 -3H-8Z" fill="#8A5A2E" stroke="#1A120D" stroke-width="1.5"/><path d="M-8 -3H8L4 -10H-4Z" fill="#A06A34" stroke="#1A120D" stroke-width="1.5"/><circle cx="-7" cy="10.5" r="2.6" fill="#D8E2E6" stroke="#1A120D" stroke-width="1"/><rect x="3" y="8" width="4" height="5" fill="#F4EAD2" stroke="#7A1E0C" stroke-width=".9"/><path d="M-3 1.5h6" stroke="#E0B85A" stroke-width="1.6"/><path d="M0 -21c2 3 4 5 4 8a4 4 0 0 1-8 0c0-2 1.5-3 2-5 .8 1 1.4 1.4 2 1.4 0-1.6-.3-3 0-4.4z" fill="#E8902E" stroke="#7A2814" stroke-width="1"/>',
 resto:'<path d="M10 -14L-8 10" stroke="#5E3A18" stroke-width="4" stroke-linecap="round"/><path d="M-8 10l-4 6" stroke="#24507A" stroke-width="5" stroke-linecap="round"/><circle cx="10" cy="8" r="5" fill="#8E2414"/>',
 /* Act III, The Cabinet (v5.5): placeholder pictograms, a gilt oval with the enemy's initial, until its map is drawn */
 ...Object.fromEntries([['musketeers','M','#5A4A2A'],['vanitas','V','#3A3530'],['cardsharp','C','#5E2A3A'],['inquisitor','I','#2A1E1A'],['inqmusk','I','#2A1E1A'],['nightwatch','N','#7A1424'],['leviathan','L','#1E3A4A'],['war','W','#4A2010']].map(([k,L,c])=>[k,`<ellipse rx="12" ry="15" fill="#B8903C" stroke="#4A3410" stroke-width="1.6"/><ellipse rx="9" ry="12" fill="${c}"/><text y="5.5" text-anchor="middle" font-family="IM Fell English SC,serif" font-size="15" fill="#F4E6C4">${L}</text>`]))};
function pictogram(n){const T=n.type;const pa=PICT2[n.enc]||PICT2[T];if(pa)return pa;
 if(T==='easy'||(n.enc==='bear'))return `<g transform="translate(-19 -11) scale(.19)" fill="#8E3A1E" stroke="#1A120D" stroke-width="6"><path d="${BP}"/></g>`;
 if(n.enc==='bears')return `<g transform="translate(-21 -12) scale(.13)" fill="#8E3A1E" stroke="#1A120D" stroke-width="8"><path d="${BP}"/></g><g transform="translate(-6 -2) scale(.13)" fill="#A44624" stroke="#1A120D" stroke-width="8"><path d="${BP}"/></g>`;
 if(n.enc==='ice')return `<path d="M-18 10L-8 -6L-1 2L7 -10L18 10Z" fill="#E8F3F8" stroke="#1A120D" stroke-width="2"/><path d="M-8 -6L-5 -1L-11 -1ZM7 -10L10 -5L4 -5Z" fill="#fff"/>`;
 if(T==='event')return `<text y="11" text-anchor="middle" font-family="IM Fell English SC,serif" font-size="32" fill="#1A120D">?</text>`;
 if(T==='refuge')return `<path d="M0 -16c2 6 9 9 9 17a9 9 0 0 1-18 0c0-5 3-7 3-10 2 2 3 3 5 3 0-4-1-7 1-10z" fill="#E8902E" stroke="#1A120D" stroke-width="1.5"/><path d="M0 -2c1 3 4 5 4 8a4 4 0 0 1-8 0c0-2 2-3 2-5z" fill="#F7D27A"/><path d="M-12 12h24" stroke="#1A120D" stroke-width="2.5" stroke-linecap="round"/>`;
 if(T==='pal')return `<g transform="translate(0 4) scale(.32)" fill="#5A3B24">${HAND}</g><path d="M-14 -10L14 12M-10 -14L16 6" stroke="#EAD6A8" stroke-width="2.4" stroke-linecap="round"/>`;
 if(T==='find')return `<rect x="-10" y="-14" width="20" height="28" rx="3" fill="#EADFC4" stroke="#1A120D" stroke-width="2"/><path d="M0 -6l2.2 4.6 5 .6-3.7 3.4 1 5L0 5.2-4.5 7.6l1-5-3.7-3.4 5-.6z" fill="#C9A24A" stroke="#6E5418" stroke-width=".8"/>`;
 if(T==='guard')return `<g transform="translate(-30 -18) scale(.3)"><path d="${AUR_B}" fill="#2A1A10" stroke="#120A06" stroke-width="4"/><path d="${AUR_H}" fill="none" stroke="#120A06" stroke-width="7" stroke-linecap="round"/></g>`;
 return ''}
function rewardTag(n){const D_=NODE[n.type];if(D_.rew==='card')return {ic:'card',t:String(D_.n)};if(D_.rew==='heal')return {ic:'heal',t:'+'+Math.round(W.RUN.max*REFUGE_HEAL)};if(D_.rew==='remove')return {ic:'card',t:'−1'};if(D_.rew==='find')return {ic:'card',t:'1'};if(D_.rew==='cardc')return {ic:'card',t:'3+'};if(D_.rew==='shop')return {ic:'?',t:'◆'};if(D_.rew==='up')return {ic:'?',t:'+1'};return {ic:'?',t:'?'}}
function nodeTitle(n){if(n.type==='event')return (W.RUN&&(W.RUN.curios||[]).includes('pilgrim')&&n.ev&&CX[n.ev])?'Event: '+CX[n.ev].title:'Unknown';if(n.type==='elite')return 'Elite: '+ENC[n.enc].name;if(n.enc)return ENC[n.enc].name;if(n.type==='find')return 'Find: '+CARDS[n.card].name;return NODE[n.type].name}
function mapSVG(W){const eg=window.W.runAct()==='egypt',ws=window.W.runAct()==='workshop',rows=Math.max(...window.W.RUN.map.map(n=>n.row))+1,top=150,gap=112,H=top+gap*(rows-1)+150,y=n=>H-110-n.row*gap,x=n=>W*n.lane;const R_=reachable(),cur=window.W.RUN.pos;
 const vis=new Set(window.W.RUN.visited);const rr=seeded(window.W.RUN.seed);
 let bg,live='';if(eg){const nb=nileMapBg(W,H,window.W.RUN.map.map(n=>[x(n),y(n)]));bg=nb.bg;live=nb.live}else if(ws)bg=workshopMapBg(W,H,rr);else bg=`<rect width="${W}" height="${H}" fill="url(#rockG)"/>`;
 if(!eg&&!ws)for(let i=0;i<26;i++)bg+=`<ellipse cx="${(rr()*W).toFixed(0)}" cy="${(rr()*H).toFixed(0)}" rx="${(30+rr()*110).toFixed(0)}" ry="${(20+rr()*60).toFixed(0)}" fill="${['#7A5232','#E6CA9F','#9A7048'][i%3]}" opacity="${(.08+rr()*.14).toFixed(2)}"/>`;
 if(!eg&&!ws)for(let i=0;i<10;i++){const yy=rr()*H;bg+=`<path d="M-10 ${yy.toFixed(0)}Q${(W/2).toFixed(0)} ${(yy+(rr()-.5)*40).toFixed(0)} ${W+10} ${(yy+(rr()-.5)*20).toFixed(0)}" fill="none" stroke="#5E4128" stroke-width="${(1+rr()*2).toFixed(1)}" opacity=".25" filter="url(#rough)"/>`}
 if(!eg&&!ws)bg+=`<g opacity=".14" filter="url(#pigment)"><g transform="translate(${W*.12} ${H*.62}) rotate(-12) scale(.4)"><circle r="70" fill="url(#spray)"/><g fill="#5A3B24">${HAND}</g></g><g transform="translate(${W*.86} ${H*.3}) rotate(14) scale(.34)"><circle r="70" fill="url(#spray)"/><g fill="#5A3B24">${HAND}</g></g></g>`;
 bg+=`<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".5"/>`;
 /* routes as rows of ochre dots, as on the cave walls */
 let paths='';window.W.RUN.map.forEach(a=>a.out.forEach(bi=>{const b=window.W.RUN.map[bi],x1=x(a),y1=y(a),x2=x(b),y2=y(b),L=Math.hypot(x2-x1,y2-y1),k=Math.floor(L/13);const walked=vis.has(a.id)&&(vis.has(b.id)||cur===a.id&&false);const taken=window.W.RUN.visited.indexOf(a.id)>-1&&window.W.RUN.visited.indexOf(b.id)===window.W.RUN.visited.indexOf(a.id)+1;
  for(let i=3;i<k-2;i++){const t=i/k;paths+=`<circle class="e${a.id}_${b.id}" cx="${(x1+(x2-x1)*t).toFixed(1)}" cy="${(y1+(y2-y1)*t).toFixed(1)}" r="${taken?3.4:2.6}" fill="${taken?'#7A1E0C':'#9C2A12'}" opacity="${taken?.95:.5}"/>`}}));
 let nodes='';window.W.RUN.map.forEach(n=>{const X=x(n),Y=y(n),big=n.type==='guard',rad=big?40:27,can=R_.includes(n.id)&&!window.W.RUN.over,done=vis.has(n.id),here=cur===n.id;const tag=rewardTag(n),D_=NODE[n.type];
  const seals=D_.seals===null?'':Array.from({length:D_.seals},(_,i)=>`<circle cx="${(i-(D_.seals-1)/2)*13}" cy="${rad+11}" r="5.2" fill="${eg?'#B8452A':'#9C2A12'}" stroke="#4A1208" stroke-width="1.2"/><circle cx="${(i-(D_.seals-1)/2)*13-1.4}" cy="${rad+9.6}" r="1.4" fill="#E8A080" opacity=".7"/>`).join('');
  const bw=tag.t.length>2?38:30,bx=Math.min(rad-8,W-X-bw-4);const rw=`<g transform="translate(${bx.toFixed(1)} ${-rad+4})"><rect x="0" y="-11" width="${tag.t.length>2?38:30}" height="22" rx="11" fill="#1A140F" stroke="#C9A24A" stroke-width="1.2"/>${tag.ic==='card'?'<rect x="6" y="-6.5" width="8" height="12" rx="1.5" fill="#EADFC4" stroke="#C9A24A" stroke-width=".8"/>':tag.ic==='heal'?'<path d="M10 -6v12M4 0h12" stroke="#9FD8B4" stroke-width="2.4" stroke-linecap="round"/>':''}<text x="${tag.ic==='?'?15:(tag.t.length>2?26:22)}" y="5" text-anchor="middle" font-family="IM Fell English SC,serif" font-size="15" fill="#F1D58A">${tag.t}</text></g>`;
  nodes+=`<g class="mnode${can?' can':''}${done?' done':''}${here?' here':''}" data-node="${n.id}" transform="translate(${X.toFixed(1)} ${Y})">
   ${can?`<circle class="halo" r="${rad+9}" fill="none" stroke="#F1D58A" stroke-width="3"/>`:''}
   <circle r="${rad+3}" fill="#1A120D" opacity=".35" transform="translate(0 3)"/><circle r="${rad}" fill="${eg?'#F6EBD0':'#E2C9A0'}" stroke="${here?'#F1D58A':eg?'#6E4A22':'#7A2814'}" stroke-width="${here?4:2.6}" filter="url(#rough)"/><circle r="${rad-5}" fill="none" stroke="#9C2A12" stroke-width="1" opacity=".5" stroke-dasharray="2 4"/>
   <g ${done&&!here?'opacity=".45"':''}>${big?`<g transform="scale(1.35)">${pictogram(n)}</g>`:pictogram(n)}</g>${done&&!here?`<path d="M-12 -12L12 12M12 -12L-12 12" stroke="#3A2016" stroke-width="3" stroke-linecap="round" opacity=".55"/>`:''}
   ${n.contract&&!done?`<g class="cseal" transform="translate(${(-rad+1).toFixed(1)} ${(-rad+3).toFixed(1)})">${SEAL_IC}</g>`:''}${here?`<g class="torchmark" transform="translate(${-rad+2} ${-rad-2})"><path d="M0 14L-3 30" stroke="#3A2214" stroke-width="3.5" stroke-linecap="round"/><path d="M0 -6c2 5 6 8 6 13a6 6 0 0 1-12 0c0-4 3-6 3-9 1 1 2 2 3 2z" fill="#E8902E" stroke="#7A2814" stroke-width=".8"/><path d="M0 4c1 2 3 3 3 6a3 3 0 0 1-6 0c0-2 2-3 2-4z" fill="#F7D27A"/></g>`:''}${seals}${done?'':rw}<text y="${rad+(D_.seals?30:20)}" text-anchor="middle" font-family="EB Garamond,serif" font-size="13" font-weight="600" fill="#2A1A10">${n.type==='event'?'?':(n.enc?ENC[n.enc].name:NODE[n.type].name)}</text></g>`});
 /* three layers: a static background drawn once, the moving bits on their own layers, the routes and nodes on top */
 return {H,svg:`<div class="mstack" style="width:${W}px;height:${H}px"><svg class="mbg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${bg}</svg>${live}<svg class="mfg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="false">
  <path d="M${W/2-120} 24h240l-10 30 10 30h-240l10-30z" fill="#E8D3AC" stroke="#7A2814" stroke-width="2" opacity=".85" filter="url(#rough)"/><text x="${W/2}" y="52" text-anchor="middle" font-family="IM Fell English SC,serif" font-size="30" fill="#2A1A10">Itinerarium</text><text x="${W/2}" y="74" text-anchor="middle" font-family="EB Garamond,serif" font-style="italic" font-size="15" fill="#4E3D2A">${ws?'Chapter II · Act II · The Workshop':eg?'Origins · II · Egypt':'Origins · I · The Cave'}</text>
  ${paths}${nodes}<text x="${W/2}" y="${H-34}" text-anchor="middle" font-family="EB Garamond,serif" font-style="italic" font-size="15" fill="#4E3D2A">${ws?'The city gate':window.W.runAct()==='cabinet'?'The guardroom':eg?'The First Cataract':'Entrance of the cave'}</text></svg></div>`,y:id=>y(window.W.RUN.map[id])}}
function nileMapBg(W,H,nodesXY){const r=seeded(window.W.RUN.seed2||window.W.RUN.seed||5),c=GH.day,rx=y=>W*.5+W*.17*Math.sin(y/H*Math.PI*2.6+.7)+W*.04*Math.sin(y/90);
 const side=(off)=>{let d='';for(let y=-10;y<=H+10;y+=16)d+=(d?'L':'M')+(rx(y)+off).toFixed(1)+' '+y;return d};
 const band=w=>{const L=[],Rr=[];for(let y=-10;y<=H+10;y+=16){L.push((rx(y)-w).toFixed(1)+' '+y);Rr.push((rx(y)+w).toFixed(1)+' '+y)}return 'M'+L.join('L')+'L'+Rr.reverse().join('L')+'Z'};
 let lv='',s=`<rect width="${W}" height="${H}" fill="#EFD7A2"/><g filter="url(#ghWash)">`;
 for(let i=0;i<18;i++)s+=`<ellipse cx="${r()*W}" cy="${r()*H}" rx="${60+r()*120}" ry="${30+r()*60}" fill="${['#E6C88A','#F4E2B8','#DDB878'][i%3]}" opacity=".55"/>`;
 for(let i=0;i<7;i++){const left=i%2===0,y=r()*H,x=left?-20+r()*30:W+20-r()*30;s+=`<ellipse cx="${x}" cy="${y}" rx="${40+r()*30}" ry="${70+r()*60}" fill="#E0AE86" opacity=".8"/><ellipse cx="${x+(left?10:-10)}" cy="${y+10}" rx="${24+r()*16}" ry="${50+r()*40}" fill="#C78E70" opacity=".5"/>`}
 s+=`<path d="${band(78)}" fill="${c.bank}" opacity=".55"/><path d="${band(54)}" fill="#8DB462" opacity=".7"/><path d="${band(24)}" fill="${c.river}"/><path d="${band(10)}" fill="#7DB6CF" opacity=".7"/></g>`;
 /* river sparkle: two static dash layers that cross-fade (opacity runs on the GPU, nothing is redrawn) */
 const dash=o=>`<path d="${side(0)}" fill="none" stroke="${c.riverL}" stroke-width="2" stroke-dasharray="14 26" stroke-dashoffset="${o}" stroke-linecap="round" opacity=".8"/><path d="${side(-9)}" fill="none" stroke="${c.riverL}" stroke-width="1.3" stroke-dasharray="8 30" stroke-dashoffset="${(o*.6).toFixed(0)}" stroke-linecap="round" opacity=".6"/>`;
 const layer=(cls,body)=>`<svg class="mlive ${cls}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${body}</svg>`;
 lv+=layer('mriver',dash(0))+layer('mriver b',dash(20));
 const far=(x,y)=>nodesXY.every(([a,b])=>Math.hypot(a-x,b-y)>48);
 for(let y=10;y<H;y+=26+r()*18){for(const k of[-1,1]){const x=rx(y)+k*(32+r()*34);if(r()<.7&&far(x,y))s+=ghPalm(x,y,16+r()*10,c,r()<.5)}}
 for(let i=0;i<5;i++){const y=60+r()*(H-120),k=r()<.5?-1:1,x=rx(y)+k*(70+r()*20);if(!far(x,y))continue;s+=`<g fill="#F2E2C0" stroke="#9A7A52" stroke-width=".8">${[0,1,2].map(j=>`<rect x="${x+j*9-12}" y="${y-6-j%2*3}" width="8" height="${7+j%2*3}"/>`).join('')}</g>`}
 for(let i=0;i<4;i++){const cx=r()*W,cy=(i+.5)*H/4,ex=110+r()*60,ey=46+r()*20;lv+=`<div class="mlive mcloud" style="left:${(cx-ex).toFixed(0)}px;top:${(cy-ey).toFixed(0)}px;width:${(2*ex).toFixed(0)}px;height:${(2*ey).toFixed(0)}px;animation-delay:-${(i*17).toFixed(0)}s"></div>`}
 return {bg:`<image href="${svgURL(`<svg viewBox="0 0 ${W} ${H}">${s}</svg>`,W,H)}" width="${W}" height="${H}"/>`,live:lv}}
/* Act I map (decision A3): the tall Hereford sheet, 1152 x 3200, as wide as the screen and scrolled only up and down.
   Route and places are drawn in image coordinates over it; the camera shows the top once, then follows the player upward. */
const MAPPA={img:'art/img/map-margins.webp',w:1152,h:3200,cx:576,cy:1700,rx:480,ry:970,J:[572,1588,75],y0:2540,y1:1025,nr:56,k:.85};
/* Act II, The Workshop (v4.4): a bird's-eye view of Florence after the Chain Map, from the city gate up to the Signoria square under the dome. A straight sheet, so the band has one width (ry is huge) and nothing needs to stay free (J far away). The file is 960 x 2667; the numbers are in the 1152 x 3200 frame of the generated sheet. */
/* ys: one height per row, so no place stands in the Arno: the start on the hillside road below the gate, the wall, two rows of gardens and palaces, the Ponte Vecchio, two rows on the river banks (banks), the city, and the Signoria square. The wide water below the Ponte Vecchio stays free. */
const WSMAP={img:'art/img/map-workshop.webp',w:1152,h:3200,cx:576,cy:1650,rx:420,ry:1e6,J:[-9999,-9999,0],y0:2650,y1:790,ys:[2650,2480,2310,2140,1636,1440,1290,1080,935,790],banks:{5:{L:[95,217,339],R:[931,1056]},6:{L:[95,251,408],R:[890,1056]}},nr:56,k:.85};
/* rows that stand in the river put their places on the two banks, in lane order: 1 left; 2 one each side; 3 two left, one right; 4 two each side; 5 all slots */
function bankSlots(b,n){const L=b.L,R=b.R;return n<=1?[L[2]]:n===2?[L[2],R[0]]:n===3?[L[1],L[2],R[0]]:n===4?[L[1],L[2],R[0],R[1]]:[L[0],L[1],L[2],R[0],R[1]]}
/* Act III (v5.7): a tall atlas sheet after the Amsterdam map makers of the 1630s, from a Dutch harbour across the sea and up a river to the castle city */
const CBMAP={img:'art/img/map-cabinet.webp',w:1152,h:3200,cx:576,cy:1650,rx:410,ry:1e6,J:[-9999,-9999,0],y0:2700,y1:800,ys:[2700,2490,2280,2070,1860,1650,1440,1230,1020,800],nr:56,k:.85};
const mapCfg=()=>{const k=window.W.runAct();return k==='margins'?MAPPA:k==='workshop'?WSMAP:k==='cabinet'?CBMAP:null};
let MAPCAM=0;
function mappaXY(n,rows,M=MAPPA){const y0=M.ys&&M.ys.length===rows?M.ys[n.row]:M.y0+(M.y1-M.y0)*n.row/Math.max(1,rows-1),t=(y0-M.cy)/M.ry,hwT=M.rx*Math.sqrt(Math.max(0,1-t*t)),hw=Math.max(.8*M.rx,hwT);
 let off=(n.lane-.5)*2*M.k*hw;off=Math.sign(off)*Math.min(Math.abs(off),hwT-30);const x=M.cx+off;let y=y0;
 /* Jerusalem stays free: a place that would cover it moves just above or below the city */
 const clear=M.J[2]+M.nr*(n.type==='guard'?1.3:1)+14;if(Math.hypot(x-M.J[0],y-M.J[1])<clear)y=y<=M.J[1]?M.J[1]-clear:M.J[1]+clear;return [x,y]}
function mappaMap(W,M=MAPPA){RUN=window.W.RUN,map=RUN.map,rows=Math.max(...map.map(n=>n.row))+1,H=Math.round(W*M.h/M.w),R_=RUN.over?[]:reachable(),cur=RUN.pos,vis=RUN.visited,S=M.nr/27;
 const P=map.map(n=>mappaXY(n,rows,M)),f=v=>v.toFixed(0);
 if(M.banks&&M.ys&&M.ys.length===rows)for(const r in M.banks){const ids=map.filter(n=>n.row===+r).sort((a,b)=>a.lane-b.lane).map(n=>n.id),xs=bankSlots(M.banks[r],ids.length);ids.forEach((id,k)=>{P[id]=[xs[Math.min(k,xs.length-1)],M.ys[+r]]})}
 let s=`<defs><filter id="mmInk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter><radialGradient id="mmCalm"><stop offset="0" stop-color="#F3E8CC" stop-opacity=".7"/><stop offset=".55" stop-color="#F3E8CC" stop-opacity=".35"/><stop offset="1" stop-color="#F3E8CC" stop-opacity="0"/></radialGradient></defs>`;
 /* soft vellum under each place so the busy drawing never fights the route */
 s+=map.map((n,i)=>`<circle cx="${f(P[i][0])}" cy="${f(P[i][1])}" r="${f((n.type==='guard'?2.9:2.3)*M.nr)}" fill="url(#mmCalm)"/>`).join('');
 let walked='';s+='<g filter="url(#mmInk)" fill="none" stroke-linecap="round">';
 map.forEach(a=>a.out.forEach(bi=>{const [x1,y1]=P[a.id],[x2,y2]=P[bi],mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,k=((a.id+bi)%2?1:-1)*L*.06;
  const d=`M${f(x1)} ${f(y1)}Q${f(mx-dy/L*k)} ${f(my+dx/L*k)} ${f(x2)} ${f(y2)}`,wi=vis.indexOf(a.id),taken=wi>-1&&vis[wi+1]===bi;
  if(taken)walked+=`<path d="${d}" stroke="#7E1A0C" stroke-width="17"/>`;
  else s+=`<path class="e${a.id}_${bi}" data-l="${f(L*1.02)}" d="${d}" stroke="#A8321E" stroke-width="10" stroke-dasharray="24 19" opacity="${cur===a.id?1:.8}"/>`}));
 s+=walked+'</g>';
 map.forEach((n,i)=>{const [X,Y]=P[i],big=n.type==='guard',can=R_.includes(n.id),done=vis.includes(n.id),here=cur===n.id,D_=NODE[n.type],se=D_.seals||0;
  /* the reward stays visible on the places you can reach next; the rest show it on tap */
  let tag='';if(can){const t=rewardTag(n),bw=t.t.length>2?38:30;tag=`<g transform="translate(14 -40) scale(.72)"><rect x="0" y="-11" width="${bw}" height="22" rx="11" fill="#1A140F" stroke="#C9A24A" stroke-width="1.2"/>${t.ic==='card'?'<rect x="6" y="-6.5" width="8" height="12" rx="1.5" fill="#EADFC4" stroke="#C9A24A" stroke-width=".8"/>':t.ic==='heal'?'<path d="M10 -6v12M4 0h12" stroke="#9FD8B4" stroke-width="2.4" stroke-linecap="round"/>':''}<text x="${t.ic==='?'?15:(t.t.length>2?26:22)}" y="5" text-anchor="middle" font-family="IM Fell English SC,serif" font-size="15" fill="#F1D58A">${t.t}</text></g>`}
  const seals=Array.from({length:se},(_,j)=>`<circle cx="${(j-(se-1)/2)*7}" cy="26" r="3.2" fill="#9C2A12" stroke="#4A1208" stroke-width=".9"/>`).join('');
  s+=`<g class="mnode${can?' can':''}${done?' done':''}${here?' here':''}" data-node="${n.id}" transform="translate(${f(X)} ${f(Y)}) scale(${(S*(big?1.3:1)).toFixed(3)})"><circle r="30" fill="#1A120D" opacity=".35" transform="translate(0 3)"/><circle r="27" fill="#F1E6C8" stroke="${here?'#F1D58A':'#14100C'}" stroke-width="${here?3.5:2.2}"/><circle r="22.5" fill="none" stroke="#C9A24A" stroke-width="1.8"/>`+
   `<g ${done&&!here?'opacity=".4"':''} transform="scale(.8)">${pictogram(n)}</g>`+(n.contract&&!done?`<g transform="translate(-25 -23) scale(1.15)">${SEAL_IC}</g>`:'')+(done&&!here?'<path d="M-10 -10L10 10M10 -10L-10 10" stroke="#3A2016" stroke-width="3" stroke-linecap="round" opacity=".6"/>':'')+seals+
   (here?'<g transform="translate(22 -24) scale(.68)"><path d="M0 34V-26" stroke="#3A2214" stroke-width="5" stroke-linecap="round"/><path d="M2 -26h30l-8 9 8 9H2z" fill="#B5321E" stroke="#14100C" stroke-width="2.5"/></g>':'')+tag+'<circle r="40" fill="transparent"/></g>'});
 /* gold halos live on their own small HTML layer: nothing animates inside the large SVG */
 const halos=R_.map(id=>{const r=(map[id].type==='guard'?1.3:1)*M.nr+16;return `<i class="mhalo" style="left:${(P[id][0]/M.w*100).toFixed(2)}%;top:${(P[id][1]/M.h*100).toFixed(2)}%;width:${(2*r/M.w*100).toFixed(2)}%"></i>`}).join('');
 return {H,W,svg:`<div class="mstack mappa" style="width:${W}px;height:${H}px"><img class="mimg${artReady(M.img)?'':' fadein'}" src="${M.img}" alt="" decoding="async" draggable="false"><div class="mhalos">${halos}</div><svg class="mfg" viewBox="0 0 ${M.w} ${M.h}" aria-hidden="false">${s}</svg></div>`,y:id=>P[id][1]*H/M.h}}
function camTo(sc,top,ms){const t0=sc.scrollTop,st=performance.now(),id=++MAPCAM;if(TURBO||!ms||matchMedia('(prefers-reduced-motion: reduce)').matches){sc.scrollTop=top;return}
 const step=now=>{if(id!==MAPCAM)return;const q=Math.min(1,(now-st)/(ms*SPEED)),e=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;sc.scrollTop=t0+(top-t0)*e;if(q<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function mappaCamera(sc,m,first,M=MAPPA){const RUN=window.W.RUN,start=RUN.pos===null,row0=RUN.map.find(n=>n.row===0),hereY=start?m.y(row0.id):m.y(RUN.pos),cam=y=>Math.max(0,y-sc.clientHeight*.7);
 /* a touch or the wheel hands the camera back to the player */
 const stop=()=>{MAPCAM++};sc.addEventListener('pointerdown',stop,{passive:true});sc.addEventListener('wheel',stop,{passive:true});
 const v=RUN.visited,prev=v.length>1?v[v.length-2]:null;
 if(first&&start){sc.scrollTop=0;const id=++MAPCAM;setTimeout(()=>{if(id===MAPCAM)camTo(sc,cam(hereY),2600)},TURBO?0:1100)}
 else{sc.scrollTop=cam(prev!==null&&!first?m.y(prev):hereY);if(prev!==null&&!first){const id=++MAPCAM;setTimeout(()=>{if(id===MAPCAM)camTo(sc,cam(hereY),900)},TURBO?0:250)}}
 const b=$('#mWholeB');if(b)b.onclick=()=>{audio();MAPCAM++;const w=sc.classList.toggle('whole'),st=sc.querySelector('.mstack');b.textContent=w?'Journey':'Whole map';
  if(w){const ww=Math.min(m.W,(sc.clientHeight-8)*M.w/M.h);st.style.width=ww+'px';st.style.height=(ww*M.h/M.w)+'px'}else{st.style.width=m.W+'px';st.style.height=m.H+'px';sc.scrollTop=cam(hereY)}}}
/* fetch the page and drawings of the fights in reach in the background, so a Margins fight never opens on bare oak */
/* art preloading (v4.6.1, Louis: backgrounds came in late, in fights and on the big map). The next fights' pages and figures
   are fetched and decoded as soon as the map opens and kept ready (KEEP, the 16 most recent); the rest of the act's fights
   download in idle time; act maps load before they are needed. A page that is still loading fades in instead of popping. */
const WARMED=new Set(),KEEP=new Map(),idle=f=>(window.requestIdleCallback||(g=>setTimeout(g,300)))(f);
function warmArt(u,keep){if(!u)return;if(keep){if(KEEP.has(u)){const i=KEEP.get(u);KEEP.delete(u);KEEP.set(u,i);return}const i=new Image();i.decoding='async';try{i.fetchPriority='high'}catch(_){}i.src=u;if(i.decode)i.decode().catch(()=>{});KEEP.set(u,i);WARMED.add(u);while(KEEP.size>16)KEEP.delete(KEEP.keys().next().value);return}
 if(WARMED.has(u))return;WARMED.add(u);const i=new Image();i.decoding='async';i.src=u}
const artReady=u=>{const i=KEEP.get(u);return !!(i&&i.complete&&i.naturalWidth)};
function encArt(k){const E=ENC[k];if(!E)return[];const fs=E.foes.map(f=>FOES[f]),a0=fs[0]&&fs[0].art;const pg=['workshop','margins','cabinet'].includes(E.act)?pageOf(E.act,a0):null;const urls=[pg&&pg.img];
 fs.forEach(d=>{const A=EART[d.skin||d.art];if(A){if(A.img)urls.push(A.img);if(A.aim)urls.push(A.aim);if(A.rig)A.rig.parts.forEach(p=>urls.push(p.src))}});return urls.filter(Boolean)}
/* v4.6.2 (Louis: the enemies now came later): the rest of the act no longer downloads all at once. It queues behind the
   next fights' art, one file at a time at low priority, and waits while a fight is on. */
const WQ=[];let wqBusy=false;
function pumpWarm(){if(wqBusy||!WQ.length)return;const S=window.W.S;if(S&&!S.over){setTimeout(pumpWarm,2000);return}const u=WQ.shift();if(WARMED.has(u)){pumpWarm();return}
 WARMED.add(u);wqBusy=true;const i=new Image();i.decoding='async';try{i.fetchPriority='low'}catch(_){}i.onload=i.onerror=()=>{wqBusy=false;idle(pumpWarm)};i.src=u}
function warmAct(ready){const R1=window.W.RUN;if(!R1||!R1.map)return;const all=Object.values(R1.map).map(n=>n&&n.enc).filter(Boolean);
 all.forEach(k=>encArt(k).forEach(u=>{if(!WARMED.has(u)&&!WQ.includes(u))WQ.push(u)}));if((R1.act||1)===1&&window.W.runActs()>1&&!WQ.includes(WSMAP.img))WQ.push(WSMAP.img);if((R1.act||1)===2&&window.W.runActs()>2&&!WQ.includes(CBMAP.img))WQ.push(CBMAP.img);
 Promise.all(ready||[]).then(()=>idle(pumpWarm))}
function warmMargins(encs,evs){const mk=window.W.runAct()==='workshop'?'workshop':'margins';if(window.W.RUN&&window.W.RUN.deck.some(x=>x.id==='masterpiece'))for(let k=1;k<=5;k++){const u=MP[mk].img(k);if(!WARMED.has(u)){WARMED.add(u);const i=new Image();i.decoding='async';i.src=u}}
 for(const e0 of evs||[]){const e=mk==='workshop'&&EV_IMG['ws-'+e0]?'ws-'+e0:mk==='cabinet'&&EV_IMG['cb-'+e0]?'cb-'+e0:e0;if(EV_IMG[e]&&!WARMED.has(EV_IMG[e])){WARMED.add(EV_IMG[e]);const i=new Image();i.decoding='async';i.src=EV_IMG[e]}}
 const ready=[];for(const k of encs)encArt(k).forEach(u=>{warmArt(u,true);const i=KEEP.get(u);if(i)ready.push(i.decode?i.decode().catch(()=>{}):Promise.resolve())});warmAct(ready)}
// map music and the pieces the next fights may need (S1)
// map music by act: the Margins have the map piece over the scriptorium, the Workshop the Florence piece over the workshop (v5.1)
const SND_ACT={margins:{map:'map',fight:'fight',boss:'plague',foe:'plague'},workshop:{map:'wsmap',fight:'wsfight',boss:'bonfire',foe:'bonfire'},cabinet:{map:'cbmap',fight:'cbfight',boss:'cbwar',foe:'war'}};
function sndMap(){const R1=window.W.RUN,A=SND_ACT[window.W.runAct()];SND.scene(A&&!R1.over?A.map:'off');if(!A||R1.over)return;try{const enc=reachable().map(id=>R1.map[id].enc).filter(Boolean);if(enc.length)SND.warm(A.fight);if(enc.some(k=>ENC[k]&&ENC[k].foes.includes(A.foe)))SND.warm(A.boss)}catch(e){}}
function showMap(first){ROOM.hide();colNote();const ov=$('#mapOv');sndMap();ov.classList.add('on');const AK=window.W.runAct();ov.classList.toggle('eg',AK==='egypt');$('#evOv').classList.toggle('eg',AK==='egypt'||AK==='workshop');const W=Math.min(app.clientWidth,480);const MC=mapCfg(),mm=!!MC;ov.classList.toggle('mm',mm);ov.classList.toggle('ws',AK==='workshop');const m=mm?mappaMap(W,MC):mapSVG(W);try{if(MC&&!window.W.RUN.over)warmMargins(reachable().map(id=>window.W.RUN.map[id].enc).filter(Boolean),reachable().map(id=>{const n=window.W.RUN.map[id];return n.ev||n.type}).filter(Boolean))}catch(e){}
 ov.innerHTML=`<div class="mhead"><div><b>Vitality</b> <span>${window.W.RUN.hp} / ${window.W.RUN.max}</span><div class="bar"><i style="width:${window.W.RUN.hp/window.W.RUN.max*100}%"></i></div></div>${curioRow()}<span class="purse" aria-label="${window.W.RUN.duc||0} Ducats">${ducIc(window.W.RUN.duc||0)}</span><button class="btn sm" id="mDeckB">${ic('draw','#F1D58A',2,15)} Deck ${window.W.RUN.deck.length}</button><button class="iconbtn" id="mMenuB" aria-label="Menu">${ic('map','#D9CCAE',2,18)}</button></div>
  <div class="mwrap"><div class="mscroll" id="mScroll">${m.svg}</div><div class="mapvig"></div>${mm?'<button class="btn sm mwhole" id="mWholeB">Whole map</button>':''}</div><div class="minfo" id="mInfo"></div>`;
 const sc=$('#mScroll'),mi=sc.querySelector('.mimg.fadein');if(mi){if(mi.complete&&mi.naturalWidth)mi.classList.remove('fadein');else mi.addEventListener('load',()=>mi.classList.remove('fadein'),{once:true})}if(mm){warmArt(MC.img,true);mappaCamera(sc,m,first,MC)}else{const focus=window.W.RUN.pos===null?m.H:m.y(window.W.RUN.pos);sc.scrollTop=Math.max(0,focus-sc.clientHeight*.7)}
 if(first)anim(sc,[{opacity:0,filter:'blur(6px) sepia(1)'},{opacity:1,filter:'none'}],{duration:900});
 sc.onclick=ev=>{const g=ev.target.closest('.mnode');if(!g)return;audio();nodeInfo(+g.dataset.node)};
 $('#mDeckB').onclick=()=>{audio();runDeckSheet()};document.querySelectorAll('#mapOv .cur').forEach(b=>b.onclick=()=>{audio();curioToast(b.dataset.cur)});$('#mMenuB').onclick=()=>{audio();runMenu()};
 const R_=reachable();if(R_.length===1&&!window.W.RUN.over)setTimeout(()=>nodeInfo(R_[0]),first?600:250)}
function nodeInfo(id){const n=W.RUN.map[id],pil=n.type==='event'&&n.ev&&CX[n.ev]&&(W.RUN.curios||[]).includes('pilgrim'),D_=pil?{...NODE.event,seals:0,txt:'Your Pilgrim Badge tells you what waits here'}:NODE[n.type],can=reachable().includes(id)&&!W.RUN.over;sfx.swish();
 const seals=D_.seals===null?'Danger unknown':D_.seals?`${'●'.repeat(D_.seals)} danger`:'Safe';
 const extra=(n.type==='find'?`<p class="small">${fmtPlain(CARDS[n.card].text)}</p>`:n.enc?`<p class="small">${ENC[n.enc].foes.map(f=>FOES[f].name+' ('+FOES[f].vit+' / '+FOES[f].mys+')').join(', ')} · ${FOES[ENC[n.enc].foes[0]].trait}</p>`:'')+(n.contract?`<p class="small ctline"><svg viewBox="-11 -11 22 22" width="18" height="18" aria-hidden="true">${SEAL_IC}</svg><b>Contract:</b> ${W.CONTRACT_GOALS[n.contract.goal]}. Pays ${contractPayText(n.contract.x)}.</p>`:'');
 $('#mInfo').innerHTML=`<div class="mcard"><h3>${nodeTitle(n)}</h3><p><span class="seal">${seals}</span> · ${D_.txt}</p>${extra}<div class="row">${can?`<button class="btn" id="mGo">Travel</button>`:`<span class="small">${W.RUN.visited.includes(id)?'Visited':'Not on your route'}</span>`}<button class="btn quiet sm" id="mX">Close</button></div></div>`;
 const mi=$('#mInfo');mi.classList.add('on');anim(mi.firstChild,[{transform:'translateY(30px)',opacity:0},{transform:'none',opacity:1}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'});
 $('#mX').onclick=()=>mi.classList.remove('on');if(can)$('#mGo').onclick=()=>travel(id)}
async function travel(id){const n=W.RUN.map[id];if(W.RUN.pos!==null&&!TURBO&&(W.RUN.act||1)===1){$('#mInfo').classList.remove('on');const p=document.querySelector(`#mScroll path.e${W.RUN.pos}_${id}`);
  if(p){const L=+p.dataset.l||400,q=p.cloneNode();q.removeAttribute('class');q.removeAttribute('stroke-dasharray');q.setAttribute('stroke','#7E1A0C');q.setAttribute('stroke-width','17');q.setAttribute('opacity','1');q.style.strokeDasharray=L;q.style.strokeDashoffset=L;p.parentNode.appendChild(q);sfx.tick&&sfx.tick(2);await anim(q,[{strokeDashoffset:L},{strokeDashoffset:0}],{duration:650,easing:'ease-out'})}await wait(150)}
 else if(W.RUN.pos!==null&&!TURBO){const ds=[...document.querySelectorAll(`#mScroll .e${W.RUN.pos}_${id}`)];$('#mInfo').classList.remove('on');for(const d of ds){d.setAttribute('fill','#F1D58A');d.setAttribute('r','4');d.setAttribute('opacity','1');sfx.tick&&sfx.tick(2);await wait(45)}await wait(150)}sfx.page();
 const ov=$('#mapOv');await anim(ov,[{opacity:1},{opacity:0,filter:'blur(4px)'}],{duration:380});ov.classList.remove('on');ov.style.filter='';ov.style.opacity='';
 const t=W.travel(id);if(t.kind==='fight')return t.done;
 if(n.type==='refuge')return refugeScreen();if(n.type==='pal')return palScreen();if(n.type==='find')return findScreen(n);if(n.type==='shop')return shopScreen(n);if(n.type==='resto')return restoScreen();
 if(n.type==='event')return({weighing:weighingScreen,scribe:scribeScreen,reeds:reedsScreen,bales:()=>balesScreen(n),razor:razorScreen,dance:danceScreen,loved:lovedScreen,dignity:dignityScreen,patron:patronScreen,wager:wagerScreen,demon:demonScreen,stilllife:stilllifeScreen}[n.ev]||platoScreen)()}
function backToMap(){$('#evOv').classList.remove('on');closeSheet();if(W.backToMap()==='defeat')return runDefeat();showMap(false)}
function runAfterFight(){const r=W.runAfterFight();if(r==='transition')return actTransition();if(r==='complete')return actComplete();showMap(false)}
function evScreen(html){const ov=$('#evOv');ov.innerHTML=`<div class="evpage">${html}</div>`;ov.classList.add('on');ov.scrollTop=0;anim(ov.firstChild,[{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});return ov}
const upgradable=W.upgradable;
function upText(x){return fmtPlain(W.C.upgradedText(CARDS[x.id]))}
function deckPick(title,filter,max,note,showUp){return new Promise(res=>{const idx=W.RUN.deck.map((x,i)=>i).filter(i=>filter(W.RUN.deck[i]));const sel=new Set();
 const draw=()=>{sheet(`<h2>${title}</h2><p class="small">${note||''}</p><div class="col">${idx.map(i=>{const x=W.RUN.deck[i],d=CARDS[x.id];return `<button class="opt${sel.has(i)?' sel':''}" data-pi="${i}">${d.name}${x.up?'+':''}${showUp?' → '+d.name+'+':''}<small>${showUp?upText(x):fmtPlain(d.text)}</small></button>`}).join('')||'<p>No card qualifies.</p>'}</div>
  <div class="row" style="margin-top:12px"><button class="btn" id="pOk" ${sel.size||!idx.length?'':'disabled'}>${idx.length?'Confirm':'Continue'}${max>1&&idx.length?` (${sel.size} / ${Math.min(max,idx.length)})`:''}</button><button class="btn quiet" id="pNo">Back</button></div>`,true);
  $('#sheet').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.pi){const i=+b.dataset.pi;if(sel.has(i))sel.delete(i);else{if(max===1)sel.clear();if(sel.size<max)sel.add(i)}keep(draw)}
   if(b.id==='pOk'){closeSheet();res([...sel])}if(b.id==='pNo'){closeSheet();res(null)}}};draw()})}
function deckLine(){return `<p class="small" style="text-align:center">Vitality ${W.RUN.hp} / ${W.RUN.max} · ${W.RUN.deck.length} cards</p>`}
function refugeScreen(){const h=Math.round(W.RUN.max*REFUGE_HEAL),can=W.RUN.deck.some(upgradable),nd=W.RUN.map[W.RUN.pos],ww=nd&&nd.wagerWon;
 evScreen(`${placeImg('refuge')||refugeArt}<h2>Refuge</h2>${ww?`<p class="wagerwon"><b>The sealed box opens.</b> The stranger's wager pays: ${ww.card?`the rare card ${CARDS[ww.card].name} joins your deck`:`the curiosity ${CURIO[ww.curio].name} is yours`}.</p>`:''}<p>${actOne()?'The guest house of an abbey. A brother brings soup and bread, and asks for nothing.':inWs()?'A small tavern across the river. The host brings soup, bread and a jug of wine, and asks only that you sit by the fire.':inCb()?'An inn by the canal. The innkeeper\'s wife brings soup, bread and a jug of beer, and the dog makes room for you by the fire.':'A dry ledge, a small fire. For a while nothing hunts you.'}</p>${deckLine()}
  <div class="col"><button class="opt" id="rHeal">Rest<small>Heal ${h} Vitality${W.RUN.hp>=W.RUN.max?' (you are unhurt)':''}.</small></button><button class="opt" id="rUp" ${can?'':'disabled'}>Improve a card<small>${can?'Upgrade one Strike, Guard or Study card: +2 damage, +2 Guard or +1 Insight.':'No card can be improved.'}</small></button></div>`);
 $('#rHeal').onclick=async()=>{audio();const g=W.refugeRest().healed;sfx.chime();toast(g?`+${g} Vitality`:'You rest');await wait(500);backToMap()};
 $('#rUp').onclick=async()=>{audio();const p=await deckPick('Improve a card',upgradable,1,'The upgraded numbers are shown.',true);if(!p||!p.length)return;const x=W.RUN.deck[p[0]];W.upgradeAt(p[0],'refuge:upgrade');sfx.chime();toast(CARDS[x.id].name+'+');await wait(400);backToMap()}}
function palScreen(){const a1=actOne(),ws=inWs(),pi=placeImg('pal');evScreen(`${pi}<svg viewBox="0 0 320 150" class="evart${pi?' gone':''}" aria-hidden="true"><rect width="320" height="150" fill="url(#rockG)"/><rect width="320" height="150" filter="url(#grain)" opacity=".5"/><g opacity=".5" filter="url(#pigment)"><g transform="translate(110 80) rotate(-8) scale(.5)" fill="#7A2814">${HAND}</g><g transform="translate(210 74) rotate(10) scale(.46)" fill="#5A3B24" opacity=".6">${HAND}</g></g><g stroke="#EAD6A8" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M80 40L150 120M96 34L166 112M180 40L250 118"/></g><rect width="320" height="150" fill="url(#vig)"/></svg>
 <h2>Palimpsest</h2><p>${a1?'A monk scrapes an old page clean to write on it again. Something of the older work still shows through.':ws?'In a corner of the workshop an apprentice scrapes an old panel smooth to paint it again. An earlier figure still shows through.':inCb()?'A studio assistant scrapes an old canvas to paint on it again. Under the knife an earlier face looks out.':'An older painting shows through a newer one. Someone scraped the wall to paint again.'}</p>${deckLine()}
 <div class="col"><button class="opt" id="pScr">Scrape a card<small>Remove one card from your deck for this run.</small></button><button class="opt" id="pLeave">${a1?'Leave the page as it is':ws?'Leave the panel as it is':'Leave the wall as it is'}<small>Nothing happens.</small></button></div>`);
 // in The Margins the visit adds the Palimpsest to the Codex (the Archimedes Palimpsest), quietly, as the events do
 const cx=()=>{if(a1&&W.codexUnlock('palimpsest'))setTimeout(()=>toast('New Codex entry: Palimpsest'),650)};
 $('#pScr').onclick=async()=>{audio();if(W.RUN.deck.length<=5){toast('Your deck is too thin to scrape');return}const p=await deckPick('Scrape a card',()=>true,1,'This card leaves your deck for the rest of the run.');if(!p||!p.length)return;const x={id:W.palScrape(p[0]).card};sfx.shatter();toast(CARDS[x.id].name+' is scraped away');cx();await wait(500);backToMap()};
 $('#pLeave').onclick=()=>{audio();cx();backToMap()}}
function findScreen(n){const id=n.card,a1=actOne();evScreen(`${placeImg('find')}<h2>Find</h2><p>${a1?'In an empty scriptorium a book chest stands open. One volume is still inside.':inWs()?'In an empty workshop at night a painted chest stands open. One portfolio is still inside.':inCb()?'In an empty art cabinet at night a collector\'s chest stands open, its drawers pulled out. One portfolio is still inside.':W.runAct()==='egypt'?'Half buried in the sand, something waits.':'Half buried in the floor of the cave, something waits.'}</p><div class="findcard" id="fCard">${fullHTML(id)}</div>${deckLine()}
 <div class="col"><button class="btn" id="fTake">Take ${CARDS[id].name}</button><button class="btn quiet" id="fLeave">Leave it</button></div>`);
 const fc=$('#fCard'),k=Math.min(1,(Math.min(app.clientWidth,480)-60)/360)*.78;fc.style.cssText=`width:${360*k}px;height:${504*k}px;margin:8px auto`;fc.firstChild.style.transform=`scale(${k})`;fc.firstChild.style.transformOrigin='0 0';
 anim(fc,[{transform:'rotateY(90deg) scale(.8)'},{transform:'none'}],{duration:500,easing:'cubic-bezier(.2,.8,.2,1)'});
 $('#fTake').onclick=async()=>{audio();W.findTake(n);sfx.chime();const r=R(fc);sparksIn($('#evOv'),r.cx,r.cy,16);await wait(600);backToMap()};
 $('#fLeave').onclick=()=>{audio();backToMap()}}
function platoScreen(){const studies=W.RUN.deck.filter(x=>CARDS[x.id].type==='Study'&&upgradable(x)).length;
 const o=(id,t,s,ok)=>`<button class="opt" id="${id}" ${ok?'':'disabled'}><b>${t}</b><small>${s}</small></button>`;
 evScreen(`${platoArt}<h2>The Cave</h2><p>Figures sit chained, watching shadows on the wall. Behind them, a narrow passage leads up toward daylight.</p>${deckLine()}
  <div class="col">${o('e1','Stay and watch','Heal 10 Vitality. Add Comfortable Illusion to your deck (cheap Guard that adds a Doubt, cannot be inked).',true)}
  ${o('e2','Climb toward the light',`Lose 6 Vitality. Upgrade two Study cards.${studies?'':' You have no Study card to upgrade.'}`,W.RUN.hp>6)}
  ${o('e3','Return to free the others','Lose 12 Vitality. Gain a rare Philosophers card.',W.RUN.hp>12)}</div>`);
 const done=async(txt,res)=>{const fresh=res.fresh;sfx.bell();
  evScreen(`${platoArt}<h2>The Cave</h2><p>${txt}</p>${deckLine()}<div class="codexnote"><span class="initial">I</span>${fresh?'<b>New Codex entry.</b> ':''}${CX.plato.codex}</div><div class="col"><button class="btn" id="eOn">Continue</button></div>`);
  const ini=document.querySelector('#evOv .initial');if(ini){const r=R(ini);sparksIn($('#evOv'),r.cx,r.cy,12)}$('#eOn').onclick=()=>{audio();backToMap()}};
 $('#e1').onclick=async()=>{audio();const r=W.plato('stay');done(`You stay. The shadows are pleasant, and you rest (+${r.healed} Vitality). Comfortable Illusion joins your deck.`,r)};
 $('#e2').onclick=async()=>{audio();sfx.hurt();const n=W.RUN.deck.filter(W.platoStudy).length;let p=[];
  if(n)p=await deckPick('Upgrade two Study cards',W.platoStudy,2,'Choose up to two.',true)||[];const r=W.plato('climb',p),names=r.names;
  done(`The climb is steep (-6 Vitality). The light hurts, then it clears.${names.length?' '+names.join(' and ')+'.':' You had nothing to sharpen.'}`,r)};
 $('#e3').onclick=async()=>{audio();const r=W.plato('free');sfx.hurt();
  done(`You go back down into the dark (-12 Vitality). Not all of them want to leave. ${CARDS[r.card].name} joins your deck.`,r)}}
function runSummary(){const t=W.RUN.gained.map(id=>CARDS[id].name);const np=W.colState().pend.length;W.colNew=0;return `${deckNudge()}${np?`<div class="nudge">${np>1?`<b>${np} new pieces</b> wait`:'<b>A new piece</b> waits'} in the Wunderkammer.</div>`:''}<div class="stats"><span>Route</span><span>${W.RUN.visited.length} ${W.RUN.visited.length===1?'place':'places'}</span><span>Vitality</span><span>${Math.max(0,W.RUN.hp)} / ${W.RUN.max}</span><span>Deck</span><span>${W.RUN.deck.length} cards</span><span>Cards gained</span><span>${t.length}</span><span>Upgraded</span><span>${W.RUN.upgraded.length}</span><span>Scraped</span><span>${W.RUN.removed.length}</span></div>${t.length?`<p class="small">Gained: ${t.join(', ')}.</p>`:''}`}
async function actComplete(){W.actComplete();sfx.chord();const a1=(W.RUN.act||1)===1,cb=W.runAct()==='cabinet',mpk=a1?'margins':W.runAct()==='workshop'?'workshop':cb?'cabinet':'';
 const ov=evScreen(`${mpk?`<img class="evart" alt="" src="${MP[mpk].img(5)}" width="880" height="605">`:''}<svg viewBox="0 0 320 120" class="evart${mpk?' gone':''}" aria-hidden="true"><rect width="320" height="120" fill="url(#rockG)"/><rect width="320" height="120" filter="url(#grain)" opacity=".5"/><g transform="translate(70 18) scale(.9)"><path d="${AUR_B}" fill="#8E3A1E" opacity=".85" filter="url(#pigment)"/><path d="${AUR_B}" fill="none" stroke="#1A120D" stroke-width="2.4" filter="url(#rough)"/><path d="${AUR_H}" fill="none" stroke="#1A120D" stroke-width="4" stroke-linecap="round"/></g><rect width="320" height="120" fill="url(#vig)"/></svg>
  <h2>${a1?'The last page':cb?'The cabinet is full':W.runAct()==='workshop'?'The fire dies down':'Act II complete'}</h2><p>${cb?'The war is over and the plunder stops. The last pieces find their places on the shelves, and for a moment the room is complete: your journey through Chapter II ends here.':a1?'The plague passes, and the candles burn down over the last page of the book. The next one, a workshop in Florence, is not yet bound: your journey ends here, for now.':W.runAct()==='workshop'?'The crowd scatters and the square falls quiet. Ahead lies the age of the cabinets, Rome and Amsterdam, not yet in this build: your journey ends here, for now.':'The sun rises over the Delta. Ahead lie the cities of the two rivers, where the first laws were written. Mesopotamia waits in the next act, not yet in this prototype.'}</p>${runSummary()}<div id="ptHost"></div>
  <div class="col">${endDeckBtn()}<button class="btn" id="aNew">New run</button><button class="btn quiet" id="aSet">Back to the Wunderkammer</button></div>`);
 const r=R(ov.querySelector('h2'));sparksIn(ov,r.cx,r.cy,30);runEndButtons(true)}
function runDefeat(){W.runDefeat();
 const a=W.RUN.act||1,[dh,dp]=a===1?['The candle goes out','The page closes over you. Your journey ends here.']:W.runAct()==='cabinet'?['The candle gutters out','The beam passes on and leaves you in the dark. Your journey ends here.']:W.runAct()==='workshop'?['The light fails','The panel stays unfinished. Your journey ends here.']:['The lamp goes out','The desert keeps what it takes. Your journey ends here.'];
 const ov=evScreen(`<h2>${dh}</h2><p>${dp}</p>${runSummary()}<div id="ptHost"></div><div class="col">${endDeckBtn()}<button class="btn" id="aNew">New run</button><button class="btn quiet" id="aSet">Back to the Wunderkammer</button></div>`);runEndButtons(false)}
function runEndButtons(won){const h=$('#ptHost');if(h&&window.PT)PT.questions(h,won);
 $('#aNew').onclick=()=>{audio();$('#evOv').classList.remove('on');startRun()};$('#aSet').onclick=()=>{audio();$('#evOv').classList.remove('on');W.RUN=null;saveRun();setupSheet()};
 {const d=$('#aDeck');if(d)d.onclick=()=>{audio();$('#evOv').classList.remove('on');W.RUN=null;saveRun();setupSheet();ROOM.dealer('cards')}}}
// the run's end screens lead straight to the deck builder when the Fragments buy something
function endDeckBtn(){const n=W.affordCount(launchIds());return n?`<button class="btn" id="aDeck">Unlock cards at the dealer</button>`:''}
function runDeckSheet(){const cnt={};W.RUN.deck.forEach(x=>{const k=x.id+(x.up?'+':'');cnt[k]=(cnt[k]||0)+1});
 sheet(`<h2>Run deck</h2><p class="small">${W.RUN.deck.length} cards. Tap a card to read it.</p><ul class="list">${Object.keys(cnt).sort().map(k=>{const id=k.replace('+',''),up=k.endsWith('+');return `<li data-show="${k}"><b>${cnt[k]}×</b><span>${CARDS[id].name}${up?'+':''} <span class="small">· ${up?upText({id}):fmtPlain(CARDS[id].text)}</span></span></li>`}).join('')}</ul><div class="row" style="margin-top:12px"><button class="btn" data-close>Close</button></div>`);
 $('#sheet').onclick=ev=>{const li=ev.target.closest('[data-show]');if(li){listZoom(li)}if(ev.target.closest('[data-close]'))closeSheet()}}
function runMenu(){sheet(`<h2>Menu</h2><p class="small">${VERSION} · Cave run · start deck ${W.RUN.deckName}</p><div class="col"><button class="btn" id="rmDeck">View run deck</button><button class="btn" id="rmSpeed">Animations: ${SPEED<1?'fast':'normal'}</button><button class="btn" id="rmSound">Sound: ${muted?'off':'on'}</button><button class="btn quiet" id="rmQuit">Abandon run</button></div><div class="row" style="margin-top:12px"><button class="btn" data-close>Close</button></div>`);
 $('#sheet').onclick=ev=>{const t=ev.target.closest('button');if(!t)return;if(t.dataset.close!==undefined)closeSheet();if(t.id==='rmDeck')runDeckSheet();
  if(t.id==='rmSpeed'){SPEED=SPEED<1?1:.5;store.set('wk-fast',SPEED<1);runMenu()}if(t.id==='rmSound'){setMuted(!muted);runMenu()}
  if(t.id==='rmQuit'){bankRun();W.RUN=null;saveRun();closeSheet();$('#mapOv').classList.remove('on');$('#evOv').classList.remove('on');setupSheet()}}}
const TYPE_ORDER=['Strike','Guard','Study','Skill','Work','Curse','Token'];
const sheetW=()=>Math.min(app.clientWidth,460);
const tileS=cols=>Math.min(1,((sheetW()-28)-(cols-1)*8)/cols/118);
function tileHTML(id,up,o){o=o||{};const s=o.s||tileS(4);const tag=o.btn?'button':'div';
 return `<${tag} class="tile${o.cls?' '+o.cls:''}" data-tid="${id}"${up?' data-up="1"':''}${o.attr||''} style="--s:${s.toFixed(3)}"><span class="tframe"><span class="mini static">${miniHTML({id,up:!!up})}</span></span>${o.badge?`<span class="tbadge${o.bcls?' '+o.bcls:''}">${o.badge}</span>`:''}${o.foot||''}</${tag}>`}
const ICO={book:'<path d="M4 5c3-1.5 6-1.5 8 0v15c-2-1.5-5-1.5-8 0zM20 5c-3-1.5-6-1.5-8 0v15c2-1.5 5-1.5 8 0z"/>',flask:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/>',
 deck:'<rect x="7" y="3" width="12" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',sound:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9c1.5 1.5 1.5 4.5 0 6M18.5 6.5c3 3 3 8 0 11"/>',music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',fxs:'<path d="M3 21c3-1 5-3 7-6l9-9a2 2 0 0 0-3-3l-9 9c-3 2-5 4-6 7z"/><path d="M14 6l4 4"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',chev:'<path d="M9 6l6 6-6 6"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',check:'<path d="M5 12l5 5 9-10"/>',
 restart:'<path d="M4 4v6h6"/><path d="M5 10a8 8 0 1 1 2 6"/>',cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'};
const icn=(k,sz)=>`<svg width="${sz||20}" height="${sz||20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
function fullSheet(cls){$('#sheetOv').classList.add('full');if(cls)$('#sheetOv').classList.add(cls)}
const _closeSheet=closeSheet;
closeSheet=function(){$('#sheetOv').classList.remove('full','cab');_closeSheet();ROOM.refresh()};
function shHead(title,sub){return `<div class="shhead"><div><h2>${title}</h2>${sub?`<span class="shsub">${sub}</span>`:''}</div><button class="iconbtn" data-close aria-label="Close">${icn('close')}</button></div>`}
function zoomFor(id,up,btns){showCard(id,up);$('#zoom').style.zIndex=60;$('#zoomWhy').textContent='';$('#zoomBtns').innerHTML=(btns||'')+'<button class="btn quiet" id="zClose">Close</button>';$('#zClose').onclick=closeZoom}
/* ---------- Wunderkammer home and the deck builder (v4.0, decision M2) ----------
   Home: the cabinet, the journey buttons and one panel for the starter deck that says what the Fragments buy now.
   Deck builder: the 10 cards on top; below them your cards (put in, take out: a starter card makes room or fills the gap, so the deck stays at 10),
   the cards for sale (Fragments, kept for good) and the cards still to find (uncommons and rares go on sale once taken on a journey). */
let wkFilter='All';
function wkChips(list){const ds=['All',...LAUNCH.filter(g=>list.some(id=>CARDS[id].disc===g))];return `<div class="chips2">${ds.map(g=>`<button class="chip2${wkFilter===g?' on':''}" data-filt="${g}">${g}</button>`).join('')}</div>`}
const pipRow=(n,max,filled,over)=>`<span class="pips">${Array.from({length:max},(_,i)=>`<i class="${i<filled?(over&&i>=n?'o':'f'):''}"></i>`).join('')}</span>`;
const launchIds=()=>GROUPS.filter(([g])=>LAUNCH.includes(g)).flatMap(([,ids])=>ids).filter(id=>CARDS[id]);
// the deck as a list: discipline cards first (what makes it yours), then the starters
const deckList=()=>{const l=[];Object.entries(W.META.deck).forEach(([id,k])=>{for(let i=0;i<k;i++)l.push(id)});
 return l.sort((a,c)=>(STARTERS.includes(a)?1:0)-(STARTERS.includes(c)?1:0)||TYPE_ORDER.indexOf(CARDS[a].type)-TYPE_ORDER.indexOf(CARDS[c].type)||CARDS[a].name.localeCompare(CARDS[c].name))};
const RAR_ORD=['Starter','Common','Uncommon','Rare'];
// the home screen is the Wunderkammer room (v5.13, P5): ui/room.js; the old cabinet sheet is gone
function wkScreen(){W.deckFill();W.setup.deck='wk';closeSheet();ROOM.show()}
// the deck builder
function deckScreen(top){W.deckFill();const n=wkCount(),b=wkBudget(),B=metaBudget(),f=W.META.frag;
 const all=launchIds(),vis=id=>wkFilter==='All'||CARDS[id].disc===wkFilter;
 const s5=tileS(5),s4=tileS(4),s3=tileS(3);
 const list=deckList();
 const slots=Array.from({length:10},(_,i)=>{const id=list[i];if(!id)return `<div class="tile empty" style="--s:${s5.toFixed(3)}"><span class="tframe"></span></div>`;const pt=RAR_COST[CARDS[id].rar]||0;
  return tileHTML(id,false,{s:s5,cls:'slot'+(STARTERS.includes(id)?'':' dslot'),attr:' data-slot="1"',badge:pt?pt+' pt':'',bcls:'r'+CARDS[id].rar})}).join('');
 const mine=[...STARTERS,...all.filter(id=>W.META.owned[id]).sort((a,c)=>RAR_ORD.indexOf(CARDS[a].rar)-RAR_ORD.indexOf(CARDS[c].rar)||CARDS[a].name.localeCompare(CARDS[c].name))].filter(vis);
 const sale=all.filter(id=>canBuy(id)&&vis(id)).sort((a,c)=>(f>=W.priceOf(c)?1:0)-(f>=W.priceOf(a)?1:0)||W.priceOf(a)-W.priceOf(c)||CARDS[a].name.localeCompare(CARDS[c].name));
 const hidden=all.filter(id=>!STARTERS.includes(id)&&!W.META.owned[id]&&!canBuy(id)&&vis(id));
 const step=(id,k)=>{const why=W.addWhy(id),canOut=k>0&&(!STARTERS.includes(id)||STARTERS.some(x=>x!==id));
  return `<span class="tfoot"><button class="tstep${canOut?'':' off'}" data-m="${id}" aria-label="Take one out">−</button><button class="tstep${why?' off':''}" data-p="${id}" aria-label="Put one in">+</button></span>`};
 const body=`<div class="shhead"><div><h2>Starter deck</h2><span class="shsub">The 10 cards you begin every journey with</span></div><span class="purse2" aria-label="${f} Fragments">${fragIc(f)}</span><button class="iconbtn" data-close aria-label="Back to the Wunderkammer">${icn('close')}</button></div>
  <div class="meters"><div class="meter"><span>Cards</span>${pipRow(10,10,Math.min(n,10))}<b>${n}/10</b></div><div class="meter"><span>Budget</span>${pipRow(B,Math.max(B,b),b,b>B)}<b class="${b>B?'over':''}">${b}/${B}</b></div></div>
  <div class="tgrid" style="--cols:5">${slots}</div>
  <p class="hint2">Tap a card to read it, take it out or swap it. A starter card always fills the gap. Budget: common 1, uncommon 2, rare 3 points; it grows by 1 with every Guardian you defeat.</p>
  ${wkChips(all)}
  <h3 class="dbh">Your cards</h3><p class="hint2">+ puts a card into your deck in place of a starter card. At most 2 copies of each. New cards come from the dealer.</p>
  <div class="tgrid" style="--cols:4">${mine.map(id=>{const k=W.META.deck[id]||0;return tileHTML(id,false,{s:s4,cls:k?'indeck':'',badge:k?`${k}×`:'',foot:step(id,k)})}).join('')}</div>
  ${mine.length<=STARTERS.length&&wkFilter==='All'?'<p class="hint2">You own no discipline cards yet. The dealer sells them for Fragments.</p>':''}
  <button class="mrow dbdeal" id="dbDealer"><span class="mi">${ic('diamond','#F1D58A',2,18)}</span><span class="mt"><b>More cards at the dealer</b><small>${all.filter(id=>canBuy(id)).length} for sale${W.affordCount(all)?`, ${W.affordCount(all)} you can afford now`:''}</small></span>${chev}</button>`;
 sheet(body,true);fullSheet('cab');if(top)$('#sheet').scrollTop=0;
 $('#sheet').onclick=ev=>{const t=ev.target.closest('button,.tile');if(!t)return;const y=$('#sheet').scrollTop;audio();const again=()=>{deckScreen();$('#sheet').scrollTop=y};
  if(t.dataset.close!==undefined){wkScreen();return}
  if(t.id==='dbDealer'){ROOM.dealer('cards');return}
  if(t.dataset.filt){wkFilter=t.dataset.filt;again();return}
  if(t.dataset.p){deckIn(t.dataset.p);again();return}
  if(t.dataset.m){deckOut(t.dataset.m);again();return}
  if(t.dataset.buy){deckBuy(t.dataset.buy);again();return}
  if(t.dataset.tid){deckZoom(t.dataset.tid,again);return}}}
// put in, take out, unlock: one place for the sound and the line that says what happened
function deckIn(id){const why=W.addWhy(id);if(why){toast(why);sfx.tick(1);return false}const r=W.deckPut(id);if(!r.ok){toast(r.why||'Cannot add');return false}
 sfx.tick(6);toast(r.out?`${CARDS[id].name} in, ${CARDS[r.out].name} out`:`${CARDS[id].name} in`);return true}
function deckOut(id){const k=W.META.deck[id]||0;if(!k)return false;const r=W.deckTake(id);if(!r.ok)return false;sfx.tick(2);toast(r.back?`${CARDS[id].name} out, ${CARDS[r.back].name} in`:`${CARDS[id].name} out`);return true}
function deckBuy(id){if(!W.buy(id))return false;sfx.chime();setTimeout(sfx.coin,120);
 const why=W.addWhy(id);if(!why){const r=W.deckPut(id);toast(`${CARDS[id].name} unlocked and in your deck${r.out?` (for a ${CARDS[r.out].name})`:''}`)}else toast(`${CARDS[id].name} unlocked. ${why} to put it in.`);return true}
function deckZoom(id,again){const k=W.META.deck[id]||0,st=STARTERS.includes(id),own=W.owns(id);let b='';
 if(own){const why=W.addWhy(id),out=W.wouldReplace(id);
  if(!why)b+=`<button class="btn" id="zAdd">Put in deck${out?` <small>for a ${CARDS[out].name}</small>`:''}</button>`;
  if(k&&!st)b+=`<button class="btn quiet" id="zRem">Take one out (${k} in deck)</button>`;
  if(k&&st)STARTERS.filter(x=>x!==id).forEach(x=>{b+=`<button class="btn quiet" data-sw="${x}">Swap one for ${CARDS[x].name}</button>`});
  zoomFor(id,false,b);if(why&&!(k&&st))$('#zoomWhy').textContent=why+'.'}
 else if(canBuy(id)){const pr=W.priceOf(id);b+=`<button class="btn" id="zBuy" ${W.META.frag>=pr?'':'disabled'}>Unlock for ${fragIc(pr)}</button>`;zoomFor(id,false,b);
  $('#zoomWhy').textContent=W.META.frag>=pr?'Yours for good, and straight into your deck if the budget allows.':`You need ${pr-W.META.frag} more Fragments.`}
 else{zoomFor(id,false,b);$('#zoomWhy').textContent='Take this card on a journey to put it on sale.'}
 const z=(i,fn)=>{const e=$('#'+i);if(e)e.onclick=()=>{audio();fn();closeZoom();again()}};
 z('zAdd',()=>deckIn(id));z('zRem',()=>deckOut(id));z('zBuy',()=>deckBuy(id));
 document.querySelectorAll('#zoomBtns [data-sw]').forEach(e=>{e.onclick=()=>{audio();const to=e.dataset.sw;if(W.deckSwap(id,to)){sfx.tick(4);toast(`${CARDS[id].name} out, ${CARDS[to].name} in`)}closeZoom();again()}})}
// end of a journey: what the Fragments buy now, with a way straight into the deck builder
function deckNudge(){const aff=W.affordCount(launchIds());const got=W.RUN?W.RUN.frag||0:0;
 return `<div class="nudge">${fragIc('+'+got)} Fragments banked${W.RUN&&(W.RUN.duc||0)?`, ${ducIc(W.RUN.duc)} Ducats left behind`:''}. You now have ${fragIc(W.META.frag)}${aff?`, enough for <b>${aff} new ${aff>1?'cards':'card'}</b> for your starter deck.`:'.'}</div>`}
function deckGridSheet(title,note,list){const cnt={};list.forEach(x=>{const k=x.id+(x.up?'+':'');cnt[k]=(cnt[k]||0)+1});const s3=tileS(3);
 const groups=TYPE_ORDER.map(t=>({t,ks:Object.keys(cnt).filter(k=>CARDS[k.replace('+','')].type===t).sort()})).filter(g=>g.ks.length);
 sheet(shHead(title,note)+(groups.length?groups.map(g=>`<div class="grp2">${ic(TYPEI[g.t],'#E8D8B4',2,14)} ${g.t} <span>${g.ks.reduce((a,k)=>a+cnt[k],0)}</span></div><div class="tgrid" style="--cols:3">${g.ks.map(k=>tileHTML(k.replace('+',''),k.endsWith('+'),{s:s3,badge:cnt[k]>1?cnt[k]+'×':''})).join('')}</div>`).join(''):'<p class="hint2">Empty.</p>'));fullSheet();
 $('#sheet').onclick=ev=>{if(ev.target.closest('[data-close]')){closeSheet();return}const t=ev.target.closest('.tile');if(t){audio();zoomFor(t.dataset.tid,!!t.dataset.up)}}}
pileSheet=function(title,cards,note){deckGridSheet(title,note,cards.map(c=>({id:c.id,up:c.up})))};
runDeckSheet=function(){deckGridSheet('Run deck',`${W.RUN.deck.length} cards · Tap a card to read it`,W.RUN.deck)};
const mrow=(id,ico,t,sub,tail,cls)=>`<button class="mrow${cls?' '+cls:''}" id="${id}"><span class="mi">${icn(ico)}</span><span class="mt"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span>${tail||''}</button>`;
const sw=on=>`<i class="sw${on?' on':''}"></i>`,chev=`<span class="mc">${icn('chev',18)}</span>`;
// music and effects volume (S1): two sliders under the Sound switch, live while dragging
const vrow=(k,ico,t)=>`<div class="mrow vrow${muted?' off':''}"><span class="mi">${icn(ico)}</span><span class="mt"><b>${t}</b><input type="range" min="0" max="100" step="5" value="${Math.round(SND.vol[k]*100)}" style="--v:${Math.round(SND.vol[k]*100)}%" data-vol="${k}" aria-label="${t} volume"${muted?' disabled':''}></span></div>`;
const volRows=()=>vrow('music','music','Music')+vrow('sfx','fxs','Effects');
function bindVol(){document.querySelectorAll('#sheet input[data-vol]').forEach(r=>{r.oninput=()=>{audio();r.style.setProperty('--v',r.value+'%');SND.setVol(r.dataset.vol,r.value/100)};r.onchange=()=>{if(r.dataset.vol==='sfx')sfx.seal()}})}
runMenu=function(){const known=Object.keys(CX).filter(k=>W.codex[k]).length;
 const AK=ACTS[W.runAct()],ct=contractNow(),cst=ct&&contractState();
 sheet(shHead('Journey',`${AK?AK.s+' · '+AK.b:'Act '+(W.RUN.act||1)} · ${W.RUN.deckName}`)+`<div class="mrows">${ct?`<div class="mrow ctrow${cst.broken?' broken':''}"><span class="mi"><svg viewBox="-11 -11 22 22" width="20" height="20" aria-hidden="true">${SEAL_IC}</svg></span><span class="mt"><b>Contract: ${W.CONTRACT_GOALS[ct.goal]}</b><small>${cst.t}</small></span></div>`:''}${mrow('rmDeck','deck','Run deck',`${W.RUN.deck.length} cards`,chev)}${mrow('rmCodex','book','Codex',`${known} entries`,chev)}${mrow('rmSpeed','bolt','Fast animations','',sw(SPEED<1))}${mrow('rmSound','sound','Sound','',sw(!muted))}${volRows()}${mrow('rmQuit','flag','Abandon journey','Your Fragments are banked; Ducats are lost','','danger')}</div><p class="ver">Wunderkammer ${VERSION}</p>`);fullSheet();bindVol();
 $('#sheet').onclick=ev=>{const t=ev.target.closest('button');if(!t)return;audio();if(t.dataset.close!==undefined){closeSheet();return}if(t.id==='rmDeck')runDeckSheet();if(t.id==='rmCodex')codexSheet();
  if(t.id==='rmSpeed'){SPEED=SPEED<1?1:.5;store.set('wk-fast',SPEED<1);runMenu()}if(t.id==='rmSound'){setMuted(!muted);runMenu()}
  if(t.id==='rmQuit'){bankRun();W.RUN=null;saveRun();closeSheet();$('#mapOv').classList.remove('on');$('#evOv').classList.remove('on');setupSheet()}}};
menuSheet=function(){if(W.S&&W.S.run&&W.RUN)return runMenu();
 sheet(shHead('Menu',`Test fight · ${ENC[W.setup.enc].name}`)+`<div class="mrows">${mrow('mRestart','restart','Restart this fight','',chev)}${mrow('mDeck','deck','Whole deck','',chev)}${mrow('mSetup','cog','Back to the Wunderkammer','',chev)}${mrow('mSpeed','bolt','Fast animations','',sw(SPEED<1))}${mrow('mSound','sound','Sound','',sw(!muted))}${volRows()}</div><details class="rulesd"><summary>Rules in brief</summary>${rules()}</details><p class="ver">Wunderkammer ${VERSION}</p>`);fullSheet();bindVol();
 $('#sheet').onclick=ev=>{const t=ev.target.closest('button');if(!t)return;audio();if(t.dataset.close!==undefined){closeSheet();return}
  if(t.id==='mRestart'){closeSheet();newFight()}if(t.id==='mSetup')setupSheet();
  if(t.id==='mDeck')pileSheet('Whole deck',[...W.S.draw,...W.S.hand,...W.S.disc,...W.P.inkwell,...W.P.works.map(w=>w.c)],'All cards in this fight');
  if(t.id==='mSpeed'){SPEED=SPEED<1?1:.5;store.set('wk-fast',SPEED<1);menuSheet()}if(t.id==='mSound'){setMuted(!muted);menuSheet()}}};
deckPick=function(title,filter,max,note,showUp){return new Promise(res=>{const idx=W.RUN.deck.map((x,i)=>i).filter(i=>filter(W.RUN.deck[i]));const sel=new Set();const s3=tileS(3);
 const draw=()=>{sheet(`<div class="shhead"><div><h2>${title}</h2><span class="shsub">${note||''}</span></div></div>
  <div class="tgrid" style="--cols:3">${idx.map(i=>{const x=W.RUN.deck[i];const on=sel.has(i);return tileHTML(x.id,showUp?(on||x.up):x.up,{s:s3,btn:true,cls:'pickable'+(on?' sel':''),attr:` data-pi="${i}"`,badge:on?icn('check',14):'',bcls:'ok'})}).join('')||'<p class="hint2">No card qualifies.</p>'}</div>
  <div class="pickbar"><button class="btn" id="pOk" ${sel.size||!idx.length?'':'disabled'}>${idx.length?'Confirm':'Continue'}${max>1&&idx.length?` (${sel.size} / ${Math.min(max,idx.length)})`:''}</button><button class="btn quiet" id="pNo">Back</button></div>`,true);fullSheet();
  $('#sheet').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.pi!==undefined){const i=+b.dataset.pi;if(sel.has(i))sel.delete(i);else{if(max===1)sel.clear();if(sel.size<max)sel.add(i)}sfx.tick(4);const y=$('#sheet').scrollTop;draw();$('#sheet').scrollTop=y;return}
   if(b.id==='pOk'){closeSheet();res([...sel])}if(b.id==='pNo'){closeSheet();res(null)}}};draw()})};
{const _cx=codexSheet;codexSheet=function(){_cx();fullSheet()};const _ts=testSheet;testSheet=function(){_ts();fullSheet()}}
function curioRow(){return (W.RUN&&W.RUN.curios&&W.RUN.curios.length)?`<span class="curios">${W.RUN.curios.map(id=>`<button class="cur" data-cur="${id}" aria-label="${CURIO[id].name}">${curioIcon(id)}</button>`).join('')}</span>`:''}
function curioToast(id){const c=CURIO[id];toast(c.name+': '+c.text)}
function grantCurio(id){W.grantCurio(id)}
async function actTransition(){const {h,opts}=W.RUN.transition||W.transitionOffer();
 evScreen(`<svg viewBox="0 0 320 140" class="evart" aria-hidden="true"><rect width="320" height="140" fill="#EADFC4"/><rect x="34" y="22" width="92" height="96" rx="3" fill="#C9A24A" stroke="#1A140F" stroke-width="2"/><rect x="40" y="28" width="80" height="84" fill="none" stroke="#24507A" stroke-width="3"/><g transform="translate(80 70) scale(1.5)">${MGP.plague}</g><path d="M22 10C10 40 30 70 14 130M140 8c10 30-6 60 6 124" stroke="#8E2414" stroke-width="3" fill="none" opacity=".6"/><path d="M160 0H320V140H160Z" fill="#E4CC94"/><path d="M160 0V140" stroke="#5E3A18" stroke-width="3"/><path d="M230 0C220 40 250 80 236 140" stroke="#1E4F73" stroke-width="16" fill="none" opacity=".75"/><rect width="320" height="140" filter="url(#grain)" opacity=".4"/><rect width="320" height="140" fill="url(#vig)"/></svg>
  <h2>The page turns</h2><p>${(W.RUN.act||1)===2?'The crowd scatters and the fire dies down. A curtain opens on a dark room where one hard beam of light picks out who must answer next: Rome, Amsterdam, Prague, a century of war and wonder.':(CONTENT.RUN_ACT_KEYS||{})[2]==='workshop'?'The plague passes and the candles burn down over the last page. The next book opens on a city of red roofs under a great dome, where the workshops compete for the patrons\u2019 gold.':'The plague passes and the candles burn down over the last page. The next one opens on a river running north through the desert, its banks painted in blue and gold.'}</p>
  ${h>0?`<p class="small" style="text-align:center">You heal ${h} Vitality (half of what you are missing).</p>`:''}
  <h3 style="color:var(--goldt);font:400 21px 'IM Fell English SC',serif">Take one curiosity</h3><div class="col">${opts.map(id=>`<button class="opt curopt" data-take="${id}"><b>${curioIcon(id)}${CURIO[id].name}${CURIO[id].rar==='Boss'?'<span class="cboss">the Guardian\'s</span>':''}</b><small>${CURIO[id].text}</small>${CURIO[id].ref?`<small class="cref">${CURIO[id].ref}</small>`:''}</button>`).join('')}</div>`);
 $('#evOv').onclick=async ev=>{const b=ev.target.closest('[data-take]');if(!b)return;$('#evOv').onclick=null;audio();W.transitionTake(b.dataset.take);sfx.chime();
  const ov=$('#evOv');await anim(ov,[{opacity:1},{opacity:0,filter:'sepia(1) blur(6px)'}],{duration:600});ov.classList.remove('on');ov.style.opacity='';ov.style.filter='';showMap(true)}}
// the purse at the top of the market (v5.9.1, Louis: make it obvious how much there is to spend); SHOP_PAID shows the last price falling off it
let SHOP_PAID=0;
function shopScreen(n){W.shopStock(n);
 const st=n.stock,rm=W.removePrice(n),f=W.RUN.duc||0,sp=k=>W.shopPrice(n,k);
 const a1=actOne(),pi=placeImg('shop');evScreen(`${pi}<svg viewBox="0 0 320 130" class="evart${pi?' gone':''}" aria-hidden="true"><rect width="320" height="130" fill="url(#limeG)"/><path d="M40 40h240l-14 20H54z" fill="#8E2414"/><path d="M40 40h240" stroke="#5E3A18" stroke-width="3"/>${Array.from({length:8},(_,i)=>`<path d="M${54+i*28} 60q14 10 28 0" fill="#C9A24A" opacity=".8"/>`).join('')}<path d="M60 60v50M260 60v50" stroke="#5E3A18" stroke-width="5"/><rect x="70" y="92" width="180" height="18" fill="#9C6A3A"/><path d="M96 92c0-10 4-16 10-16s10 6 10 16zM150 92c0-14 6-22 12-22s12 8 12 22zM206 92c0-8 4-12 8-12s8 4 8 12z" fill="#D9C79A" stroke="#5E3A18" stroke-width="1.5"/><rect width="320" height="130" filter="url(#grain)" opacity=".35"/><rect width="320" height="130" fill="url(#vig)"/></svg>
  ${a1?'<h2>Fair at the abbey gate</h2><p>On fair day the stalls crowd the abbey gate: parchment by the quire, colours by the ounce, and things nobody can name.</p>':inWs()?"<h2>The colour seller</h2><p>Florence's painters belong to the guild of physicians and apothecaries, and buy their colours from the apothecary: ultramarine by the ounce, gold leaf by the book, and things nobody can name.</p>":inCb()?"<h2>The rarity dealer</h2><p>In Amsterdam a dealer sells what the ships bring home: shells and coral, porcelain and prints, and things nobody can name.</p>":"<h2>Market of the tomb builders</h2><p>In the workers' village of Deir el-Medina, painters and stonecutters trade their spare work.</p>"}
  <div class="shopPurse${SHOP_PAID?' paid':''}" id="shopPurse" role="status" aria-label="${f} Ducats to spend"><span class="spCoin">${ic('coin','#F1D58A',2,30)}</span><span class="spN">${f}</span><span class="spT"><b>Ducats to spend</b><small>${st.off?`Prices ${Math.round(st.off*100)}% lower (you were loved). `:''}Good only on this journey</small></span>${SHOP_PAID?`<span class="spMinus">−${SHOP_PAID}</span>`:''}</div>
  <div class="tgrid" style="--cols:3">${st.cards.map(id=>{const d=CARDS[id],pr=sp(d.rar),sold=st.sold.includes(id);return tileHTML(id,false,{s:tileS(3),cls:sold?'locked':'',attr:` data-show="${id}"`,foot:sold?'<span class="tstate ok">Bought</span>':`<button class="price" data-sbuy="${id}" ${f>=pr?'':'disabled'}>${ducIc(pr)}</button>`})}).join('')}</div>
  <div class="shopx">${st.curio?`<div class="sxt" data-curi="${st.curio}"><span class="med">${curioIcon(st.curio).replace('width="22" height="22"','width="54" height="54"')}</span><b>${CURIO[st.curio].name}</b><small>${CURIO[st.curio].text}</small>${st.curioSold?'<span class="tstate ok">Bought</span>':`<button class="price" data-scur="1" ${f>=sp('curio')?'':'disabled'}>${ducIc(sp('curio'))}</button>`}</div>`:''}
  <div class="sxt"><span class="med rm">${icn('close',30)}</span><b>Remove a card</b><small>Scrape one card from your deck. +25 each time.</small>${st.removed?'<span class="tstate ok">Done</span>':`<button class="price" data-srem="1" ${f>=rm&&W.RUN.deck.length>5?'':'disabled'}>${ducIc(rm)}</button>`}</div></div>
  <button class="btn" id="shopOut" style="margin-top:10px">Leave the market</button></div>`);
 $('#evOv').onclick=async ev=>{const t=ev.target.closest('button')||ev.target.closest('[data-show],[data-curi]');if(!t)return;audio();
  if(t.dataset.show){listZoom(t);return}
  if(t.dataset.curi){curioToast(t.dataset.curi);return}
  if(t.dataset.sbuy){const f0=W.RUN.duc||0;if(!W.shopBuyCard(n,t.dataset.sbuy))return;sfx.coin();SHOP_PAID=f0-(W.RUN.duc||0);shopScreen(n);SHOP_PAID=0;return}
  if(t.dataset.scur){const f0=W.RUN.duc||0;if(!W.shopBuyCurio(n))return;sfx.chime();SHOP_PAID=f0-(W.RUN.duc||0);shopScreen(n);SHOP_PAID=0;return}
  if(t.dataset.srem){const p=await deckPick('Remove a card',()=>true,1,'This card leaves your deck for the rest of the run.');if(!p||!p.length)return;const f0=W.RUN.duc||0;W.shopRemove(n,p[0]);sfx.shatter();SHOP_PAID=f0-(W.RUN.duc||0);shopScreen(n);SHOP_PAID=0;return}
  if(t.id==='shopOut'){$('#evOv').onclick=null;backToMap()}}}
function restoScreen(){const can=W.RUN.deck.some(upgradable),a1=actOne(),pi=placeImg('resto');
 evScreen(`${pi}<svg viewBox="0 0 320 130" class="evart${pi?' gone':''}" aria-hidden="true"><rect width="320" height="130" fill="url(#limeG)"/><rect x="90" y="20" width="140" height="90" fill="#E4CC94" stroke="#5E3A18" stroke-width="3"/><path d="M100 90l30-40 20 26 16-14 44 28" fill="none" stroke="#24507A" stroke-width="4"/><path d="M240 30l-40 50" stroke="#5E3A18" stroke-width="5" stroke-linecap="round"/><path d="M200 80l-6 10" stroke="#8E2414" stroke-width="6" stroke-linecap="round"/><rect width="320" height="130" filter="url(#grain)" opacity=".35"/><rect width="320" height="130" fill="url(#vig)"/></svg>
  <h2>Restoration</h2><p>${a1?'An illuminator lays fresh gold on a faded page. The colours come back brighter than before.':inWs()?'In a quiet chapel a painter on a scaffold freshens a faded fresco. The colours come back brighter than before.':inCb()?'A painter cleans away the yellowed varnish of an old landscape. The colours come back brighter than before.':'A painter freshens a faded wall. The colours come back brighter than before.'}</p>${deckLine()}
  <div class="col"><button class="opt" id="rsUp" ${can?'':'disabled'}><b>Restore a card</b><small>${can?'Upgrade one Strike, Guard or Study card: +2 damage, +2 Guard or +1 Insight.':'No card can be improved.'}</small></button><button class="opt" id="rsNo"><b>Move on</b><small>Nothing happens.</small></button></div>`);
 $('#rsUp').onclick=async()=>{audio();const p=await deckPick('Restore a card',upgradable,1,'The upgraded numbers are shown.',true);if(!p||!p.length)return;const x=W.RUN.deck[p[0]];W.upgradeAt(p[0]);sfx.chime();toast(CARDS[x.id].name+'+');await wait(400);backToMap()};
 $('#rsNo').onclick=()=>{audio();backToMap()}}
function evDone(key,txt,res){const fresh=res.fresh;sfx.bell();
 evScreen(`<h2>${CX[key].title}</h2><p>${txt}</p>${deckLine()}<div class="codexnote"><span class="initial">${CX[key].codex[0]}</span>${fresh?'<b>New Codex entry.</b> ':''}${CX[key].codex.slice(1)}</div><div class="col"><button class="btn" id="eOn">Continue</button></div>`);
 $('#eOn').onclick=()=>{audio();backToMap()}}
function weighingScreen(){const o=(id,t,s,ok)=>`<button class="opt" id="${id}" ${ok?'':'disabled'}><b>${t}</b><small>${s}</small></button>`;
 evScreen(evArt(`<path d="M160 30v100" stroke="#5E3A18" stroke-width="5"/><path d="M90 50h140" stroke="#5E3A18" stroke-width="4"/><path d="M90 50l-20 40h40zM230 50l-20 40h40z" fill="none" stroke="#5E3A18" stroke-width="2"/><path d="M70 90h40M210 90h40" stroke="#C9A24A" stroke-width="5"/><path d="M228 86c2-14 6-24 10-30 2 10 0 20-4 30z" fill="#F1E6CC" stroke="#5E3A18"/><ellipse cx="90" cy="84" rx="7" ry="6" fill="#8E2414"/><path d="M130 130h60v12h-60z" fill="#5E3A18"/>`)+
  `<h2>The Weighing of the Heart</h2><p>A scale stands in an empty hall, a feather on one side.</p>${deckLine()}
  <div class="col">${o('w1','Confess','Remove a card from your deck.',W.RUN.deck.length>5)}${o('w2','Claim innocence','Gain 60 Ducats. Add the curse Guilt to your deck.',true)}${o('w3','Walk past','Nothing happens.',true)}</div>`);
 $('#w1').onclick=async()=>{audio();const p=await deckPick('Confess: remove a card',()=>true,1,'This card leaves your deck for the rest of the run.');if(!p||!p.length)return;const r=W.weighing('confess',p[0]);evDone('weighing',`You confess. ${CARDS[r.card].name} is taken from you, and the scale stays level.`,r)};
 $('#w2').onclick=()=>{audio();evDone('weighing','You swear you have done no wrong. Sixty Ducats lie on the scale, and something heavy follows you out (Guilt).',W.weighing('claim'))};
 $('#w3').onclick=()=>{audio();evDone('weighing','You walk past. The feather does not move.',W.weighing('walk'))}}
function scribeScreen(){const o=(id,t,s,ok)=>`<button class="opt" id="${id}" ${ok?'':'disabled'}><b>${t}</b><small>${s}</small></button>`;const upg=W.RUN.deck.some(upgradable);
 evScreen(evArt(`<path d="M110 140c0-30 20-50 50-50s50 20 50 50z" fill="#F1E6CC" stroke="#5E3A18" stroke-width="2"/><circle cx="160" cy="70" r="16" fill="#8E3A1E"/><path d="M144 66c8-14 26-14 32 0" fill="#1A120D"/><rect x="120" y="112" width="80" height="20" fill="#E4CC94" stroke="#5E3A18"/><path d="M196 104l26-24" stroke="#1A120D" stroke-width="3"/><rect x="214" y="70" width="22" height="8" fill="#5E3A18" transform="rotate(-40 225 74)"/>`)+
  `<h2>The Scribe</h2><p>A scribe sits cross-legged, palette on his knee. He offers to copy one of your cards onto fresh papyrus.</p>${deckLine()}
  <div class="col">${o('s1','A faithful copy','Lose 8 Vitality. Add a copy of one card in your deck.',W.RUN.hp>8)}${o('s2','A copy in his own hand','Choose a card: it is upgraded, and a random card of the same type leaves your deck.',upg)}${o('s3','Leave him to his work','Heal 6 Vitality.',true)}</div>`);
 $('#s1').onclick=async()=>{audio();const p=await deckPick('Copy a card',()=>true,1,'A copy of this card joins your deck.');if(!p||!p.length)return;const r=W.scribe('copy',p[0]);evDone('scribe',`The copy is perfect, and slow. (-8 Vitality) ${CARDS[r.card].name}${r.up?'+':''} joins your deck again.`,r)};
 $('#s2').onclick=async()=>{audio();const p=await deckPick('A copy in his own hand',upgradable,1,'This card is upgraded; another card of its type leaves.',true);if(!p||!p.length)return;const r=W.scribe('own',p[0]),lost=r.lost?CARDS[r.lost].name:'';
  evDone('scribe',`His hand is sure. ${CARDS[r.card].name}+ is clearer than before${lost?', but '+lost+' is lost in the copying':''}.`,r)};
 $('#s3').onclick=()=>{audio();const r=W.scribe('leave');evDone('scribe',`You leave him to his work and rest in the shade (+${r.healed} Vitality).`,r)}}
function reedsScreen(){const o=(id,t,s,ok)=>`<button class="opt" id="${id}" ${ok?'':'disabled'}><b>${t}</b><small>${s}</small></button>`;
 evScreen(evArt(`<rect y="100" width="320" height="70" fill="#7A9A4A" opacity=".7"/>${Array.from({length:30},(_,i)=>`<path d="M${i*11+4} 160c0-30 2-50 4-62" stroke="#4E6A2A" stroke-width="2" fill="none"/><path d="M${i*11+8} 98l-4-8 6 4z" fill="#C9A24A"/>`).join('')}<path d="M0 96C80 90 240 102 320 94" stroke="#1E4F73" stroke-width="8" fill="none" opacity=".7"/><path d="M120 150h30l10-20-20 6z" fill="#5E3A18"/>`)+
  `<h2>The Field of Reeds</h2><p>Beyond the river lies a land of endless fields. The dead must still plough them, unless someone works in their place.</p>${deckLine()}
  <div class="col">${o('f1','Rest among the reeds','Heal 20 Vitality. Your next fight starts with Decay in your hand.',true)}${o('f2','Take up the plough',`Lose 8 Vitality. Gain the curiosity Shabti Figure.${(W.RUN.curios||[]).includes('shabti')?' (You already have one: nothing more.)':''}`,W.RUN.hp>8)}${o('f3','Row on','Nothing happens.',true)}</div>`);
 $('#f1').onclick=()=>{audio();const r=W.reeds('rest');evDone('reeds',`You sleep among the reeds (+${r.healed} Vitality). When you wake, something of the place clings to you.`,r)};
 $('#f2').onclick=()=>{audio();evDone('reeds','You plough until your hands bleed (-8 Vitality). A small figure is left in the furrow: a Shabti.',W.reeds('plough'))};
 $('#f3').onclick=()=>{audio();evDone('reeds','You row on. The fields slide past.',W.reeds('row'))}}
/* Act I events, The Margins (v3.4): painted miniatures from the same Book of Hours (decision A6) */
const evImg=k=>`<img class="evart" alt="" src="${EV_IMG[k]}" width="1056" height="539">`;
// the run is in Act I, The Margins: its places open with paintings and manuscript texts (v4.1); other acts keep their own
try{const ra=store.get('wk-runacts',null);if(ra!==null&&ra!==2)store.set('wk-runacts',null)}catch(_){} // v5.12: three acts are the default; the old 'Act III on' switch (3) is dropped
const actOne=()=>!!(W.RUN&&(W.RUN.act||1)===1);
/* a place's painting for the act of the run (v4.9): The Margins by place type, The Workshop as ws-<type>; '' where an act has none */
const placeKey=t=>{const k=W.runAct&&W.runAct();return k==='margins'?t:k==='workshop'&&EV_IMG['ws-'+t]?'ws-'+t:k==='cabinet'&&EV_IMG['cb-'+t]?'cb-'+t:''};
const inCb=()=>!!(W.runAct&&W.runAct()==='cabinet');
const placeImg=t=>{const k=placeKey(t);return k?evImg(k):''};
const inWs=()=>!!(W.runAct&&W.runAct()==='workshop');
const evOpt=(id,t,sub,ok)=>`<button class="opt" id="${id}" ${ok?'':'disabled'}><b>${t}</b><small>${sub}</small></button>`;
const curseIdx=()=>W.RUN.deck.map((x,i)=>i).filter(i=>CARDS[W.RUN.deck[i].id].type==='Curse');
function balesScreen(n){const offer=W.balesOffer(n);
 evScreen(evImg('bales')+
  `<h2>Two Bales of Hay</h2><p>A donkey stands between two bales of hay, exactly alike, and cannot choose.</p>${deckLine()}
  <div class="col">${evOpt('b1','Choose by chance','Gain one of two hidden rare cards, at random.',true)}${evOpt('b2','Reason it through','Lose 6 Vitality. See both rare cards and take one.',W.RUN.hp>6)}${evOpt('b3','Lead the donkey away','Heal 8 Vitality.',true)}</div>`);
 $('#b1').onclick=()=>{audio();const r=W.bales('chance',n);evDone('bales',`You let chance decide for the donkey. One bale is yours: ${CARDS[r.card].name}.`,r)};
 $('#b2').onclick=()=>{audio();const ov=$('#evOv'),col=ov.querySelector('.col');col.innerHTML=`<p class="hint">Both bales, opened. Take one.</p>`+offer.map((id,k)=>evOpt('bp'+k,CARDS[id].name,`${CARDS[id].disc} · ${CARDS[id].type} · cost ${CARDS[id].cost}: ${fmtPlain(CARDS[id].text)}`,true).replace('<button','<button data-bpick="'+k+'"')).join('');
  offer.forEach((id,k)=>{$('#bp'+k).onclick=()=>{audio();const r=W.bales('reason',n,k);evDone('bales',`You weigh the bales until your head aches (-6 Vitality), then choose: ${CARDS[r.card].name}.`,r)}})};
 $('#b3').onclick=()=>{audio();const r=W.bales('away',n);evDone('bales',`You lead the donkey to a third meadow and rest a while (+${r.healed} Vitality).`,r)}}
function razorScreen(){const d=W.RUN.deck.length;
 evScreen(evImg('razor')+
  `<h2>The Razor</h2><p>A friar offers you a razor, to shave away everything that is not needed.</p>${deckLine()}
  <div class="col">${evOpt('z1','Shave','Remove a card from your deck.',d>5)}${evOpt('z2','Shave to the bone','Remove 2 cards. Lose 12 Vitality.',d>6&&W.RUN.hp>12)}${evOpt('z3','Keep your beard','Gain 40 Ducats.',true)}</div>`);
 $('#z1').onclick=async()=>{audio();const p=await deckPick('Shave: remove a card',()=>true,1,'This card leaves your deck for the rest of the run.');if(!p||!p.length)return;const r=W.razor('shave',p[0]);evDone('razor',`One clean stroke. ${CARDS[r.cards[0]].name} is gone.`,r)};
 $('#z2').onclick=async()=>{audio();const p=await deckPick('Shave to the bone: remove 2 cards',()=>true,2,'Both cards leave your deck for the rest of the run.');if(!p||p.length<2)return;const r=W.razor('bone',p);evDone('razor',`The razor goes deep (-12 Vitality). ${r.cards.map(c=>CARDS[c].name).join(' and ')} are gone.`,r)};
 $('#z3').onclick=()=>{audio();evDone('razor','You keep your beard. The friar shrugs and pays you for your time (+40 Ducats).',W.razor('keep'))}}
function danceScreen(){const cs=curseIdx(),canPay=cs.length&&(W.RUN.duc||0)>=50;
 evScreen(evImg('dance')+
  `<h2>The Dance of Death</h2><p>Skeletons lead a pope, a king and a peasant in one dance. A bony hand reaches out to you.</p>${deckLine()}
  <div class="col">${evOpt('d1','Join the dance','Lose 4 maximum Vitality. Gain the card Memento.',W.RUN.max>8)}${evOpt('d2','Pay the piper',cs.length?'Pay 50 Ducats. Remove a curse from your deck.':'Pay 50 Ducats to remove a curse (you carry none).',canPay)}${evOpt('d3','Watch from the churchyard wall','Nothing happens.',true)}</div>`);
 $('#d1').onclick=()=>{audio();evDone('dance','You dance until the music stops (-4 maximum Vitality). You keep the memory of it: Memento.',W.dance('join'))};
 $('#d2').onclick=async()=>{audio();const p=await deckPick('Pay the piper: remove a curse',x=>CARDS[x.id].type==='Curse',1,'This curse leaves your deck for the rest of the run.');if(!p||!p.length)return;const r=W.dance('pay',p[0]);evDone('dance',`The piper takes your coins (-50 Ducats) and plays ${CARDS[r.card].name} out of your life.`,r)};
 $('#d3').onclick=()=>{audio();evDone('dance','You watch from the wall until the dancers pass. Nobody looks back.',W.dance('watch'))}}
/* ---------- Act II, The Workshop (v4.3): events, contracts, the city map. Placeholder look until its style frame ---------- */
const SEAL_IC='<g><path d="M-3 6l-3 7 3-1.5 2 2.5 1-6.5" fill="#7A1E0C"/><path d="M3 6l3 7-3-1.5-2 2.5-1-6.5" fill="#9C2A12"/><circle r="7.5" fill="#B8452A" stroke="#4A1208" stroke-width="1.2"/><circle r="4.6" fill="none" stroke="#E8A080" stroke-width=".9" opacity=".8"/><path d="M-2.2 -1.6h4.4M0 -3v5" stroke="#E8A080" stroke-width=".9"/></g>';
const contractPayText=x=>x>1?`${x} upgrades or ${(CONTENT.CONTRACT_PAY||40)*x} Ducats`:`an upgrade or ${CONTENT.CONTRACT_PAY||40} Ducats`;
/* a bird's-eye city plan in sepia on parchment (placeholder for the de' Barbari view of Venice the brief names) */
function workshopMapBg(W,H,rr){let s=`<rect width="${W}" height="${H}" fill="#EDE0C2"/>`;
 for(let i=0;i<16;i++){const y=(i+.5)*H/16;s+=`<path d="M-10 ${y.toFixed(0)}Q${(W*.5).toFixed(0)} ${(y+(rr()-.5)*30).toFixed(0)} ${W+10} ${(y+(rr()-.5)*18).toFixed(0)}" fill="none" stroke="#B89A70" stroke-width="1" opacity=".5"/>`}
 for(let i=0;i<7;i++){const x=(i+.5)*W/7;s+=`<path d="M${x.toFixed(0)} -10L${(x+(rr()-.5)*40).toFixed(0)} ${H+10}" stroke="#B89A70" stroke-width="1" opacity=".45"/>`}
 for(let i=0;i<70;i++){const x=rr()*W,y=rr()*H,w=10+rr()*26,h=6+rr()*14;s+=`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${rr()<.6?'#C27A52':'#D9C7A2'}" stroke="#7A4A2A" stroke-width=".6" opacity="${(.28+rr()*.25).toFixed(2)}"/>`}
 s+=`<g transform="translate(${W*.5} ${H*.16})" opacity=".55"><ellipse rx="46" ry="12" fill="#B8613E"/><path d="M-34 0Q0 -58 34 0Z" fill="#C27A52" stroke="#5E3A18" stroke-width="1.4"/><path d="M0 -40v-12" stroke="#5E3A18" stroke-width="2"/></g>`;
 return s+`<path d="M-20 ${H*.62}C${W*.3} ${H*.58} ${W*.6} ${H*.7} ${W+20} ${H*.64}" fill="none" stroke="#7FA6B5" stroke-width="16" opacity=".35"/>`}
function lovedScreen(){const hp=W.RUN.hp;
 evScreen(`${evImg('loved')}<h2>Loved or Feared</h2><p>A young ruler leans across the table. He wants your opinion on one question only: is it better to be loved or to be feared?</p>${deckLine()}
  <div class="col">${evOpt('lv1','Loved','Heal 15 Vitality. Your next Market is 20% cheaper.',true)}${evOpt('lv2','Feared','In your next three fights every enemy starts with 1 Doubt.',true)}${evOpt('lv3','Both, if you can','Gain both, then lose 12 Vitality.',hp>12)}</div>`);
 $('#lv1').onclick=()=>{audio();const r=W.loved('loved');evDone('loved',`He smiles and lets you go with a purse of goodwill (+${r.healed} Vitality, the next Market 20% cheaper).`,r)};
 $('#lv2').onclick=()=>{audio();evDone('loved','He nods slowly. Word of you travels ahead: your next three fights begin with Doubt.',W.loved('feared'))};
 $('#lv3').onclick=()=>{audio();sfx.hurt();const r=W.loved('both');evDone('loved',`Loved by some, feared by the rest: +${r.healed} Vitality, a cheaper Market and three fights that begin with Doubt. Proving it costs you 12 Vitality.`,r)}}
async function dignityScreen(){const d=W.RUN.deck.length;
 evScreen(`${evImg('dignity')}<h2>The Dignity of Man</h2><p>A young scholar with a list of nine hundred theses tells you that man can become anything he chooses, a beast or an angel.</p>${deckLine()}
  <div class="col">${evOpt('dg1','Rise','Transform 2 cards into random uncommon cards of a discipline you choose.',d>=2)}${evOpt('dg2','Descend','Transform 2 cards into random common cards. Gain 60 Ducats.',d>=2)}${evOpt('dg3','Stay as you are','Upgrade 1 card.',W.RUN.deck.some(upgradable))}</div>`);
 const tf=r=>r.pairs.map(([a,b])=>`${CARDS[a].name} becomes ${CARDS[b].name}`).join('; ');
 $('#dg1').onclick=async()=>{audio();const disc=await new Promise(res=>{sheet(`<h2>Rise: which discipline?</h2><p class="small">Two cards become random uncommon cards of it.</p><div class="col"><button class="opt" data-dc="Philosophers"><b>Philosophers</b><small>Dialectic, Doubt and the long road to understanding.</small></button><button class="opt" data-dc="Artists"><b>Artists</b><small>Works, Guard and the Masterpiece.</small></button></div>`);$('#sheet').onclick=ev=>{const b=ev.target.closest('[data-dc]');if(b){closeSheet();res(b.dataset.dc)}}});
  const p=await deckPick('Rise: transform 2 cards',()=>true,2,'They become random uncommon cards of the '+disc+'.');if(!p||p.length<1)return;const r=W.dignity('rise',p,disc);evDone('dignity',`You choose the angels. ${tf(r)}.`,r)};
 $('#dg2').onclick=async()=>{audio();const p=await deckPick('Descend: transform 2 cards',()=>true,2,'They become random common cards; you gain 60 Ducats.');if(!p||p.length<1)return;const r=W.dignity('descend',p);evDone('dignity',`You choose the beasts, and they pay well (+60 Ducats). ${tf(r)}.`,r)};
 $('#dg3').onclick=async()=>{audio();const p=await deckPick('Stay as you are: upgrade a card',upgradable,1,'The upgraded numbers are shown.',true);if(!p||!p.length)return;const r=W.dignity('stay',p);evDone('dignity',`You stay as you are, only better: ${CARDS[r.card].name}+.`,r)}}
function patronScreen(){
 evScreen(`${evImg('patron')}<h2>The Patron's Offer</h2><p>A banker in a fur-trimmed gown admires your work and offers to fund it. His terms are generous, and they are written down.</p>${deckLine()}
  <div class="col">${evOpt('pt1','Accept','Gain a rare Artists card and 80 Ducats. Add the curse Obligation to your deck.',true)}${evOpt('pt2','Ask for a contract','Your next fight carries a contract with a double reward.',true)}${evOpt('pt3','Decline politely','Nothing happens.',true)}</div>`);
 $('#pt1').onclick=()=>{audio();const r=W.patron('accept');sfx.coin();evDone('patron',`You sign. ${CARDS[r.card].name} joins your deck with 80 Ducats, and so does an Obligation.`,r)};
 $('#pt2').onclick=()=>{audio();evDone('patron','He seals a letter for your next commission. Fulfil it and he pays twice.',W.patron('contract'))};
 $('#pt3').onclick=()=>{audio();evDone('patron','He bows, a little surprised, and lets you go.',W.patron('decline'))}}
/* ---------- Act III, The Cabinet: events (v5.6), painted in v5.7 ---------- */
function wagerScreen(){const R=W.RUN;
 evScreen(evImg('wager')+`<h2>Pascal's Wager</h2><p>A stranger in black holds out a sealed box. A small stake now, he says, for a reward you cannot see. If you lose, you lose little.</p>${deckLine()}
  <div class="col">${evOpt('pw1','Wager','Lose 5 maximum Vitality. The box opens at your next Refuge: a rare card or a curiosity.',R.max>15)}${evOpt('pw2','Bargain','Pay 40 Ducats for a random common curiosity.',W.wagerCanBargain())}${evOpt('pw3','Decline','Nothing happens.',true)}</div>`);
 $('#pw1').onclick=()=>{audio();sfx.hurt();evDone('wager','You take the box (-5 maximum Vitality). It is heavier than it looks, and it will not open yet.',W.wager('wager'))};
 $('#pw2').onclick=()=>{audio();sfx.coin();const r=W.wager('bargain');evDone('wager',`He takes your coins without a word (-40 Ducats) and hands you something small: ${CURIO[r.curio].name}.`,r)};
 $('#pw3').onclick=()=>{audio();evDone('wager','You walk on. Behind you he is already offering the box to someone else.',W.wager('decline'))}}
function demonScreen(){const R=W.RUN;
 evScreen(evImg('demon')+`<h2>The Evil Demon</h2><p>In a stove-heated room a philosopher sits up all night. What if a demon deceived you about everything, he asks, even about your own hands?</p>${deckLine()}
  <div class="col">${evOpt('dm1','Doubt everything','Transform 3 random cards into random cards of the same rarity (starters and curses become commons).',R.deck.length>=3)}${evOpt('dm2','Keep one certainty','Upgrade a Study card.',R.deck.some(W.demonStudy))}${evOpt('dm3','Go back to sleep','Heal 10 Vitality.',true)}</div>`);
 $('#dm1').onclick=()=>{audio();const r=W.demon('doubt');evDone('demon',`You doubt until nothing is left standing, then build again: ${r.pairs.map(([a,b])=>`${CARDS[a].name} becomes ${CARDS[b].name}`).join('; ')}.`,r)};
 $('#dm2').onclick=async()=>{audio();const p=await deckPick('Keep one certainty: upgrade a Study card',W.demonStudy,1,'The upgraded numbers are shown.',true);if(!p||!p.length)return;const r=W.demon('certainty',p[0]);evDone('demon',`Whatever the demon does, this much holds: ${CARDS[r.card].name}+.`,r)};
 $('#dm3').onclick=()=>{audio();const r=W.demon('sleep');evDone('demon',`You leave him to his doubts and sleep by the stove (+${r.healed} Vitality).`,r)}}
function stilllifeScreen(){const R=W.RUN;
 evScreen(evImg('stilllife')+`<h2>The Still Life</h2><p>A table is laid with ripe fruit, a skull and an hourglass. The fruit glistens, and the sand is running.</p>${deckLine()}
  <div class="col">${evOpt('sl1','Eat the fruit','Heal 20 Vitality. Add the curse Decay to your deck.',true)}${evOpt('sl2','Contemplate the skull','Remove a card from your deck.',R.deck.length>5)}${evOpt('sl3','Turn the hourglass','Your next three fights start with 1 extra ink.',true)}</div>`);
 $('#sl1').onclick=()=>{audio();const r=W.stilllife('fruit');evDone('stilllife',`The fruit is sweet (+${r.healed} Vitality). Something of it stays with you and begins to turn: Decay.`,r)};
 $('#sl2').onclick=async()=>{audio();const p=await deckPick('Contemplate the skull: remove a card',()=>true,1,'This card leaves your deck for the rest of the run.');if(!p||!p.length)return;const r=W.stilllife('skull',p[0]);evDone('stilllife',`All things pass. ${CARDS[r.card].name} is gone.`,r)};
 $('#sl3').onclick=()=>{audio();evDone('stilllife','You turn the hourglass. For a while the sand runs your way: your next three fights start with 1 extra ink.',W.stilllife('hourglass'))}}
$('#sheet').addEventListener('click',e=>{if(e.target.closest('[data-close]')&&!sheetLocked)closeSheet()},true);
if(store.get('wk-hint-done',0))$('#hint').style.display='none';
idle(()=>{warmArt(MAPPA.img,true)});
$('#brief').addEventListener('click',()=>hideBrief());
$('#ctSeal').addEventListener('click',()=>{const ct=contractNow();if(!ct)return;audio();const st=contractState();showTip($('#ctSeal'),{t:'Contract',b:W.CONTRACT_GOALS[ct.goal]+'.',n:st.t})});
$('#enemies').addEventListener('click',e=>{const cd=e.target.closest('[data-candle]');if(cd&&W.S&&!W.S.over){e.stopPropagation();audio();if(W.setSpot(+cd.dataset.candle)){sfx.chime();toast('The candle moves the light')}else toast(W.candleWhy(+cd.dataset.candle));return}const bb=e.target.closest('[data-bribe]');if(bb&&W.S&&!W.S.over){e.stopPropagation();audio();sfx.coin();setTimeout(sfx.coin,90);W.bribe(+bb.dataset.bribe);return}const f=e.target.closest('.foe');if(!f||!W.S||W.S.over)return;const en=W.ES[+f.dataset.i];if(!en||en.dead)return;audio();
 const ti=e.target.closest('.intent');if(ti){showTip(ti,intentTip(en))}else{const tc=e.target.closest('[data-tip]');if(tc)showTip(tc,foeTip(en,tc.dataset.tip))}
 if(W.S.target!==en.i){W.S.target=en.i;sfx.coin();renderFoes()}});
$('#table').addEventListener('click',e=>{const b=e.target.closest('.work');if(b){const w=W.P.works.find(x=>x.c.uid==b.dataset.work);if(w){if(w.c.id==='masterpiece')showMp(w);else{const d=D(w.c);zoomFor(w.c.id,w.c.up);$('#zoomWhy').textContent=`In play (${W.P.works.length} of ${W.P.works.some(x=>x.c.id==='grandworkshop')?4:3} Works). `+(d.tick?'Acts at the start of each of your turns.':d.endTick?'Acts at the end of each of your turns.':'Its effect lasts while it stays in play.')}}return}
 const v=e.target.closest('.vial');if(v){const i=[...document.querySelectorAll('.vial')].indexOf(v);showTip(v,{t:`${HUM[i][0]} ${W.P.hum[i]} / 5`,b:`At 3 or more: ${HUM[i][2]}. At 5 it overflows: you lose 3 Vitality at the start of each turn.`})}});
/* explanations in place (backlog 2.4): tap an intent, a status chip, a bar or one of your own badges to read what it does
   and what it means if you end your turn now. One small bubble at a time; it never takes taps, the next tap anywhere closes it. */
let tipEl=null,tipFor=null;
function closeTip(){if(tipEl){tipEl.remove();tipEl=null;tipFor=null}}
function showTip(anchor,o){if(tipFor===anchor){closeTip();return}closeTip();if(!o)return;sfx.tick&&sfx.tick(3);
 const el=document.createElement('div');el.className='tipb';el.innerHTML=`<b>${o.t}</b>${o.b?`<p>${o.b}</p>`:''}${o.n?`<p class="tnx">${o.n}</p>`:''}`;app.appendChild(el);
 const a=R(anchor),ap=R(app),w=Math.min(272,ap.w-16);el.style.width=w+'px';const h=el.offsetHeight;
 let x=Math.max(ap.x+8,Math.min(a.cx-w/2,ap.x+ap.w-w-8)),y=a.y-h-10,below=false;if(y<ap.y+6){y=a.y+a.h+10;below=true}
 el.style.left=(x-ap.x)+'px';el.style.top=(y-ap.y)+'px';el.style.setProperty('--ax',(a.cx-x)+'px');el.classList.toggle('below',below);
 anim(el,[{opacity:0,transform:`translateY(${below?-4:4}px)`},{opacity:1,transform:'none'}],{duration:160,easing:'ease-out'});tipEl=el;tipFor=anchor}
document.addEventListener('pointerdown',e=>{if(tipEl&&!(tipFor&&tipFor.contains(e.target)))closeTip()},true);
// what the enemies' attacks add up to if you end your turn now, and what your Guard leaves of it
function incoming(){let t=0;for(const e of live()){const it=intentOf(e);if(it.k==='atk'||it.k==='wave')t+=atkValue(e,it)}const b=Math.min(W.P.guard,t);return{t,b,lose:t-b}}
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
function intentTip(e){const it=intentOf(e),atk=it.k==='atk'||it.k==='wave';let b='',n='';
 if(atk){const v=atkValue(e,it),parts=[];if(it.k==='atk'&&e.roar)parts.push(`+${e.roar} roused`);if(it.k==='atk'&&e.esc)parts.push(`+${e.esc} enraged`);if(e.doubt>0)parts.push('a fifth less for Doubt');
  b=`An attack for ${v} damage${parts.length?` (${it.n} base, ${parts.join(', ')})`:''}${it.d&&it.k==='atk'?', '+it.d+'.':'.'}`;
  if(it.l==='Pestilence')b=`An attack: 10 damage plus 2 for each curse outside your inkwell, ${v} now${e.doubt>0?' after Doubt':''}.`;
  if(it.k==='atk'&&it.l==='Imitate')b=`Imitate: it copies your last card this turn, ${v} damage at you${it.gain?` and ${it.gain} Guard for itself`:''}. End your turn on a modest card.`;
  if(it.l==='Blaze')b=`Blaze: 3 damage for each level of the fire (now ${e.level}), ${v}${e.doubt>0?' after Doubt':''}.`;
  const ab=Math.min(W.P.guard,v);n=`If you end your turn now: ${W.P.guard?`your ${W.P.guard} Guard blocks ${ab}, `:''}you lose ${v-ab} Vitality from this attack.`;
  const inc=incoming();if(live().filter(x=>{const i2=intentOf(x);return i2.k==='atk'||i2.k==='wave'}).length>1)n+=` All attacks together: ${inc.t}, you lose ${inc.lose}.`}
 else{const D0={guard:`It gains ${it.n} Guard. Guard blocks the damage of your Strikes and Works, never Insight, and is gone at its next turn.`,roar:`Its next attack deals ${it.n} more.`,esc:`Its attacks deal ${it.n} more for the rest of the fight.`,lurk:`It gains ${it.n} Guard, and its next attack deals ${it.b} more.`,
  howl:`Every jackal's next attack deals ${it.n} more.`,heal:`It heals ${it.n} Vitality.`,cup:'It puts Poison into your hand: at the end of each of your turns it is there, you lose 2 Vitality. Ink it to clear it.',burn:W.P&&W.P.works.length?'It throws your strongest Work off the table, into your discard pile.':'It throws your strongest Work off the table. You have none.',none:'Imitate: you played no card this turn that it could copy.',dawn:`Numb ${it.n}: your next ${plural(it.n,'card')} cost 1 more each.`,bury:`It shuffles ${it.n} ${CARDS[it.card||'sand'].name} into your draw pile.`,obscure:`It removes ${it.n} Insight from its Mystery.`};
  b=D0[it.k]||(it.d?it.d[0].toUpperCase()+it.d.slice(1)+'.':'');if(it.k==='guard'&&it.l==='Imitate')b=`Imitate: it copies your last card this turn and gains its ${it.n} Guard.`;if(it.k==='pilfer'&&hasCur('bookchain'))b+=' Your Book Chain stops it.';n='It does no damage this turn.'}
 const nx=(hasCur('wedjat')||hasCur('camera')||(e.def.legible&&W.revealed(e)))?` Then: ${nextIntent(e).l}.`:'';
 const sp=W.lit&&W.lit(e)?' It stands in the light: it takes and deals half again as much this turn.':W.S&&W.S.spotOn?' The light moves to the next enemy at the start of your turn.':'';
 return{t:`${e.def.name}: ${it.l}`,b:b+nx+sp,n}}
function foeTip(e,k){const half=Math.ceil(e.maxMys*W.R.revealAt),rv=W.revealed(e);
 const T={trait:{t:e.def.name,b:e.def.trait},vit:{t:`Vitality ${Math.max(0,e.vit)} / ${e.maxVit}`,b:'Bring it to 0 by force: Strikes and Works deal damage, its Guard blocks some of it.',n:rv?`It is Revealed: your damage counts double.`:''},
  mys:{t:`Mystery ${e.mys} / ${e.maxMys}`,b:`Insight fills it. At ${half} the enemy is Revealed and takes double damage; when it is full, it is understood and leaves the fight.`,n:e.mys<half?`${half-e.mys} more Insight to reveal it, ${e.maxMys-e.mys} to understand it.`:`${e.maxMys-e.mys} more Insight to understand it.`},
  revealed:{t:`Revealed ×${W.R.revealMult}`,b:'From half Mystery this enemy takes double damage. If its Mystery drops below half again, it ends.'},
  guard:{t:`Guard ${e.guard}`,b:'Blocks that much damage from your Strikes and Works. It never blocks Insight.',n:'It is gone at the start of its next turn.'},
  doubt:{t:`Doubt ${e.doubt}`,b:GLOSS.Doubt.replace(/^Doubt: that enemy/,'It'),n:(()=>{const it=intentOf(e);return it.k==='atk'||it.k==='wave'?`Its next attack: ${atkValue(e,it)} instead of ${Math.round(atkValue({...e,doubt:0},it))}.`:''})()},
  roar:{t:`Roused +${e.roar}`,b:`Its next attack deals ${e.roar} more, then the bonus is spent.`},esc:{t:`Enraged +${e.esc}`,b:`All its attacks deal ${e.esc} more for the rest of the fight.`},
  half:{t:'Halves damage',b:'It takes only half the damage you deal.'},reflect:{t:'Reflects 25%',b:'A quarter of the damage you deal to it comes back to you.'},
  flood:{t:`Water ${e.level}`,b:'The water rises after each of its turns, faster once it is below half Vitality. Reaching half its Mystery holds the water where it is.',n:e.warned?'The water is held.':''},
  risen:{t:'Risen',b:'It has already risen once; this time it stays down.'},stone:{t:'Stone',b:`Blows of ${e.def.stone} damage or less do nothing to it.`},
  clock:{t:`Hour ${(e.hours||0)+1} of ${e.def.clock}`,b:`Each of its turns is an hour. At hour ${e.def.clock} it swallows the sun for 60 damage.`},
  gaze:{t:'Gaze',b:`Whenever you gain Insight on it, you lose ${e.def.gaze} Vitality.`},legible:{t:'Legible',b:'Once it is Revealed, you also see its next move.'},
  fire:{t:`Fire ${e.level}`,b:'Blaze deals 3 damage for each level. The fire rises by 1 after each of its turns. At half its Mystery the crowd turns and the fire stops rising.',n:e.calm?'The fire is held.':`${Math.max(0,Math.ceil(e.maxMys/2)-e.mys)} more Insight to hold it.`},
  liar:{t:'Liar',b:'On every second turn its shown move is false: an attack may be a Guard, and the reverse. Once it is Revealed, it can no longer lie.'},
  merc:{t:'Mercenary',b:`During your turn you may pay ${e.def.merc} Ducats and it leaves the fight. A fight won only by paying gives no card and no Ducats.`,n:W.RUN?`You carry ${W.RUN.duc||0} Ducats.`:''}};
 return T[k]}
function playerTip(k){const inc=incoming();
 const T={hp:{t:`Vitality ${W.P.hp} / ${W.P.max}`,b:W.RUN&&W.S.run?'At 0 the run ends.':'At 0 the fight is lost.',n:inc.t?`If you end your turn now, you lose ${inc.lose}${W.P.guard?` (your Guard blocks ${inc.b} of ${inc.t})`:''}.`:'No attack is coming this turn.'},
  guard:{t:`Guard ${W.P.guard}`,b:'Blocks that much damage from enemy attacks. It is gone at the start of your next turn.',n:inc.t?`If you end your turn now, it blocks ${inc.b} of the ${inc.t} coming at you.`:'No attack is coming this turn.'},
  faith:{t:`Faith ${W.P.faith}`,b:'Faith stays for the whole fight; cards that use it grow stronger with it.'},
  numb:{t:`Numb${W.P.numb>1?' '+W.P.numb:''}`,b:`Your next ${plural(W.P.numb===true?1:W.P.numb,'card')} cost 1 more each.`}};
 return T[k]}
$('.hp').addEventListener('click',e=>{if(!W.S)return;const g=e.target.closest('#guardB');showTip(g||$('.hp'),playerTip(g?'guard':'hp'))});
$('#pbadges').addEventListener('click',e=>{if(!W.S)return;const b=e.target.closest('.badge');if(b)showTip(b,playerTip(b.id==='faithB'?'faith':'numb'))});
$('#drawPile').onclick=()=>W.S&&pileSheet('Draw pile',W.S.draw,'Shown in alphabetical order. The real order stays hidden.');
$('#discard').onclick=()=>W.S&&pileSheet('Discard pile',W.S.disc,'Shuffled back into the draw pile when it runs out.');
$('#inkwell').onclick=()=>W.S&&pileSheet('Inkwell',W.P.inkwell,`Base ${W.R.baseInk} + ink values = ${income()} ink per turn${inkRaw()%1&&income()<10?' (a half waits for the next half)':''}. ${inkRuleText()}`);
$('#endBtn').onclick=()=>{audio();endTurn()};
$('#menuBtn').onclick=()=>{audio();W.S?menuSheet():setupSheet()};
$('#codexBtn').onclick=()=>{audio();codexSheet()};
window.addEventListener('resize',()=>W.S&&layoutHand());
(function(){buildWall('');const m=$('#motes');for(let i=0;i<10;i++){const d=document.createElement('div');d.className='mote';d.style.left=rnd(5,95)+'%';d.style.top=rnd(40,95)+'%';d.style.animationDelay=(-rnd(0,9))+'s';d.style.animationDuration=rnd(7,12)+'s';m.appendChild(d)}})();
function newFight(o){ROOM.hide();return W.newFight(o)}
// a piece earned for the Wunderkammer during a journey: a quiet note on the way back to the map (the room reveals it at home)
function colNote(){const n=W.colNew||0;if(!n)return;W.colNew=0;setTimeout(()=>toast(n>1?`${n} new pieces for the Wunderkammer`:'A new piece for the Wunderkammer'),400)}
// music: the Wunderkammer room and the deck builder play the home scene (the Cabinet's pavan since v5.15)
{const wk0=wkScreen;wkScreen=function(){SND.scene('home');return wk0.apply(this,arguments)}}
{const db0=deckScreen;deckScreen=function(){SND.scene('home');return db0.apply(this,arguments)}}
// any first touch starts the sound (browsers allow it only after one). On phones a touch's pointerdown does not count as
// that gesture, only its end does (pointerup, touchend, click), so the room's drags and taps now start the music too (v5.15)
for(const ev of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(ev,()=>audio(),{capture:true,passive:true});
setupSheet();
window.__wk={contractCelebrate,shopScreen,briefTest:()=>{BRIEFED.delete(W.S);showBrief();renderFoes()},W,CONTENT,newFight,startRun,travel,takeCard,runAfterFight,setupSheet,showMap};

// playtest aid (v5.3.1): a script error shows as a short toast, so a tester can report what went wrong
{let last=0;const show=m=>{const t=Date.now();if(t-last<4000)return;last=t;try{toast('Error: '+String(m).slice(0,140))}catch(_){}};
 window.addEventListener('error',e=>show(e.message||e.error));window.addEventListener('unhandledrejection',e=>show(e.reason&&(e.reason.stack||e.reason.message)||e.reason))}
