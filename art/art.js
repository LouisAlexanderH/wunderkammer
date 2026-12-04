// Art: icons, card art, enemy art and rigs, Masterpiece stages, painted landscapes. Images live in art/img.
// Classic script sharing the page scope with ui/app.js.
const rnd=(a,b)=>a+Math.random()*(b-a);
const P_={eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',sword:'<path d="M20 4L9 15M20 4v5M20 4h-5M7 13l4 4M4 20l3.5-3.5"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 doubt:'<path d="M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.7V15"/><circle cx="12" cy="18.5" r=".6"/>',draw:'<rect x="6" y="3" width="12" height="16" rx="2"/><path d="M12 8v6M9 11h6"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 quill:'<path d="M20 3c-7 0-12 5-13 12l-2 5 5-2c7-1 11-6 11-12V3z"/><path d="M5 19L14 10"/>',flame:'<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1 1 2 2 3 2 0-2-1-4 0-6z"/>',
 roar:'<path d="M6 15l6-6 6 6"/><path d="M6 20l6-6 6 6"/>',hand:'<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 10V3.5a1.5 1.5 0 0 1 3 0V10M14 10V5a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.5-4a1.5 1.5 0 0 1 2.5-1.5L8 13"/>',
 curse:'<path d="M12 12a2 2 0 1 0 2 2 4 4 0 1 0-4-4 6 6 0 1 0 6 6"/>',wave:'<path d="M2 10c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',snow:'<path d="M12 2v20M4 7l16 10M20 7L4 17"/>',
 work:'<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 16l5-5 4 4 3-3 4 4"/>',heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',column:'<path d="M5 4h14M7 7h10M8.5 7v11M12 7v11M15.5 7v11M6 18h12M4.5 21h15"/>',coin:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.6" opacity=".55"/><path d="M12 9.6v4.8M9.6 12h4.8"/>',diamond:'<path d="M12 3l8 9-8 9-8-9z"/>',star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',blot:'<path d="M12 4c3 0 4 3 6 3s3 3 1 5 1 5-2 6-4 2-6 1-6 0-6-3 2-4 0-6 2-4 4-4 2-3 5-3z"/>',horns:'<path d="M4 6c0 6 4 9 8 9s8-3 8-9"/><path d="M8 15v5h8v-5"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',flame2:'<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1 1 2 2 3 2 0-2-1-4 0-6z"/>'};
const ic=(p,c,w,s)=>`<svg ${s?`width="${s}" height="${s}"`:''} viewBox="0 0 24 24" fill="none" stroke="${c||'currentColor'}" stroke-width="${w||2.4}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P_[p]}</svg>`;
const KC={D:['sword','#8E2414','damage',0],G:['shield','#2F5A45','Guard',1],I:['eye','#24507A','Insight',3]};
const QUILL=c=>`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${c||'#F1D58A'}" stroke-width="2" stroke-linecap="round">${P_.quill}</svg>`;
const HAND='<rect x="-20" y="-12" width="40" height="44" rx="16"/><rect x="-20" y="-48" width="9" height="40" rx="4.5"/><rect x="-9" y="-58" width="9" height="50" rx="4.5"/><rect x="2" y="-56" width="9" height="48" rx="4.5"/><rect x="13" y="-46" width="8" height="40" rx="4"/><rect x="-42" y="-4" width="9" height="30" rx="4.5" transform="rotate(-35 -37 10)"/>';
const rock=(base,a,b)=>`<rect width="310" height="190" fill="url(#rockG)"/><rect width="310" height="190" fill="${base}" opacity=".35"/><circle cx="40" cy="30" r="60" fill="${a}" opacity=".45"/><circle cx="270" cy="170" r="80" fill="${b}" opacity=".4"/><circle cx="200" cy="40" r="50" fill="#D9B88F" opacity=".35"/><path d="M0 128 C40 120 70 138 105 126 S170 104 210 112 S270 130 310 118" stroke="#7E5A3A" stroke-width="1.5" fill="none" opacity=".5"/>`;
const svg=inner=>`<svg viewBox="0 0 310 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}<rect width="310" height="190" filter="url(#grain)" opacity=".55"/><rect width="310" height="190" fill="url(#vig)"/></svg>`;
const R0=()=>rock('#C79F74','#B48558','#A9784C');
const ART={
 rebuttal:()=>svg(R0()+'<g stroke="#1A120D" stroke-width="5" stroke-linecap="round" opacity=".85" filter="url(#rough)"><path d="M70 160L190 40"/><path d="M110 168L230 48"/></g><path d="M185 45l14-12-3 18zM225 53l14-12-3 18z" fill="#2E2219"/>'+[0,1,2,3,4].map(i=>`<circle cx="${60+i*14}" cy="60" r="5" fill="#9C2A12"/>`).join('')),
 shelter:()=>svg(rock('#B8916A','#9C754E','#8E6A46')+'<path d="M0 0H310V70C240 40 120 40 0 90Z" fill="#3A2A1C" opacity=".85"/><ellipse cx="155" cy="160" rx="40" ry="14" fill="#2E2219" opacity=".6"/><path d="M140 160c0-20 10-26 15-44 5 18 15 24 15 44z" fill="#E8902E"/><path d="M148 160c0-10 5-14 7-24 2 10 7 14 7 24z" fill="#F7D27A"/><circle cx="155" cy="140" r="60" fill="url(#glowT)"/>'),
 inquiry:()=>svg(R0()+'<path filter="url(#pigment)" d="M155 95m-6 0a6 6 0 1 1 12 0a12 12 0 1 1 -24 0a18 18 0 1 1 36 0a24 24 0 1 1 -48 0a30 30 0 1 1 60 0a36 36 0 1 1 -72 0" fill="none" stroke="#8E2F17" stroke-width="4" stroke-linecap="round"/>'),
 thesis:()=>svg(R0()+`<circle cx="130" cy="90" r="70" fill="url(#spray)"/><g transform="translate(130 104) rotate(-12)" fill="#D2AE84" filter="url(#rough)">${HAND}</g>`),
 antithesis:()=>svg(R0()+`<g transform="translate(175 104) rotate(14) scale(-1 1)" fill="url(#ochreG)" filter="url(#pigment)">${HAND}</g>`),
 synthesis:()=>svg(rock('#D2B07E','#BC9461','#B08452')+`<circle cx="155" cy="95" r="80" fill="#F1D58A" opacity=".35"/><g transform="translate(135 104) rotate(-14)" fill="#B8892E" filter="url(#pigment)">${HAND}</g><g transform="translate(178 104) rotate(14) scale(-1 1)" fill="url(#ochreG)" filter="url(#pigment)">${HAND}</g>`),
 footnote:()=>svg(R0()+[0,1,2,3,4,5,6].map(i=>`<path d="M${90+i*20} 50l3 40" stroke="#2E2219" stroke-width="4" stroke-linecap="round" opacity=".75"/>`).join('')+[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${80+i*21}" cy="130" r="5" fill="#9C2A12"/>`).join('')),
 socratic:()=>svg(R0()+'<circle cx="155" cy="95" r="44" fill="none" stroke="#2E2219" stroke-width="4" opacity=".8"/><circle cx="155" cy="95" r="26" fill="none" stroke="#8E2F17" stroke-width="4"/><circle cx="155" cy="95" r="8" fill="#2E2219"/>'+[0,1,2,3,4,5,6,7].map(i=>{const a=i/8*Math.PI*2;return `<circle cx="${155+Math.cos(a)*64}" cy="${95+Math.sin(a)*64}" r="4" fill="#9C2A12"/>`}).join(''))
};
const TYPES={Strike:['#8E2414','sword'],Guard:['#2F5A45','shield'],Study:['#24507A','eye'],Work:['#7A5A14','column'],Skill:['#4E4A44','diamond'],Token:['#7A6A4A','star'],Curse:['#3A2A34','curse']};
const TYPEI=Object.fromEntries(Object.entries(TYPES).map(([k,v])=>[k,v[1]]));
const tcol=d=>TYPES[d.type][0];
// Card illustrations (decision A1, the polymath's sketchbook): pen and ink drawings, one per card id, in art/cards (full card) and art/cards/m (hand).
// Cards without a drawing (Clergy, Physicians, Sand) keep their drawn SVG.
const CARD_IMG=new Set(["academy", "antithesis", "aporia", "apprentice", "blot", "cavepainting", "charcoal", "chisel", "commission", "counter", "crossexam", "decay", "dialogue", "elenchus", "epoche", "finaltouch", "footnote", "freshink", "frieze", "gadfly", "grandworkshop", "guild", "guilt", "illusion", "inquiry", "irony", "ishtar", "knowthyself", "lyceum", "maieutics", "masterpiece", "memento", "mosaic", "patron", "peripatetic", "perplexity", "perspective", "pigments", "rebuttal", "recollection", "reductio", "scaffold", "second", "shelter", "socratic", "steady", "stele", "stoic", "syllogism", "synthesis", "thesis", "thesun", "underdrawing", "varnish", "votive", "wallrelief", "waxtablet", "workshop", "zeno"]);
// the full drawing is fetched in the background as soon as a card is shown small, and the small one sits under it as a placeholder, so a card view never opens on an empty frame
const WARM=new Set();function warmFull(id){if(WARM.has(id))return;WARM.add(id);(window.requestIdleCallback||((f)=>setTimeout(f,200)))(()=>{const i=new Image();i.src='art/cards/'+id+'.webp';if(i.decode)i.decode().catch(()=>{})})}
function cardArt(id,small){if(CARD_IMG.has(id)){if(small){warmFull(id);return `<img class="cimg" src="art/cards/m/${id}.webp" alt="" draggable="false" decoding="async">`}
  return `<img class="cimg" src="art/cards/${id}.webp" alt="" draggable="false" style="background:#2A2018 url(art/cards/m/${id}.webp) center/cover"><i class="cvig"></i>`}
 if(ART[id])return ART[id]();const d=CARDS[id];const curse=d.type==='Curse';
 return svg((curse?rock('#5A4A52','#3A2A34','#2A1E26'):R0())+`<g transform="translate(155 95) scale(4.6) translate(-12 -12)" fill="none" stroke="${curse?'#1A0E14':TYPES[d.type][0]}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" filter="url(#rough)" opacity=".8">${P_[TYPEI[d.type]]}</g>`)}
const BP='M14 66C20 58 30 52 40 50C48 44 54 40 60 40C60 33 68 31 71 37C84 30 100 24 118 24C140 24 160 30 176 40C192 50 200 66 196 82C194 92 196 104 194 114C192 118 184 118 182 114C180 104 176 96 170 92C150 98 124 98 110 94C108 104 110 112 108 116C106 120 96 120 94 116C94 106 90 96 82 88C72 84 60 80 50 78C38 78 26 74 14 66Z';
const BACK='M40 50C48 44 54 40 60 40C60 33 68 31 71 37C84 30 100 24 118 24C140 24 160 30 176 40C192 50 200 66 196 82';
const V='viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"';
const GRAIN='<rect width="300" height="200" filter="url(#grain)" opacity=".5"/>';
const ARCH='M10 198V64Q10 10 150 10Q290 10 290 64V198Z';
const goldArch=`<path class="goldP" d="${ARCH}" pathLength="100" fill="none" stroke="#F1D58A" stroke-width="3" style="stroke-dasharray:100;stroke-dashoffset:100"/>`;
const caveBg=`<svg ${V}><rect width="300" height="200" fill="url(#rockG)"/><circle cx="50" cy="28" r="95" fill="#E6CA9F" opacity=".38"/><circle cx="270" cy="188" r="125" fill="#7A5232" opacity=".42"/>
 <path d="M0 160C70 148 120 168 170 156S255 138 300 150" stroke="#5E4128" stroke-width="2" fill="none" opacity=".45" filter="url(#rough)"/>
 <g fill="#8E2F17" opacity=".75" filter="url(#pigment)">${[0,1,2,3,4,5].map(i=>`<circle cx="${196+i*13}" cy="172" r="4.6"/>`).join('')}</g>
 <g transform="translate(266 50) rotate(18) scale(.42)" fill="#7A2814" opacity=".32" filter="url(#pigment)">${HAND}</g>${GRAIN}</svg>`;
const egyptBg=`<svg ${V}><rect width="300" height="200" fill="url(#limeG)"/><circle cx="70" cy="30" r="90" fill="#FFF3D6" opacity=".35"/>
 <g>${Array.from({length:15},(_,i)=>`<rect x="${i*20}" y="0" width="20" height="12" fill="${['#24507A','#8E2414','#2F5A45'][i%3]}" opacity=".7"/>`).join('')}</g>
 <path d="M0 14H300M0 176H300" stroke="#5E3A18" stroke-width="2" opacity=".6"/>
 <g stroke="#6E4A22" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round">${[40,64,232,256].map((x,i)=>`<path d="M${x} 40v${18+i%2*8}M${x-6} ${70+i%2*10}h12"/><circle cx="${x}" cy="${110+i*6}" r="5"/><path d="M${x-8} ${140+i%2*6}l4-5 4 5 4-5 4 5"/>`).join('')}</g>${GRAIN}</svg>`;
const mesoBg=`<svg ${V}><rect width="300" height="200" fill="url(#lapisG)"/>
 <g stroke="#0E1A44" stroke-width="1.2" opacity=".55">${Array.from({length:12},(_,r)=>`<path d="M0 ${r*17}H300"/>`+Array.from({length:10},(_,c)=>`<path d="M${c*34+(r%2?17:0)} ${r*17}v17"/>`).join('')).join('')}</g>
 <g>${Array.from({length:9},(_,i)=>`<circle cx="${18+i*33}" cy="186" r="7" fill="#F1E6C8"/><circle cx="${18+i*33}" cy="186" r="3" fill="#D9A93A"/>`).join('')}</g>
 <circle cx="150" cy="40" r="120" fill="#7FA6E0" opacity=".15"/>${GRAIN}</svg>`;
const floodBg=`<svg ${V}><rect width="300" height="200" fill="url(#stormG)"/><path d="M0 40C40 20 80 50 130 30S220 10 300 36V0H0Z" fill="#2A3840" opacity=".7"/><path d="M0 70C60 50 110 80 170 60S260 46 300 64" stroke="#8FA4AE" stroke-width="1.5" fill="none" opacity=".35"/>${GRAIN}</svg>`;
const bearFg=`<svg ${V}><defs><linearGradient id="washG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A44624" stop-opacity=".95"/><stop offset=".55" stop-color="#8E3A1E" stop-opacity=".7"/><stop offset="1" stop-color="#8E3A1E" stop-opacity=".22"/></linearGradient></defs>
 <g transform="translate(36 38) scale(1.08)"><g fill="#8E3A1E" opacity=".35" filter="url(#pigment)"><path d="M120 92C122 102 122 110 120 116C118 120 110 120 108 116L106 94Z"/><path d="M184 86C186 98 188 108 186 114C184 118 176 118 175 114L172 90Z"/></g>
 <path d="${BP}" fill="url(#washG)" filter="url(#pigment)"/>
 <g filter="url(#rough)" fill="none" stroke="#24180F" stroke-linecap="round" stroke-linejoin="round"><path d="${BP}" stroke-width="2.2" opacity=".85"/><path d="${BACK}" stroke-width="4.2"/>
 <path d="M86 40c6 6 8 14 6 24M100 34c6 5 9 12 8 20M150 34c8 4 14 10 16 18" stroke-width="1.5" opacity=".55"/><path d="M22 70c6 2 12 3 18 2" stroke-width="1.6" opacity=".8"/></g>
 <circle cx="36" cy="58" r="2.2" fill="#24180F"/></g></svg>`;
const RIDGE='M0 152L40 106L66 132L108 74L150 126L188 90L226 134L260 106L300 142';
const iceBg=`<svg ${V}><rect width="300" height="200" fill="url(#skyG)"/><circle cx="214" cy="54" r="42" fill="#FFFFFF" opacity=".25"/><circle cx="214" cy="54" r="21" fill="#F7F3EA"/>
 <path d="M0 128L52 92L96 118L140 84L186 112L236 80L300 116V200H0Z" fill="#8E9BA5" opacity=".55" filter="url(#rough)"/>
 <path d="M0 140L34 116L80 136L124 104L168 132L214 108L262 128L300 112V200H0Z" fill="#5D6A73" opacity=".8" filter="url(#rough)"/>
 <path d="${RIDGE}V200H0Z" fill="#26231F" filter="url(#pigment)"/><path d="M108 74L121 94L97 92ZM188 90L199 104L178 104ZM40 106L51 120L30 120ZM260 106L270 118L251 118Z" fill="#F4F0E6" filter="url(#rough)"/>${GRAIN}</svg>`;
const robberFg=`<svg ${V}><g filter="url(#rough)">
 <path d="M118 46l-6-26" stroke="#4E3420" stroke-width="5" stroke-linecap="round"/><path d="M106 22c0-10 6-14 6-22 4 6 10 10 8 20-1 6-5 9-8 9s-6-3-6-7z" fill="#E8902E"/><path d="M110 22c0-5 2-7 3-11 2 4 4 6 3 10 0 3-2 4-3 4s-3-1-3-3z" fill="#F7D27A"/>
 <circle cx="112" cy="16" r="40" fill="url(#glowT)"/>
 <path d="M148 78l-24-10-6-20" stroke="#8E3A1E" stroke-width="9" stroke-linecap="round" fill="none"/>
 <path d="M140 74h30l6 40h-42z" fill="#8E3A1E"/><path d="M132 112h48l8 34h-64z" fill="#F1E6CC"/><path d="M156 112v34" stroke="#C9B48A" stroke-width="1.5"/>
 <path d="M138 146h12l-6 44h-12zM164 146h12l14 42h-12z" fill="#8E3A1E"/>
 <circle cx="152" cy="58" r="15" fill="#8E3A1E"/><path d="M146 40c14-8 32-2 34 14 1 12-3 22-6 28h-12c3-8 3-16-2-20-6 0-12-6-14-22z" fill="#1A120D"/>
 <path d="M141 56c2-1 5-1 7 0-2 2-5 2-7 0z" fill="#1A120D"/>
 <path d="M172 80l20 20" stroke="#8E3A1E" stroke-width="9" stroke-linecap="round"/><path d="M190 92c12-6 30 4 30 22 0 14-9 20-18 20s-18-6-18-20c0-9 2-16 6-22z" fill="#C9A24A"/><path d="M194 96l14 4" stroke="#8A6A2A" stroke-width="2"/>
 </g></svg>`;
const mummyFg=`<svg ${V}><path d="M100 200V70Q100 34 150 34Q200 34 200 70V200Z" fill="#1E140C" opacity=".85"/><g filter="url(#rough)">
 <path d="M134 74Q150 66 166 74L172 184Q150 192 128 184Z" fill="#E3D5B0"/>
 <g stroke="#9C8A62" stroke-width="2" fill="none" opacity=".9">${[84,96,108,120,132,144,156,168,178].map((y,i)=>`<path d="M${130+i%2*2} ${y+4}L${170-i%2*2} ${y-4}"/>`).join('')}</g>
 <path d="M140 84l-30 16-6 6M160 84l28 14 8 4" stroke="#E3D5B0" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M114 98l-6 6M184 96l8 6" stroke="#9C8A62" stroke-width="2"/>
 <ellipse cx="150" cy="56" rx="14" ry="17" fill="#E9DDBE"/><path d="M137 50l26 6M137 60l26-4M138 68l24 0" stroke="#9C8A62" stroke-width="1.6"/>
 <path d="M143 55h5M153 55h5" stroke="#F1D58A" stroke-width="2.4" stroke-linecap="round" style="filter:drop-shadow(0 0 3px #F1D58A)"/></g></svg>`;
const CUNEI=(()=>{let s='';for(let r=0;r<9;r++)for(let c=0;c<7;c++){if(Math.random()<.18)continue;const x=120+c*9+(r%2)*3,y=96+r*10;s+=`<path d="M${x} ${y}h5l-2.5 4z"/>`}return s})();
const STELE='M112 192V62Q112 22 150 22Q188 22 188 62V192Z';
const lawFg=`<svg ${V}><path d="${STELE}" fill="url(#basaltG)" filter="url(#rough)"/>
 <path d="M120 86H180" stroke="#55555E" stroke-width="1.5"/>
 <g fill="#4A4A54" filter="url(#rough)"><path d="M160 46h10v34h-14v-18z"/><circle cx="163" cy="40" r="6"/><path d="M136 52h8v28h-10z"/><circle cx="140" cy="46" r="5"/><path d="M144 58l14-4" stroke="#4A4A54" stroke-width="3"/></g>
 <g fill="#6A6A74">${CUNEI}</g></svg>`;
const guardFg=`<svg ${V}><g filter="url(#rough)" stroke="#3A3226" stroke-width="1.6" stroke-linejoin="round">
 <path d="M112 100Q150 30 236 22Q220 52 214 98Z" fill="#CFC2A4"/><g fill="none" stroke-width="1.2" opacity=".7">${[0,1,2,3,4,5].map(i=>`<path d="M${124+i*16} ${96-i*2}Q${150+i*12} ${60-i*5} ${200+i*6} ${34-i*1}"/>`).join('')}</g>
 <path d="M94 124Q96 100 124 98L204 98Q228 100 230 124L228 146Q204 150 124 148Q100 146 94 134Z" fill="#D9CDB2"/>
 ${[[92,150],[106,150],[134,148],[196,148],[214,146]].map(([x,y])=>`<path d="M${x} ${y-4}h11v36h-13z" fill="#D9CDB2"/><path d="M${x-2} ${y+32}h14" stroke-width="3"/>`).join('')}
 <path d="M228 120q14 4 12 22" fill="none" stroke-width="2.5"/>
 <path d="M80 96h22v22h-22z" fill="#D9CDB2"/><ellipse cx="88" cy="80" rx="14" ry="16" fill="#D9CDB2"/>
 <path d="M72 64h32V36H72z" fill="#C9BC9C"/><path d="M72 46h32M72 56h32" stroke-width="1.2"/>
 <path d="M74 88h22v26q-11 6-22 0z" fill="#8A7A5A"/><g stroke="#3A3226" stroke-width="1" opacity=".8"><path d="M75 94h20M75 100h20M75 106h20"/></g>
 <circle cx="82" cy="76" r="1.6" fill="#3A3226"/></g></svg>`;
const floodFg=`<svg ${V}><g class="water" style="transform:translateY(60px)">
 <path d="M-20 100c20-12 40-12 60 0s40 12 60 0 40-12 60 0 40 12 60 0 40-12 60 0 40 12 60 0V260H-20Z" fill="#5E8494" opacity=".55"/>
 <path d="M-40 118c20-12 40-12 60 0s40 12 60 0 40-12 60 0 40 12 60 0 40-12 60 0 40 12 60 0V260H-40Z" fill="url(#seaG)" opacity=".85"/>
 <path d="M150 104q-24 0-30-10h60q-6 10-30 10z" fill="#2A1D12"/><path d="M150 94V70l16 14z" fill="#C9B48A" opacity=".85"/>
 <path d="M-20 140c20-12 40-12 60 0s40 12 60 0 40-12 60 0 40 12 60 0 40-12 60 0 40 12 60 0V260H-20Z" fill="#0E1C24"/>
 <path d="M-20 140c20-12 40-12 60 0s40 12 60 0 40-12 60 0 40 12 60 0 40-12 60 0 40 12 60 0" stroke="#D7ECF4" stroke-width="1.5" fill="none" opacity=".5"/></g></svg>`;
const EART={
 bear:{acc:'#F0A060',dim:.6,bg:caveBg,fg:bearFg,gold:`<g transform="translate(36 38) scale(1.08)"><path class="goldP" d="${BP}" pathLength="100" fill="none" stroke="#F1D58A" stroke-width="1.6" style="stroke-dasharray:100;stroke-dashoffset:100"/></g>`,idle:'idle-breathe'},
 ice:{acc:'#CFEAFF',dim:1,bg:iceBg,fg:'<div class="mist"></div>',gold:`<path class="goldP" d="${RIDGE}" pathLength="100" fill="none" stroke="#F1D58A" stroke-width="2.4" stroke-linejoin="round" style="stroke-dasharray:100;stroke-dashoffset:100"/>`,idle:'',flakes:1},
 robber:{acc:'#F2C46A',dim:.62,bg:egyptBg,fg:robberFg,gold:goldArch,idle:'idle-breathe'},
 mummy:{acc:'#E8DDB0',dim:.62,bg:egyptBg,fg:mummyFg,gold:goldArch,idle:'idle-breathe'},
 law:{acc:'#A8BCF0',dim:.66,bg:mesoBg,fg:lawFg,gold:`<path class="goldP" d="${STELE}" pathLength="100" fill="none" stroke="#F1D58A" stroke-width="2.2" style="stroke-dasharray:100;stroke-dashoffset:100"/>`,idle:''},
 guardian:{acc:'#F0CE70',dim:.62,bg:mesoBg,fg:guardFg,gold:goldArch,idle:'idle-breathe'},
 flood:{acc:'#8FD6EA',dim:.78,bg:floodBg,fg:floodFg,gold:goldArch,idle:'idle-sway',rain:1}
};
const CRACKS=['M150 0L146 22L157 41L148 66','M0 92L24 98L39 89L62 106','M300 70L274 81L262 105L238 112','M120 200L128 176L117 157L133 139','M212 200L201 171L216 149','M60 0L66 18L56 34'].map(d=>`<path class="crack" d="${d}" pathLength="100" fill="none" stroke="#140D09" stroke-width="2" stroke-linecap="round" style="stroke-dasharray:100;stroke-dashoffset:100" filter="url(#rough)"/>`).join('');
const BEAR_HATCH=(()=>{let s='';const pts=[[64,41],[71,37],[79,33],[87,30],[95,28],[103,26],[111,25],[119,24],[127,24],[135,25],[143,26],[151,28],[159,31],[166,35],[173,39],[180,44],[186,50],[190,57],[193,64],[195,72]];
 pts.forEach(([x,y],i)=>{for(let k=0;k<3;k++){const dx=(x>168?-4:-1.5)+rnd(-1.5,1.5),len=rnd(5,12)-k*1.5;s+=`<path d="M${(x+k*2.6).toFixed(1)} ${(y+2.5+k*1.2).toFixed(1)}l${dx.toFixed(1)} ${len.toFixed(1)}"/>`}});
 [[44,52],[50,49],[56,47]].forEach(([x,y])=>{s+=`<path d="M${x} ${y}l1 9"/><path d="M${x+3} ${y+1}l.5 7"/>`});
 [[97,98],[101,99],[105,100],[177,96],[181,97],[185,98],[189,99]].forEach(([x,y])=>{s+=`<path d="M${x} ${y}l-.5 ${rnd(9,14).toFixed(1)}"/>`});return s})();
const bearFg2=`<svg ${V}><defs><linearGradient id="washG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A44624" stop-opacity=".97"/><stop offset=".55" stop-color="#8E3A1E" stop-opacity=".78"/><stop offset="1" stop-color="#7A2E16" stop-opacity=".4"/></linearGradient>
 <linearGradient id="bellyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A140A" stop-opacity="0"/><stop offset="1" stop-color="#3A140A" stop-opacity=".62"/></linearGradient><clipPath id="bearClip"><path d="${BP}"/></clipPath></defs>
 <g transform="translate(36 38) scale(1.08)">
 <g fill="none" stroke="#24180F" stroke-linecap="round" filter="url(#rough)"><path d="${BACK}" transform="translate(-9 -5)" stroke-width="2" opacity=".18"/><path d="${BACK}" transform="translate(-4.5 -2.5)" stroke-width="2.4" opacity=".32"/><path d="M14 66C20 58 30 52 40 50" transform="translate(-7 -4)" stroke-width="2" opacity=".28"/></g>
 <g fill="#8E3A1E" opacity=".38" filter="url(#pigment)"><path d="M120 92C122 102 122 110 120 116C118 120 110 120 108 116L106 94Z"/><path d="M184 86C186 98 188 108 186 114C184 118 176 118 175 114L172 90Z"/></g>
 <path d="${BP}" fill="url(#washG)" filter="url(#pigment)"/>
 <g clip-path="url(#bearClip)"><path d="M40 70C70 82 92 88 112 88C132 92 156 92 176 84L200 120H10Z" fill="url(#bellyG)" filter="url(#pigment)"/><ellipse cx="128" cy="42" rx="46" ry="13" fill="#C9683A" opacity=".35" filter="url(#pigment)"/>
  <g fill="#5E200C" opacity=".35">${Array.from({length:26},()=>`<circle cx="${rnd(30,190).toFixed(0)}" cy="${rnd(36,100).toFixed(0)}" r="${rnd(.6,1.6).toFixed(1)}"/>`).join('')}</g></g>
 <g fill="none" stroke="#24180F" stroke-linecap="round" stroke-width="1.15" opacity=".62" filter="url(#rough)">${BEAR_HATCH}</g>
 <g filter="url(#rough)" fill="none" stroke="#24180F" stroke-linecap="round" stroke-linejoin="round"><path d="${BP}" stroke-width="2.3" opacity=".88"/><path d="${BACK}" stroke-width="4.4"/>
  <path d="M86 40c6 6 8 14 6 24M100 34c6 5 9 12 8 20M150 34c8 4 14 10 16 18" stroke-width="1.6" opacity=".55"/><path d="M22 70c6 2 12 3 18 2" stroke-width="1.6" opacity=".8"/>
  <path d="M62 38c2-3 6-3 8 0" stroke-width="1.6"/><path d="M30 54c4-3 9-3 13 0" stroke-width="1.5" opacity=".8"/><path d="M14 66c4 .5 8-.5 11-2.5" stroke-width="1.5"/><path d="M17 69c5 1.5 10 .5 14-2" stroke-width="1.3" opacity=".75"/>
  <path d="M95 118l-2.5 3.5M99 119.5l-1.2 3.6M103 119.5l0 3.8M107 118.5l1 3.4M178 115.5l-2 3.4M182 116.5l-.8 3.6M186 116l.6 3.4" stroke-width="1.6"/></g>
 <circle cx="16.5" cy="64.5" r="1.3" fill="#24180F"/><circle cx="36" cy="58" r="2.4" fill="#24180F"/><circle cx="36.8" cy="57.2" r=".8" fill="#F0A060"/></g></svg>`;
const iceFg2=`<svg ${V}><defs><linearGradient id="iceG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4FAFD"/><stop offset=".6" stop-color="#B9CFDC"/><stop offset="1" stop-color="#7C97A8"/></linearGradient></defs>
 <g filter="url(#rough)">
 <path d="M34 200L52 156L78 138L104 146L126 116L152 128L178 104L204 130L230 122L254 150L272 200Z" fill="url(#iceG)" stroke="#22323C" stroke-width="2.2" stroke-linejoin="round"/>
 <g fill="#7F9CAE" opacity=".55"><path d="M126 116L140 150L104 146Z"/><path d="M178 104L190 146L152 128Z"/><path d="M230 122L236 168L204 130Z"/><path d="M78 138L84 178L52 156Z"/></g>
 <g fill="#FFFFFF" opacity=".7"><path d="M126 116L134 128L118 128Z"/><path d="M178 104L186 118L168 116Z"/><path d="M230 122L238 134L222 132Z"/><path d="M78 138L86 148L70 148Z"/></g>
 <g fill="none" stroke="#2D4656" stroke-width="1.6" stroke-linecap="round" opacity=".85"><path d="M140 150L146 166L141 182L148 200"/><path d="M190 146L184 164L192 180"/><path d="M104 146L98 166L106 186"/><path d="M236 168L230 186"/></g>
 <g fill="none" stroke="#CFEAFF" stroke-width="1.2" opacity=".9"><path d="M141 152L146 166"/><path d="M190 148L185 162"/></g>
 <g fill="#1F1C19" opacity=".9">${[[80,131,.72],[101,136,.6]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0c2-7 9-11 17-10 6 1 10 5 10 10l-1 9h-3l-1-6-3 1-1 5h-3l-1-6c-4 1-7 0-10-1l-1 7H0l1-8c-3 0-5 2-6 6l-1-1c0-5 3-7 6-6z"/><path d="M-1 1c-3 2-4 6-3 9" stroke="#1F1C19" stroke-width="1.4" fill="none"/></g>`).join('')}</g>
 <g fill="#E8F3F8" stroke="#22323C" stroke-width="1">${[[110,146,9],[118,147,6],[160,131,8],[167,133,5],[214,132,7],[244,146,8]].map(([x,y,l])=>`<path d="M${x-2.5} ${y}L${x} ${y+l}L${x+2.5} ${y}Z"/>`).join('')}</g>
 </g></svg>`;
EART.bear.fg=bearFg2;
EART.ice.fg=iceFg2+'<div class="mist"></div>';
const AUR_B='M20 64C22 56 30 51 38 50L46 45C58 40 74 34 90 32C110 28 140 32 160 38C176 42 188 52 190 64C190 74 186 80 184 86L186 112H178L174 90C160 94 130 94 112 92L108 112H100L98 90C86 88 74 84 66 78C58 82 50 82 44 78C36 76 28 74 22 70Z';
const AUR_H='M46 46C40 32 48 18 64 14M54 44C56 30 66 22 80 22';
const aurochsFg=`<svg ${V}><defs><clipPath id="aurClip"><path d="${AUR_B}"/></clipPath><linearGradient id="aurG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1E1610"/><stop offset=".35" stop-color="#3A2418"/><stop offset=".7" stop-color="#8E3A1E" stop-opacity=".85"/><stop offset="1" stop-color="#A44624" stop-opacity=".6"/></linearGradient></defs>
 <g transform="translate(40 40) scale(1.1)">
 <g fill="none" stroke="#1A120D" stroke-linecap="round" filter="url(#rough)" opacity=".25"><path d="M20 64C22 56 30 51 38 50L46 45C58 40 74 34 90 32" transform="translate(-8 -5)" stroke-width="2"/></g>
 <path d="${AUR_B}" fill="url(#aurG)" filter="url(#pigment)"/>
 <g clip-path="url(#aurClip)"><path d="M60 80C90 92 130 96 190 90L200 120H40Z" fill="#120A06" opacity=".5" filter="url(#pigment)"/><ellipse cx="150" cy="46" rx="34" ry="10" fill="#C9683A" opacity=".3" filter="url(#pigment)"/>
  <g fill="#120A06" opacity=".55">${Array.from({length:18},()=>`<circle cx="${rnd(110,185).toFixed(0)}" cy="${rnd(44,84).toFixed(0)}" r="${rnd(1,2.6).toFixed(1)}"/>`).join('')}</g></g>
 <g fill="none" stroke="#120A06" stroke-linecap="round" stroke-width="1.2" opacity=".6" filter="url(#rough)">${Array.from({length:16},(_,i)=>`<path d="M${70+i*6} ${36-Math.sin(i/5)*3}l-2 ${rnd(7,12).toFixed(1)}"/>`).join('')}</g>
 <g filter="url(#rough)" fill="none" stroke="#120A06" stroke-linecap="round" stroke-linejoin="round"><path d="${AUR_B}" stroke-width="2.6"/><path d="${AUR_H}" stroke-width="4.4"/><path d="${AUR_H}" stroke="#E8D9B8" stroke-width="1.2" opacity=".5"/>
  <path d="M188 58C196 64 198 78 196 92" stroke-width="2.2"/><path d="M196 92l-3 6M196 92l3 6" stroke-width="1.6"/><path d="M44 78C50 86 56 88 64 86" stroke-width="1.4" opacity=".7"/><path d="M104 108v4M180 108v4" stroke-width="3"/></g>
 <circle cx="34" cy="58" r="2.4" fill="#120A06"/><circle cx="34.8" cy="57.2" r=".8" fill="#E8B070"/><circle cx="22.5" cy="64.5" r="1.3" fill="#120A06"/></g></svg>`;
EART.aurochs={acc:'#E8B070',dim:.58,bg:caveBg,fg:aurochsFg,gold:`<g transform="translate(40 40) scale(1.1)"><path class="goldP" d="${AUR_B}" pathLength="100" fill="none" stroke="#F1D58A" stroke-width="1.6" style="stroke-dasharray:100;stroke-dashoffset:100"/></g>`,idle:'idle-breathe'};
const JACKAL='M90 100L120 86L124 58L132 82L138 62L142 86C150 90 160 94 210 96C222 98 226 106 222 112L218 170H208L204 122C190 124 176 122 166 118L162 172H152L148 114C138 110 132 106 126 104L98 106Z';
const jackalFg=`<svg ${V}><g filter="url(#rough)"><path d="M222 104C240 118 242 142 232 158" stroke="#14100C" stroke-width="7" fill="none" stroke-linecap="round"/>
 <path d="${JACKAL}" fill="#1A1612" stroke="#0A0806" stroke-width="2"/><path d="M128 100C134 96 142 96 146 100L144 108C138 106 132 106 128 106Z" fill="#C9A24A"/><path d="M130 103h14" stroke="#24507A" stroke-width="2"/>
 <path d="M126 64L130 80M138 66L141 82" stroke="#5A4A3A" stroke-width="2"/><path d="M168 104c10-4 26-4 36 0" stroke="#3A3028" stroke-width="2" fill="none"/></g>
 <circle cx="116" cy="92" r="2.6" fill="#F2C46A" style="filter:drop-shadow(0 0 3px #F2C46A)"/></svg>`;
const sandFg=`<svg ${V}><g filter="url(#rough)"><path d="M0 200V168C60 150 120 176 180 160S270 150 300 164V200Z" fill="#C9A060"/><path d="M0 200V182C80 172 160 192 300 178V200Z" fill="#A47A3A"/>
 <path d="M96 170C110 120 130 80 150 40C170 80 190 120 204 170Z" fill="#D9B880" opacity=".85"/>
 <g fill="none" stroke="#7A5A2A" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M110 150C140 140 170 146 196 150"/><path d="M118 120C140 112 162 116 186 122"/><path d="M128 92C142 86 158 88 174 94"/><path d="M138 66C146 62 156 62 164 66"/></g>
 <g fill="none" stroke="#F1E2BC" stroke-width="2" stroke-linecap="round" opacity=".8"><path d="M30 80C70 70 90 90 130 80"/><path d="M180 60C220 50 240 70 280 60"/><path d="M20 120C60 112 80 128 110 122"/><path d="M200 110C230 104 250 116 290 108"/></g></g>
 <g fill="#8A6A3A">${Array.from({length:30},()=>`<circle cx="${rnd(20,280).toFixed(0)}" cy="${rnd(30,170).toFixed(0)}" r="${rnd(.8,2).toFixed(1)}"/>`).join('')}</g></svg>`;
const CROC='M58 132C70 124 92 122 112 120C122 112 134 108 146 112C170 116 200 116 236 122C256 126 274 132 296 140C272 144 250 144 232 142C200 146 160 146 132 142C110 144 84 142 62 140Z';
const crocFg=`<svg ${V}><ellipse cx="150" cy="150" rx="148" ry="30" fill="#3E7FA6" opacity=".9"/><ellipse cx="150" cy="146" rx="132" ry="20" fill="#5E9FC0" opacity=".5"/><g filter="url(#rough)"><path d="${CROC}" fill="#4E5A3A" stroke="#14180E" stroke-width="2.4"/>
 <g fill="#3A4428">${Array.from({length:12},(_,i)=>`<path d="M${150+i*10} ${117-Math.sin(i/3)*2}l5-8 5 8z"/>`).join('')}</g><path d="M62 136L112 132" stroke="#14180E" stroke-width="2"/>
 <g fill="#F1E6CC">${Array.from({length:7},(_,i)=>`<path d="M${68+i*7} 133l2.5 4 2.5-4z"/>`).join('')}</g><path d="M140 110c4-4 10-4 12 0" fill="#3A4428" stroke="#14180E" stroke-width="1.6"/></g>
 <circle cx="146" cy="110" r="2.4" fill="#E8C060" style="filter:drop-shadow(0 0 3px #E8C060)"/><g stroke="#8FB8D8" stroke-width="2" opacity=".6" fill="none"><path d="M20 150c20-4 40 4 60 0M180 160c20-4 40 4 60 0M90 176c20-4 40 4 60 0"/></g></svg>`;
const colossusFg=`<svg ${V}><g filter="url(#rough)"><path d="M92 196V150H208V196Z" fill="#9C8060" stroke="#2A2016" stroke-width="2.4"/>
 <path d="M112 152V112C112 100 120 94 130 92H170C180 94 188 100 188 112V152Z" fill="#B89A70" stroke="#2A2016" stroke-width="2.4"/>
 <path d="M112 150h28v30h-28zM160 150h28v30h-28z" fill="#A88A62" stroke="#2A2016" stroke-width="2"/><path d="M118 120l-6 30h28M182 120l6 30h-28" stroke="#2A2016" stroke-width="2" fill="none"/>
 <path d="M124 60C124 40 136 30 150 30S176 40 176 60L184 96H116Z" fill="#C9A24A" stroke="#2A2016" stroke-width="2.4"/><g stroke="#24507A" stroke-width="3">${[44,54,64,74,84].map(y=>`<path d="M${122+(y-40)*.2} ${y}H${178-(y-40)*.2}"/>`).join('')}</g>
 <ellipse cx="150" cy="62" rx="14" ry="17" fill="#B89A70" stroke="#2A2016" stroke-width="2"/><path d="M143 60h5M152 60h5" stroke="#1A140F" stroke-width="2.4" stroke-linecap="round"/><path d="M146 72h8M150 78v8" stroke="#2A2016" stroke-width="2"/>
 <path d="M136 96L142 130L132 166M170 104l10 22" stroke="#2A2016" stroke-width="1.6" fill="none" opacity=".8"/></g></svg>`;
const SERP='M40 170C60 120 110 120 130 150C150 180 200 180 214 140C226 106 210 80 186 72C176 69 168 72 164 80';
const serpentFg=`<svg ${V}><circle cx="236" cy="58" r="30" fill="#D9542C" opacity=".9"/><circle cx="246" cy="56" r="30" fill="#140E1C" opacity=".85"/><g filter="url(#rough)">
 <path d="${SERP}" fill="none" stroke="#0E0A12" stroke-width="30" stroke-linecap="round"/><path d="${SERP}" fill="none" stroke="#3A2A44" stroke-width="24" stroke-linecap="round"/>
 <path d="${SERP}" fill="none" stroke="#C9A24A" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round" transform="translate(0 6)" opacity=".85"/>
 <path d="M164 80C158 66 162 52 176 46C190 42 204 50 206 62L190 66L204 72C200 82 186 86 176 84Z" fill="#3A2A44" stroke="#0E0A12" stroke-width="2.4"/><path d="M190 66L204 72" stroke="#D9542C" stroke-width="2"/></g>
 <circle cx="182" cy="56" r="2.6" fill="#F2C46A" style="filter:drop-shadow(0 0 4px #F2C46A)"/></svg>`;
const nightBg=`<svg ${V}><rect width="300" height="200" fill="#121A2E"/><g fill="#F1E6CC">${Array.from({length:40},()=>`<circle cx="${rnd(0,300).toFixed(0)}" cy="${rnd(0,140).toFixed(0)}" r="${rnd(.4,1.4).toFixed(1)}" opacity="${rnd(.3,.9).toFixed(2)}"/>`).join('')}</g>
 <path d="M0 170C80 160 220 180 300 166V200H0Z" fill="#1E4F73" opacity=".6"/><path d="M40 160h70l-10 8H52z" fill="#C9A24A" opacity=".55"/><path d="M75 160V140" stroke="#C9A24A" stroke-width="2" opacity=".55"/>${GRAIN}</svg>`;
Object.assign(EART,{
 jackal:{acc:'#F2C46A',dim:.6,bg:egyptBg,fg:jackalFg,gold:goldArch,idle:'idle-breathe'},
 sandstorm:{acc:'#F1E2BC',dim:.7,bg:egyptBg,fg:sandFg,gold:goldArch,idle:'idle-sway'},
 croc:{acc:'#9FD0A0',dim:.62,bg:egyptBg,fg:crocFg,gold:goldArch,idle:'idle-breathe'},
 colossus:{acc:'#F0CE70',dim:.6,bg:egyptBg,fg:colossusFg,gold:goldArch,idle:'idle-breathe'},
 serpent:{acc:'#D9A0F0',dim:1,bg:nightBg,fg:serpentFg,gold:goldArch,idle:'idle-sway'}});
const HORSE='M14 56C14 52 18 46 24 40C28 36 34 32 40 28L43 19L48 26C58 26 70 34 80 42C92 46 108 46 122 48C132 50 138 56 136 64C134 70 128 72 124 76L122 98H116L112 80C102 82 88 82 74 80L68 80L66 98H60L58 72C54 66 48 60 42 56C38 60 34 62 30 62C26 64 20 64 16 62C14 60 14 58 14 56Z';
const FALCON='M84 22C92 20 100 24 102 30L107 34L100 36C98 40 96 44 96 48C100 58 104 68 104 78L118 96L107 96L98 87L94 98H88L88 86C76 84 68 74 66 62C64 50 70 40 76 32C78 26 80 23 84 22Z';
const LION='M20 58L24 52C28 46 34 44 40 44C44 36 54 34 62 38C66 40 70 44 72 46C88 44 104 44 116 46C124 48 128 54 128 62L127 70L130 90H123L118 72C112 74 104 75 96 74L92 90H86L84 74C78 74 72 72 66 70L64 90H58L56 72C52 70 48 68 44 68L40 90H34L34 68C28 66 24 64 22 62L27 60Z';
const ln=(d,w,c,o,ex)=>`<path class="ln" pathLength="100" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o||1}" ${ex||''}/>`;
const frameL=(c1,c2,orn)=>`<g class="L5 fr" style="transform-origin:80px 55px"><rect x="3" y="3" width="154" height="104" rx="2" fill="none" stroke="${c2}" stroke-width="8"/><rect x="3" y="3" width="154" height="104" rx="2" fill="none" stroke="${c1}" stroke-width="3.5"/><rect x="8.5" y="8.5" width="143" height="93" fill="none" stroke="${c1}" stroke-width=".9" opacity=".8"/>${orn||''}${[[5,5],[155,5],[5,105],[155,105]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="${c1}" stroke="#6E5418" stroke-width=".8"/>`).join('')}</g>`;
const MP={
 cave:{name:'Horse',medium:'charcoal and ochre on rock',stages:['Sketch','Contour','Ochre','Detail','Complete'],
  draw:k=>`<rect width="160" height="110" fill="url(#rockG)"/><circle cx="30" cy="20" r="50" fill="#E6CA9F" opacity=".35"/><circle cx="140" cy="100" r="60" fill="#7A5232" opacity=".35"/><rect width="160" height="110" filter="url(#grain)" opacity=".5"/>
  ${k>=3?`<g class="L3"><path class="fi" d="${HORSE}" fill="url(#ochreG)" opacity=".88" filter="url(#pigment)"/><path class="fi" d="M43 24C54 26 66 34 79 40L77 45C66 40 54 32 42 30Z" fill="#1A120D"/><path class="fi" d="M14 56C14 52 16 50 20 49L23 61C18 63 14 60 14 56Z" fill="#2A1A10" opacity=".85"/><path class="fi" d="M134 57C142 61 146 71 143 82L139 80C141 72 138 65 132 61Z" fill="#1A120D"/></g>`:''}
  <g class="L1" filter="url(#rough)">${ln(HORSE,.8,'#3A2A1C',.5,'transform="translate(1.5 -1.2)"')}${ln(HORSE,.6,'#3A2A1C',.35,'transform="translate(-1.2 1.4)"')}${ln('M76 62m-40 0a40 18 0 1 0 80 0a40 18 0 1 0 -80 0',.5,'#3A2A1C',.3)}${ln('M28 46m-11 0a11 9 0 1 0 22 0a11 9 0 1 0 -22 0',.5,'#3A2A1C',.3)}</g>
  ${k>=2?`<g class="L2" filter="url(#rough)">${ln(HORSE,2.4,'#1A120D')}${ln('M44 26C54 28 66 36 78 42',2.6,'#1A120D')}${ln('M134 58C142 62 145 72 142 82',2.2,'#1A120D')}${ln('M64 80L64 96M118 80L119 96',1.4,'#1A120D',.7)}${ln('M20 62C26 66 32 66 38 60',1.1,'#1A120D',.6)}</g>`:''}
  ${k>=4?`<g class="L4" filter="url(#rough)">${ln('M14 56C14 52 18 46 24 40C28 36 34 32 40 28',1.4,'#1A120D',.35,'transform="translate(-5 -4)"')}${ln('M14 56C14 52 18 46 24 40C28 36 34 32 40 28',1.2,'#1A120D',.2,'transform="translate(-9 -8)"')}
   ${[0,1,2,3,4,5].map(i=>ln(`M${50+i*5} ${34+i*1.8}l-2 ${8+i%2*3}`,.9,'#1A120D',.55)).join('')}${[0,1,2,3,4,5].map(i=>ln(`M${80+i*7} 73l-1 6`,.9,'#1A120D',.55)).join('')}
   <circle class="fi" cx="30" cy="40" r="1.6" fill="#1A120D"/><circle class="fi" cx="17" cy="54" r="1" fill="#1A120D"/><path class="fi" d="M59 95h8v3h-8zM115 95h8v3h-8z" fill="#1A120D"/>
   ${[0,1,2,3,4,5,6].map(i=>`<circle class="fi" cx="${36+i*9}" cy="103" r="2.6" fill="#9C2A12" style="animation-delay:calc(${i*.07}s * var(--sp,1))"/>`).join('')}</g>`:''}
  ${k>=5?frameL('#C9A24A','#2A1A0E'):''}`},
 egypt:{name:'Falcon',medium:'pigment on papyrus',stages:['Red grid','Black outline','Colour','Detail','Complete'],
  draw:k=>`<rect width="160" height="110" fill="#E4CC94"/><g stroke="#B89A5E" stroke-width=".6" opacity=".45">${Array.from({length:12},(_,i)=>`<path d="M0 ${i*9+3}H160"/>`).join('')}${Array.from({length:9},(_,i)=>`<path d="M${i*20+6} 0V110" opacity=".5"/>`).join('')}</g><rect width="160" height="110" filter="url(#grain)" opacity=".35"/>
  ${k>=3?`<g class="L3"><path class="fi" d="${FALCON}" fill="#2E4A64"/><path class="fi" d="M76 36C72 50 74 66 84 78L100 82C94 66 88 50 80 36Z" fill="#24507A"/><path class="fi" d="M96 48C100 58 103 68 103 78L98 80C96 68 94 58 92 50Z" fill="#C9A24A"/><path class="fi" d="M100 30L107 34L100 36Z" fill="#D9A93A"/><circle class="fi" cx="88" cy="11" r="7" fill="#B5462B"/></g>`:''}
  <g class="L1">${Array.from({length:11},(_,i)=>ln(`M${10+i*14} 6V104`,.4,'#B5462B',.55)).join('')}${Array.from({length:7},(_,i)=>ln(`M6 ${8+i*15}H154`,.4,'#B5462B',.55)).join('')}${ln(FALCON,.9,'#B5462B',.75)}</g>
  ${k>=2?`<g class="L2">${ln(FALCON,1.8,'#1A140F')}${ln('M78 40C84 52 92 66 100 80',1.3,'#1A140F')}${ln('M88 86L88 98M94 86L94 98',1.4,'#1A140F')}</g>`:''}
  ${k>=4?`<g class="L4">${[0,1,2,3].map(r=>Array.from({length:3},(_,i)=>ln(`M${78+i*5+r*3} ${48+r*8}q2 3 4 0`,.8,'#E8DDB0',.9)).join('')).join('')}<circle class="fi" cx="91" cy="29" r="1.8" fill="#1A140F"/>${ln('M91 31C91 37 89 41 85 43',1.4,'#1A140F')}${ln('M82 11a6 6 0 1 0 12 0',.8,'#7A2814')}
   <g class="fi" fill="none" stroke="#1A140F" stroke-width="1.3" stroke-linecap="round"><path d="M28 20a4 5 0 1 1 .01 0M28 30v12M22 32h12"/><path d="M20 52l4-3 4 3 4-3 4 3 4-3"/><circle cx="28" cy="66" r="5"/><circle cx="28" cy="66" r="1" fill="#1A140F"/><path d="M26 78c0 8 2 14 4 16M30 78c2 4 2 8 0 10"/></g></g>`:''}
  ${k>=5?frameL('#D9B04A','#1E4F73',`<g>${Array.from({length:15},(_,i)=>`<rect x="${10+i*9.4}" y="1" width="9.4" height="4" fill="${['#24507A','#8E2414','#2F5A45'][i%3]}"/>`).join('')}</g>`):''}`},
 /* Act I (v3.6, backlog 2.3): one painted historiated initial; the five stages are derived from it (tools in claude/card-art.md),
    so they sit exactly on top of each other and cross-fade as the Masterpiece grows */
 margins:{name:'Initial D',medium:'tempera and burnished gold on vellum',stages:['Ruling and sketch','Ink contour','Burnished gold','Colour','Border with drolleries'],
  img:k=>`art/img/mp-margins-${k}.webp`,
  draw:k=>`${k>1?`<image href="art/img/mp-margins-${k-1}.webp" width="160" height="110" preserveAspectRatio="xMidYMid slice"/>`:''}<image class="mpr" href="art/img/mp-margins-${k}.webp" width="160" height="110" preserveAspectRatio="xMidYMid slice"/>`},
 /* Act II (v4.9): one painted portrait in a landscape, the five stages derived from it (tools/art/mpstages-workshop.py.txt) */
 workshop:{name:'Portrait in a landscape',medium:'oil and tempera on panel',stages:['Underdrawing and perspective grid','Contour','Underpainting','Glazes and sfumato','Frame'],
  img:k=>`art/img/mp-workshop-${k}.webp`,
  draw:k=>`${k>1?`<image href="art/img/mp-workshop-${k-1}.webp" width="160" height="110" preserveAspectRatio="xMidYMid slice"/>`:''}<image class="mpr" href="art/img/mp-workshop-${k}.webp" width="160" height="110" preserveAspectRatio="xMidYMid slice"/>`},
 /* Act III (v5.7): one painted candlelit still life in a gilt frame, the five stages derived from it (tools/art/mpstages-cabinet.py.txt) */
 cabinet:{name:'Still life by candlelight',medium:'oil on canvas',stages:['Dark ground','Falling light','Objects','Highlights','Gilt frame'],
  img:k=>`art/img/mp-cabinet-${k}.webp`,
  draw:k=>`${k>1?`<image href="art/img/mp-cabinet-${k-1}.webp" width="160" height="110" preserveAspectRatio="xMidYMid slice"/>`:''}<image class="mpr" href="art/img/mp-cabinet-${k}.webp" width="160" height="110" preserveAspectRatio="xMidYMid slice"/>`},
 meso:{name:'Striding Lion',medium:'glazed brick',stages:['Bricks laid','Relief','Glaze','Rosettes','Complete'],
  draw:k=>{const br=[];for(let j=0;j<6;j++)for(let i=0;i<9;i++){const x=i*20-(j%2?10:0);br.push([x,j*18.4,j,i])}
   const ord=br.map((b,n)=>[b,(n*37)%br.length]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]),half=Math.floor(ord.length*.45);
   const brick=([x,y],d)=>`<rect class="br" x="${x+1}" y="${y+1}" width="18" height="16.4" rx="1" fill="#B8865A" style="--d:${d.toFixed(2)}s;transform-box:fill-box"/>`;
   return `<rect width="160" height="110" fill="#3A2416"/>
   <g class="L1">${ord.slice(0,half).map((b,n)=>brick(b,n*.025)).join('')}</g>${k>=2?`<g class="L2">${ord.slice(half).map((b,n)=>brick(b,n*.02)).join('')}</g>`:''}
   ${k>=3?`<g class="L3"><rect class="fi" width="160" height="110" fill="url(#lapisG)" opacity=".92"/><g class="fi" stroke="#0E1A44" stroke-width=".8" opacity=".7">${Array.from({length:6},(_,j)=>`<path d="M0 ${j*18.4}H160"/>`+Array.from({length:10},(_,i)=>`<path d="M${i*20-(j%2?10:0)} ${j*18.4}v18.4"/>`).join('')).join('')}</g><path class="fi" d="${LION}" fill="#E0B547"/><path class="fi" d="M38 44C40 34 52 30 62 34C70 38 74 46 72 56C70 64 64 70 56 72C48 70 42 66 40 60C38 54 38 48 38 44Z" fill="#C98A2A"/></g>`:''}
   ${k>=2?`<g class="L2">${ln(LION,1.8,k>=3?'#6E4A12':'#5E3A20')}${ln('M127 60C138 54 142 46 140 40',1.6,k>=3?'#6E4A12':'#5E3A20')}${ln('M38 44C40 34 52 30 62 34C70 38 74 46 72 56C70 64 64 70 56 72',1.3,k>=3?'#6E4A12':'#5E3A20',.8)}${ln('M20 58L28 60',1.2,k>=3?'#6E4A12':'#5E3A20')}</g>`:''}
   ${k>=4?`<g class="L4">${[0,1,2,3,4,5,6].map(i=>ln(`M${44+i*4} ${40+i*1.5}q5 5 2 12`,1,'#7A4A10',.85)).join('')}<circle class="fi" cx="31" cy="51" r="1.5" fill="#3A2408"/><circle class="fi" cx="140" cy="39" r="3.2" fill="#C98A2A"/>${ln('M34 90h7M58 90h7M86 90h7M123 90h7',1.2,'#7A4A10')}${[0,1,2,3].map(i=>ln(`M${84+i*9} 52q3 6 0 14`,.8,'#B8892E',.7)).join('')}
    ${[0,1,2,3,4,5,6,7].map(i=>{const x=12+i*19.4;return [6,102].map(y=>`<g class="fi" style="animation-delay:calc(${i*.06}s * var(--sp,1))">${[0,1,2,3,4,5].map(a=>`<circle cx="${(x+Math.cos(a*1.047)*3.2).toFixed(1)}" cy="${(y+Math.sin(a*1.047)*3.2).toFixed(1)}" r="2" fill="#F1E6C8"/>`).join('')}<circle cx="${x}" cy="${y}" r="1.8" fill="#D9A93A"/></g>`).join('')}).join('')}</g>`:''}
   ${k>=5?frameL('#E0BC5C','#22306A'):''}`}}};
const IMG={bgDay:'art/img/bg-day.webp',jackal:'art/img/jackal.webp',colossus:'art/img/colossus.webp'},
 EV_IMG={wager:'art/img/ev-wager.webp',demon:'art/img/ev-demon.webp',stilllife:'art/img/ev-stilllife.webp',
 'cb-pal':'art/img/cb-pl-pal.webp','cb-refuge':'art/img/cb-pl-refuge.webp','cb-find':'art/img/cb-pl-find.webp','cb-shop':'art/img/cb-pl-shop.webp','cb-resto':'art/img/cb-pl-resto.webp',
 bales:'art/img/ev-bales.webp',razor:'art/img/ev-razor.webp',dance:'art/img/ev-dance.webp',
 /* Act I places (v4.1), keyed by place type */
 pal:'art/img/pl-pal.webp',refuge:'art/img/pl-refuge.webp',find:'art/img/pl-find.webp',shop:'art/img/pl-shop.webp',resto:'art/img/pl-resto.webp',
 /* Act II, The Workshop (v4.9): the three events, and the five places keyed ws-<place type> */
 loved:'art/img/ev-loved.webp',dignity:'art/img/ev-dignity.webp',patron:'art/img/ev-patron.webp',
 'ws-pal':'art/img/ws-pl-pal.webp','ws-refuge':'art/img/ws-pl-refuge.webp','ws-find':'art/img/ws-pl-find.webp','ws-shop':'art/img/ws-pl-shop.webp','ws-resto':'art/img/ws-pl-resto.webp'};
/* Act I fight pages (v3.3): every fight is another page of the same Book of Hours, chosen by the first enemy's family.
   box = the panel's inner frame as fractions of the sheet: left, right, top (the finial), bottom (the foot line).
   light: the panel ground is dark or coloured, so names are set light. */
const MG_PAGES={
 rabbit:{img:'art/img/mg-page-rabbit.webp',ar:900/1600,box:[.184,.815,.101,.691]},
 garden:{light:1,img:'art/img/mg-page-garden.webp',ar:900/1603,box:[.187,.810,.081,.691]},
 insular:{light:1,img:'art/img/mg-page-insular.webp',ar:900/1603,box:[.188,.787,.159,.687]},
 library:{light:1,img:'art/img/mg-page-library.webp',ar:900/1603,box:[.188,.812,.081,.698]},
 landscape:{light:1,img:'art/img/mg-page-landscape.webp',ar:900/1603,box:[.185,.814,.100,.767]},
 bestiary:{light:1,img:'art/img/mg-page-bestiary.webp',ar:900/1603,box:[.185,.812,.103,.693]},
 dead:{light:1,img:'art/img/mg-page-dead.webp',ar:900/1603,box:[.189,.809,.087,.694]}};
const MG_PAGE_OF={rabbit:'rabbit',snail:'garden',bookworm:'library',viking:'insular',dragon:'landscape',basilisk:'bestiary',plague:'dead'};
/* Act I, The Margins. The Warrior Rabbit is the rig of the approved style frame (four parts: body, ears, head, spear arm).
   The other six (v3.1) are single painted figures in the same hand (Scenario, GPT Image 2.5 Flare, the rabbit as style reference,
   transparent background), trimmed to their turf; they breathe or sway as a whole. */
const mgGold=`<path class="goldP" d="M70 196V60Q70 20 150 20Q230 20 230 60V196Z" pathLength="100" fill="none" stroke="#F1D58A" stroke-width="3" style="stroke-dasharray:100;stroke-dashoffset:100"/>`;
EART.rabbit={acc:'#F1D58A',dim:.62,bg:'',fg:'',gold:mgGold,idle:'',scale:1.12,rig:{w:409,h:850,parts:[{src:'art/img/rabbit-rig-1.webp',c:'rb'},{src:'art/img/rabbit-rig-2.webp',c:'re',o:'56.7% 23.3%'},{src:'art/img/rabbit-rig-3.webp',c:'rh',o:'52.6% 33.5%'},{src:'art/img/rabbit-rig-4.webp',c:'ra',o:'25.7% 51.8%'}]}};
[['snail','idle-breathe',1],['snail2','idle-breathe',1],['bookworm','idle-breathe',1],['viking','idle-breathe'],['viking2','idle-breathe'],['dragon','idle-breathe',1],['basilisk','idle-breathe'],['plague','idle-stand']].forEach(([k,idle,wide])=>{EART[k]={acc:'#F1D58A',dim:.62,bg:'',fg:'',gold:mgGold,idle,img:'art/img/mg-'+k+'.webp',wide:!!wide}});
EART.jackal.img=IMG.jackal;
EART.jackal.scale=.8;
EART.jackalL={...EART.jackal,scale:1,img:null};
EART.jackalL.rig={w:600,h:566,parts:[{src:'art/img/jackalL-rig-1.webp',c:'rb'},{src:'art/img/jackalL-rig-2.webp',c:'rt',o:'85.8% 33.6%'},{src:'art/img/jackalL-rig-3.webp',c:'rh',o:'35.8% 38%'}]};
EART.colossus.img=IMG.colossus;
EART.jackal.rig={w:560,h:418,parts:[{src:'art/img/jackal-rig-1.webp',c:'rb'},{src:'art/img/jackal-rig-2.webp',c:'rt',o:'83.6% 23.9%'},{src:'art/img/jackal-rig-3.webp',c:'rh',o:'29.5% 33.5%'}]};
const refugeArt=`<svg viewBox="0 0 320 170" class="evart" aria-hidden="true"><rect width="320" height="170" fill="url(#rockG)"/><path d="M0 0H320V70C250 30 80 30 0 80Z" fill="#2A1C12" opacity=".9"/><rect width="320" height="170" filter="url(#grain)" opacity=".5"/>
 <circle cx="160" cy="128" r="110" fill="url(#glowT)"/><ellipse cx="160" cy="146" rx="46" ry="10" fill="#2A1A10" opacity=".7"/><g stroke="#3A2214" stroke-width="6" stroke-linecap="round"><path d="M132 146l52-10M136 136l50 12"/></g>
 <path class="fl1" d="M146 140c0-24 12-30 14-52 4 20 16 28 16 52z" fill="#E8902E"/><path class="fl2" d="M153 140c0-12 5-16 7-30 2 14 8 18 8 30z" fill="#F7D27A"/><g opacity=".2" filter="url(#pigment)"><g transform="translate(60 90) rotate(-10) scale(.3)" fill="#7A2814">${HAND}</g></g><rect width="320" height="170" fill="url(#vig)"/></svg>`;
const platoArt=`<svg viewBox="0 0 320 190" class="evart" aria-hidden="true"><defs><linearGradient id="dayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6D8"/><stop offset="1" stop-color="#F1D58A" stop-opacity="0"/></linearGradient></defs>
 <rect width="320" height="190" fill="#3A2818"/><path d="M0 0H320V190H0Z" fill="url(#rockG)" opacity=".55"/>
 <path d="M236 0L300 0L276 70L246 92Z" fill="url(#dayG)" opacity=".9"/><path d="M246 92L276 70L300 0" fill="none" stroke="#1A120D" stroke-width="3" filter="url(#rough)"/>
 <rect x="0" y="0" width="210" height="130" fill="#C9A27A" opacity=".55" filter="url(#rough)"/>
 <g fill="#1A120D" opacity=".75" filter="url(#rough)"><path d="M30 90c4-18 20-26 34-20 10-8 26-4 30 8l-6 22H36z"/><circle cx="118" cy="66" r="9"/><path d="M110 76h16l6 30h-28z"/><path d="M150 70l20-10 18 6-10 18h-22z"/></g>
 <circle cx="250" cy="150" r="70" fill="url(#glowT)"/><path d="M236 172c0-20 10-26 12-44 4 18 14 24 14 44z" fill="#E8902E"/><path d="M242 172c0-10 4-14 6-24 2 10 6 14 6 24z" fill="#F7D27A"/>
 <path d="M160 150h120" stroke="#2A1A10" stroke-width="5"/><g fill="#5A3B24"><circle cx="186" cy="138" r="5"/><path d="M180 144h12v8h-12z"/><circle cx="214" cy="138" r="5"/><path d="M208 144h12v8h-12z"/></g>
 <g fill="#140C06">${[30,62,94,126].map(x=>`<g transform="translate(${x} 0)"><circle cx="0" cy="146" r="8"/><path d="M-10 190c0-26 4-36 10-36s10 10 10 36z"/></g>`).join('')}</g>
 <path d="M10 170H150" stroke="#6E6A64" stroke-width="2" stroke-dasharray="4 3"/><rect width="320" height="190" filter="url(#grain)" opacity=".45"/><rect width="320" height="190" fill="url(#vig)"/></svg>`;
const GH={day:{sky:['#5E97BD','#9CC6DC','#F4E2BC'],sun:'#FFF6DC',far:'#C9B2B4',cliff:'#E4B68C',cliffS:'#BE8A6C',bank:'#7FA75A',bankS:'#5E8644',river:'#4E8DB0',riverL:'#C6E4EC',sand:'#EED19A',sandN:'#DCAE6C',shade:'#5C4028',cloud:'#FFFFFF',cloudS:'#D6D0E2'},
 dusk:{sky:['#2E2D57','#8A5A86','#F2A066'],sun:'#FFD49A',far:'#7A5E7E',cliff:'#C98A6E',cliffS:'#7E5466',bank:'#4E6A4A',bankS:'#34503A',river:'#5A5F92',riverL:'#F6C69A',sand:'#D9A47A',sandN:'#B8805E',shade:'#2E2034',cloud:'#F6C9A6',cloudS:'#8E6A8E'}};
function ghCloud(x,y,s,c){const pts=[[0,0,22],[24,-10,26],[52,-4,22],[74,4,16],[-22,6,15],[36,8,18]];const id='cc'+Math.round(x)+'_'+Math.round(y);
 return `<g class="gh-cloud" style="animation-duration:${(90+s*40).toFixed(0)}s;animation-delay:${(-x/3).toFixed(0)}s"><clipPath id="${id}"><rect x="${x-60*s}" y="${y-70*s}" width="${180*s}" height="${84*s}"/></clipPath><g clip-path="url(#${id})">
  ${pts.map(([a,b,r])=>`<circle cx="${x+a*s}" cy="${y+b*s+5*s}" r="${r*s}" fill="${c.cloudS}"/>`).join('')}
  ${pts.map(([a,b,r])=>`<circle cx="${x+a*s-2*s}" cy="${y+b*s-1*s}" r="${r*s*.94}" fill="${c.cloud}"/>`).join('')}
  ${pts.slice(0,3).map(([a,b,r])=>`<circle cx="${x+a*s-6*s}" cy="${y+b*s-6*s}" r="${r*s*.5}" fill="#fff" opacity=".7"/>`).join('')}</g></g>`}
function ghPalm(x,y,h,c,flip){const k=flip?-1:1,tx=x+k*h*.18;const fr=[-150,-120,-95,-70,-40,-15,10].map((a,i)=>{const L=h*(.42+.08*Math.sin(i*2.1)),r=a*Math.PI/180,ex=tx+Math.cos(r)*L,ey=y-h+Math.sin(r)*L*.55+L*.38;
  return `<path d="M${tx} ${y-h}Q${(tx+ex)/2} ${y-h-L*.28} ${ex} ${ey}" stroke="${i%2?c.bank:c.bankS}" stroke-width="${(h*.05).toFixed(1)}" fill="none" stroke-linecap="round"/>`}).join('');
 return `<g class="gh-palm" style="animation-duration:${(5+h%3).toFixed(1)}s;animation-delay:-${(x%5).toFixed(1)}s"><path d="M${x} ${y}Q${x+k*h*.04} ${y-h*.5} ${tx} ${y-h}" stroke="#8A6444" stroke-width="${(h*.045).toFixed(1)}" fill="none" stroke-linecap="round"/>
  <path d="M${x} ${y}Q${x+k*h*.04} ${y-h*.5} ${tx} ${y-h}" stroke="#5E4230" stroke-width="${(h*.045).toFixed(1)}" stroke-dasharray="1.5 ${(h*.04).toFixed(1)}" fill="none"/>${fr}<circle cx="${tx}" cy="${y-h+2}" r="${(h*.04).toFixed(1)}" fill="#6A4A2A"/></g>`}
function ghReeds(x,y,h,n,c,r){let s='';for(let i=0;i<n;i++){const xx=x+(r()-.5)*h*.6,hh=h*(.6+r()*.5),lean=(r()-.5)*h*.25;
  s+=`<path d="M${xx} ${y}Q${xx+lean*.3} ${y-hh*.6} ${xx+lean} ${y-hh}" stroke="${i%3?c.bankS:c.bank}" stroke-width="${(1.2+r()*1.4).toFixed(1)}" fill="none"/>`;
  if(r()<.55){const tx=xx+lean,ty=y-hh;s+=`<g stroke="${c.bank}" stroke-width="1">${[-50,-25,0,25,50].map(a=>`<path d="M${tx} ${ty}l${(Math.sin(a*Math.PI/180)*hh*.12).toFixed(1)} ${(-Math.cos(a*Math.PI/180)*hh*.1).toFixed(1)}"/>`).join('')}</g>`}}
 return `<g class="gh-reed" style="animation-duration:${(3.5+r()*2).toFixed(1)}s;animation-delay:-${(r()*4).toFixed(1)}s">${s}</g>`}
function egyptLand(W,H,dusk){const c=dusk?GH.dusk:GH.day,r=seeded(dusk?41:17);const top=R($('#top')),st=R($('#strip')),a=R(app);
 const hz=Math.round(Math.max(top.y+top.h-a.y+150,H*.34)),sy=Math.round(st.y-a.y-26);let s='',lv='';
 /* sky with sun haze */
 s+=`<defs><linearGradient id="ghSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[0]}"/><stop offset=".55" stop-color="${c.sky[1]}"/><stop offset="1" stop-color="${c.sky[2]}"/></linearGradient>
  <radialGradient id="ghSun" cx="${dusk?.5:.22}" cy="${dusk?.98:.3}" r=".7"><stop offset="0" stop-color="${c.sun}" stop-opacity=".95"/><stop offset=".25" stop-color="${c.sun}" stop-opacity=".35"/><stop offset="1" stop-color="${c.sun}" stop-opacity="0"/></radialGradient>
  <linearGradient id="ghSand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sand}"/><stop offset="1" stop-color="${c.sandN}"/></linearGradient>
  <linearGradient id="ghShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.shade}" stop-opacity=".0"/><stop offset=".18" stop-color="${c.shade}" stop-opacity=".72"/><stop offset="1" stop-color="${c.shade}" stop-opacity=".92"/></linearGradient></defs>
  <rect width="${W}" height="${hz+20}" fill="url(#ghSky)"/><rect width="${W}" height="${hz+20}" fill="url(#ghSun)"/>`;
 if(dusk)for(let i=0;i<40;i++)s+=`<circle cx="${(r()*W).toFixed(0)}" cy="${(r()*hz*.5).toFixed(0)}" r="${(r()*1.1+.3).toFixed(1)}" fill="#FFF4DA" opacity="${(.3+r()*.6).toFixed(2)}"/>`;
 else s+=`<circle cx="${W*.22}" cy="${top.y+top.h-a.y+34}" r="16" fill="#FFFBEA" opacity=".9"/>`;
 const ty=top.y+top.h-a.y;lv+=ghCloud(W*.62,ty+(hz-ty)*.3,1.05,c)+ghCloud(W*.1,ty+(hz-ty)*.5,.7,c)+ghCloud(W*.92,ty+(hz-ty)*.62,.55,c);
 /* far hills and Theban cliffs, painted with soft edges */
 let far=`M0 ${hz}`;for(let x=0;x<=W;x+=W/8)far+=`Q${x+W/16} ${hz-30-r()*26} ${x+W/8} ${hz-14-r()*14}`;far+=`V${hz+4}H0Z`;
 let cl=`M${W*.38} ${hz}`;cl+=`L${W*.44} ${hz-52}L${W*.52} ${hz-60}L${W*.6} ${hz-58}L${W*.7} ${hz-64}L${W*.8} ${hz-54}L${W*.9} ${hz-58}L${W} ${hz-46}V${hz+4}Z`;
 s+=`<g filter="url(#ghWash)"><path d="${far}" fill="${c.far}" opacity=".85"/><path d="${cl}" fill="${c.cliff}"/>
  ${[.46,.56,.66,.76,.86].map(f=>`<path d="M${W*f} ${hz-56}l${-6-r()*6} ${54}h12z" fill="${c.cliffS}" opacity=".55"/>`).join('')}<path d="M${W*.38} ${hz}L${W*.44} ${hz-52}L${W*.47} ${hz-30}L${W*.45} ${hz}Z" fill="${c.cliffS}" opacity=".6"/></g>`;
 /* a small pylon on the far bank: the painted relief stays authentic */
 const px=W*.2,py=hz+2;s+=`<g opacity=".92"><path d="M${px-26} ${py}L${px-22} ${py-30}H${px-6}L${px-3} ${py}Z" fill="#E9D3A8"/><path d="M${px+3} ${py}L${px+6} ${py-30}H${px+22}L${px+26} ${py}Z" fill="#E9D3A8"/>
  <rect x="${px-4}" y="${py-18}" width="8" height="18" fill="#3A2A1E"/><path d="M${px-22} ${py-30}H${px-6}M${px+6} ${py-30}H${px+22}" stroke="#B88A5A" stroke-width="2"/>
  <g stroke-width="1.3"><path d="M${px-17} ${py-22}v10M${px-12} ${py-22}v10" stroke="#24507A"/><path d="M${px+12} ${py-22}v10M${px+17} ${py-22}v10" stroke="#8E2414"/></g></g>`;
 /* river and green banks */
 s+=`<g filter="url(#ghWash)"><path d="M0 ${hz}H${W}V${hz+26}H0Z" fill="${c.bank}"/><path d="M0 ${hz+6}C${W*.3} ${hz+2} ${W*.7} ${hz+12} ${W} ${hz+6}V${hz+22}C${W*.6} ${hz+26} ${W*.3} ${hz+18} 0 ${hz+22}Z" fill="${c.river}"/></g>`;lv+=`<g class="gh-water" stroke="${c.riverL}" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".8">${Array.from({length:7},()=>{const y=hz+9+r()*10,x=r()*W;return `<path d="M${x} ${y}h${18+r()*30}" stroke-dasharray="${(6+r()*10).toFixed(0)} ${(14+r()*20).toFixed(0)}"/>`}).join('')}</g>`;
 for(let i=0;i<9;i++){const x=r()*W,h=20+r()*18;if(Math.abs(x-px)<34)continue;lv+=ghPalm(x,hz+4,h,c,r()<.5)}
 /* sand plain with soft dunes */
 let dn=`M0 ${hz+22}`;for(let x=0;x<=W;x+=W/5)dn+=`Q${x+W/10} ${hz+14+r()*12} ${x+W/5} ${hz+22+r()*6}`;dn+=`V${H}H0Z`;
 s+=`<g filter="url(#ghWash)"><path d="${dn}" fill="url(#ghSand)"/>${Array.from({length:5},()=>{const x=r()*W,y=hz+50+r()*(sy-hz-60);return `<ellipse cx="${x}" cy="${y}" rx="${50+r()*70}" ry="${6+r()*6}" fill="${c.sandN}" opacity=".35"/>`}).join('')}</g>`;
 for(let i=0;i<14;i++){const x=r()*W,y=hz+40+r()*(sy-hz-40);s+=`<path d="M${x} ${y}q2-6 4 0q2-5 4 0" stroke="${c.bankS}" stroke-width="1.2" fill="none" opacity=".55"/>`}
 for(let i=0;i<6;i++){const x=r()*W,y=hz+60+r()*(sy-hz-70),w=5+r()*8;s+=`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w*.5}" fill="#B89470"/><ellipse cx="${x-w*.2}" cy="${y-w*.15}" rx="${w*.6}" ry="${w*.25}" fill="#E8D2AE" opacity=".7"/>`}
 /* birds crossing */
 lv+=`<g class="gh-birds" fill="none" stroke="${dusk?'#2A1E30':'#4A3A30'}" stroke-width="1.4" stroke-linecap="round"><path d="M0 ${hz*.32}q4-4 8 0q4-4 8 0"/><path d="M22 ${hz*.28}q3-3 6 0q3-3 6 0"/><path d="M14 ${hz*.38}q3-3 6 0q3-3 6 0"/></g>`;
 /* foreground: papyrus at the edges, and the dappled shade of an unseen palm under the hand */
 lv+=ghReeds(14,sy+30,90,12,c,r)+ghReeds(W-12,sy+34,100,13,c,r)+ghReeds(W*.12,sy+60,70,8,c,r);
 let sh=`M0 ${sy}`;for(let x=0;x<=W;x+=W/10)sh+=`Q${x+W/20} ${sy-10+r()*20} ${x+W/10} ${sy+r()*8}`;sh+=`V${H}H0Z`;
 lv+=`<defs><linearGradient id="ghShadeL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.shade}" stop-opacity="0"/><stop offset=".18" stop-color="${c.shade}" stop-opacity=".72"/><stop offset="1" stop-color="${c.shade}" stop-opacity=".92"/></linearGradient></defs><g class="gh-shade"><path d="${sh}" fill="url(#ghShadeL)"/>${Array.from({length:12},()=>`<ellipse cx="${r()*W}" cy="${sy+20+r()*(H-sy-20)}" rx="${8+r()*18}" ry="${3+r()*5}" fill="${c.sand}" opacity="${(.07+r()*.12).toFixed(2)}"/>`).join('')}</g>`;
 return {stat:s,live:lv}}
/* Act II, The Workshop (v4.3): placeholder look until its style frame (Louis). A pietra serena arcade over a terracotta floor, and each enemy
   as a carved stone tondo with its Roman initial; the Insight line follows the tondo */
const wsBg=`<svg ${V}><rect width="300" height="200" fill="#DCCFB6"/><rect y="150" width="300" height="50" fill="#B8613E"/><g stroke="#9A4C2E" stroke-width="1" opacity=".55">${Array.from({length:9},(_,i)=>`<path d="M${i*40-20} 200L${150+(i*40-170)*.35} 150"/>`).join('')}<path d="M0 166H300M0 182H300"/></g>
 <g fill="#8E959C">${[0,1,2,3].map(i=>`<rect x="${18+i*84}" y="34" width="10" height="116"/><rect x="${14+i*84}" y="30" width="18" height="6"/><rect x="${14+i*84}" y="146" width="18" height="5"/>`).join('')}</g>
 <g fill="none" stroke="#8E959C" stroke-width="7">${[0,1,2].map(i=>`<path d="M${23+i*84} 36A42 42 0 0 1 ${107+i*84} 36"/>`).join('')}</g><rect width="300" height="22" fill="#8E959C"/><rect y="20" width="300" height="3" fill="#6E757C"/>${GRAIN}</svg>`;
const wsTondo=(L,c)=>`<svg ${V}><g transform="translate(150 104)"><circle r="62" fill="#C9C1B2" stroke="#4A4038" stroke-width="3"/><circle r="52" fill="${c}" stroke="#6E6458" stroke-width="2"/><circle r="62" fill="none" stroke="#F1E6CC" stroke-width="1.2" opacity=".6" transform="translate(-1.5 -1.5)"/>
 <text y="22" text-anchor="middle" font-family="'IM Fell English SC',serif" font-size="64" fill="#F4EBD8" stroke="#2A2016" stroke-width="1.4">${L}</text></g></svg>`;
const wsGold=`<circle class="goldP" cx="150" cy="104" r="66" pathLength="100" fill="none" stroke="#F1D58A" stroke-width="2.4" style="stroke-dasharray:100;stroke-dashoffset:100"/>`;
[['landsknecht','L','#8E2414'],['poisoner','P','#2F5A45'],['rival','R','#24507A'],['censor','C','#3A2A34'],['prince','P','#5E2A6E'],['warmachine','W','#5E4A2A'],['bonfire','B','#A4421E']].forEach(([k,L,c])=>{EART[k]={acc:'#F1D58A',dim:.62,bg:wsBg,fg:wsTondo(L,c),gold:wsGold,idle:'idle-breathe'}});
/* Act III, The Cabinet (v5.4): placeholder look until the frame's art is placed in the build (style frame A13). A dark room behind a
   crimson curtain, each enemy as a gilt oval cartouche with its initial; the Insight line follows the oval */
const cbBg=`<svg ${V}><rect width="300" height="200" fill="#1C140E"/><rect y="150" width="300" height="50" fill="#2A2018"/><path d="M0 0H38Q30 90 44 200H0Z" fill="#6E1420"/><path d="M300 0H262Q270 90 256 200H300Z" fill="#6E1420"/><g stroke="#3E0A12" stroke-width="2" fill="none" opacity=".7"><path d="M12 0Q8 100 16 200"/><path d="M26 0Q20 100 30 200"/><path d="M288 0Q292 100 284 200"/><path d="M274 0Q280 100 270 200"/></g><path d="M90 0H210Q200 18 150 22Q100 18 90 0Z" fill="#B8903C"/>${GRAIN}</svg>`;
const cbOval=(L,c)=>`<svg ${V}><g transform="translate(150 104)"><ellipse rx="54" ry="66" fill="#B8903C" stroke="#4A3410" stroke-width="3"/><ellipse rx="45" ry="56" fill="${c}" stroke="#6E5012" stroke-width="2"/><ellipse rx="54" ry="66" fill="none" stroke="#F1D58A" stroke-width="1.2" opacity=".7"/><text y="22" text-anchor="middle" font-family="'IM Fell English SC',serif" font-size="62" fill="#F4E6C4" stroke="#1A120C" stroke-width="1.4">${L}</text></g></svg>`;
const cbGold=`<ellipse class="goldP" cx="150" cy="104" rx="58" ry="70" pathLength="100" fill="none" stroke="#F1D58A" stroke-width="2.4" style="stroke-dasharray:100;stroke-dashoffset:100"/>`;
[['musketeer','M','#5A4A2A'],['musketeer2','M','#2F4A34'],['vanitas','V','#3A3530'],['cardsharp','C','#5E2A3A'],['inquisitor','I','#2A1E1A'],['captain','C','#7A1424'],['guardsman','G','#3A3A3E'],['guardsman2','G','#4A3A2E'],['leviathan','L','#1E3A4A'],['war','W','#4A2010']].forEach(([k,L,c])=>{EART[k]={acc:'#F1D58A',dim:.62,bg:cbBg,fg:cbOval(L,c),gold:cbGold,idle:'idle-breathe'}});
/* Act III, The Cabinet (v5.7): painted figures and stages in the hand of the approved frame (A13; Scenario, GPT Image 2.5 Flare,
   the frame's veteran or guardroom as reference). Every stage keeps the frame's layout: crimson curtains at the sides, a gilt
   cartouche on top, the empty room in the middle, an ebony table edge at the foot. The Musketeers are the frame's two painted
   poses each (standing, aiming); aim = the pose shown while the musket is aimed, before the volley. */
const CB_PAGES={
 guardroom:{light:1,img:'art/img/cb-page-guardroom.webp',ar:780/1389,box:[.12,.88,.10,.82],hz:0.44,fmax:.86},
 study:{light:1,img:'art/img/cb-page-study.webp',ar:900/1603,box:[.12,.88,.10,.82],hz:0.44,fmax:.86},
 tavern:{light:1,img:'art/img/cb-page-tavern.webp',ar:900/1603,box:[.12,.88,.10,.82],hz:0.44,fmax:.86},
 tribunal:{light:1,img:'art/img/cb-page-tribunal.webp',ar:900/1603,box:[.12,.88,.10,.82],hz:0.44,fmax:.86},
 gateway:{light:1,img:'art/img/cb-page-gateway.webp',ar:900/1603,box:[.12,.88,.10,.82],hz:0.44,fmax:.86},
 sea:{light:1,img:'art/img/cb-page-sea.webp',ar:900/1603,box:[.12,.88,.10,.82],hz:0.50,fmax:.86},
 plunder:{light:1,img:'art/img/cb-page-plunder.webp',ar:900/1603,box:[.12,.88,.10,.82],hz:0.44,fmax:.86}};
const CB_PAGE_OF={musketeer:'guardroom',vanitas:'study',cardsharp:'tavern',inquisitor:'tribunal',captain:'gateway',guardsman:'gateway',leviathan:'sea',war:'plunder'};
[['musketeer',.4828,1],['musketeer2',.5078,1],['vanitas',.4125,1],['cardsharp',.4031,1],['inquisitor',.4609,1],['captain',.5687,1],['guardsman',.4141,1],['guardsman2',.6,1],['leviathan',.6062,1.45],['war',.6109,1.12]].forEach(([k,far,hgt])=>{EART[k]={acc:'#F1D58A',dim:.62,bg:'',fg:'',gold:mgGold,idle:k==='leviathan'?'idle-breathe':'idle-stand',img:'art/img/cb-'+k+'.webp',far,hgt}});
/* v5.7.1 (Louis: the Insight line stood too far off some figures): a finer, tighter trace that leaves out smoke, foam and soft edges */
for(const k of ['musketeer','musketeer2','vanitas','cardsharp','inquisitor','captain','guardsman','guardsman2','leviathan','war'])EART[k].tr={G:260,r:1,a:200};EART.war.tr={G:260,r:1,a:200,srcs:['art/img/cb-war-trace.webp']};
EART.musketeer.aim='art/img/cb-musketeer-aim.webp';EART.musketeer2.aim='art/img/cb-musketeer2-aim.webp';
/* Act II, The Workshop (v4.5): painted figures in the hand of the approved style frame (Scenario, GPT Image 2.5 Flare,
   transparent background). The two Landsknechts are the frame's rigs (body, head, pike, fist; body, head); the other six are
   single figures; people breathe with their feet planted, the War Machine stands still, the Bonfire flickers (v4.6). Every fight has its own stage behind the same carved frame, keyed by the first enemy.
   box = the opening between the columns (left, right) and the band from intents to bars (top, bottom; used only without hz).
   hz = the horizon as a fraction of the sheet, fmax = the nearest floor line a figure may stand on (v4.6, Louis: placement and
   size before the frame). The stage is placed so that the figure's feet stand on the floor and a person's eyes sit on the
   horizon, as in the painting's own perspective; hgt on a figure = its height in persons (Bonfire 2.2); ws = how far a wide
   figure is scaled up (War Machine 1.55, v4.6.1: it stood too far back at 1.22 and 1.6 persons).
   light: names are set light (all stages: the floors are mid-toned, dark names read as grey there). */
const WS_PAGES={
 piazza:{light:1,img:'art/img/ws-page-piazza.webp',ar:900/1603,box:[.13,.87,.11,.80],hz:0.47,fmax:.83},
 chancery:{light:1,img:'art/img/ws-page-chancery.webp',ar:900/1603,box:[.13,.87,.11,.80],hz:0.46,fmax:.83},
 banquet:{light:1,img:'art/img/ws-page-banquet.webp',ar:900/1603,box:[.13,.87,.11,.80],hz:0.45,fmax:.83},
 hall:{light:1,img:'art/img/ws-page-hall.webp',ar:900/1603,box:[.13,.87,.11,.80],hz:0.47,fmax:.83},
 courtyard:{light:1,img:'art/img/ws-page-courtyard.webp',ar:900/1603,box:[.13,.87,.11,.80],hz:0.47,fmax:.83},
 hills:{light:1,img:'art/img/ws-page-hills.webp',ar:900/1603,box:[.13,.87,.11,.80],hz:0.42,fmax:.83},
 signoria:{light:1,img:'art/img/ws-page-signoria.webp',ar:900/1603,box:[.13,.87,.11,.80],hz:0.49,fmax:.83}};
const WS_PAGE_OF={landsknecht:'piazza',censor:'chancery',poisoner:'banquet',rival:'hall',prince:'courtyard',warmachine:'hills',bonfire:'signoria'};
EART.landsknecht={acc:'#F1D58A',dim:.62,bg:'',fg:'',gold:mgGold,idle:'',rig:{w:252,h:560,parts:[{src:'art/img/ws-lk1-rig-1b.webp',c:'rb'},{src:'art/img/ws-lk1-rig-5.webp',c:'rf',o:'65.5% 45.5%'},{src:'art/img/ws-lk1-rig-2.webp',c:'rh',o:'48.2% 26.3%'},{src:'art/img/ws-lk1-rig-3.webp',c:'ra',o:'87.1% 27.3%'},{src:'art/img/ws-lk1-rig-4.webp',c:'rb'}]}};
EART.landsknecht2={...EART.landsknecht,rig:{w:369,h:560,parts:[{src:'art/img/ws-lk2-rig-1b.webp',c:'rb'},{src:'art/img/ws-lk2-rig-3.webp',c:'rf',o:'60% 41.5%'},{src:'art/img/ws-lk2-rig-2.webp',c:'rh',o:'48.9% 23.1%'}]}};
/* the War Machine (v4.6.2, Louis: it stood dead still and its attack looked wrong): it rocks on its wheels now and then,
   a thin smoke rises from the gun that is still smoking in the painting, and it fires its guns instead of lunging.
   guns = muzzles as fractions of the image (640 x 419), smoke = the smoking gun. */
const WM_GUNS=[[.07,.68],[.215,.71],[.41,.76],[.63,.76],[.82,.72],[.93,.68]];
[['censor','idle-stand',0,.45],['poisoner','idle-stand',0,.444],['rival','idle-stand',0,.48],['prince','idle-stand',0,.431],['warmachine','idle-rock',1,1.527,1,1.55],['bonfire','idle-flame',0,.57,2.2]].forEach(([k,idle,wide,far,hgt,ws])=>{EART[k]={acc:'#F1D58A',dim:.62,bg:'',fg:'',gold:mgGold,idle,img:'art/img/ws-'+k+'.webp',wide:!!wide,far,hgt:hgt||1,ws}});
EART.warmachine.guns=WM_GUNS;
/* v5.0 (Louis): the Bonfire's smoke ran off the top of its painting and looked cut; the top now fades out (new file name, so phones do not keep the old one) */
EART.bonfire.img='art/img/ws-bonfire2.webp';
/* signature animations (A11) need where the painted figure is drawn: far = image width / height */
EART.dragon.far=640/434;EART.basilisk.far=609/640;
[['viking',351/640],['viking2',376/640],['snail',640/436],['snail2',640/367],['bookworm',640/511],['plague',331/640]].forEach(([k,f])=>EART[k].far=f);EART.warmachine.smoke=[.36,.6];
const curioIcon=id=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1A140F" stroke="#C9A24A" stroke-width="1.5"/>${{redochre:'<circle cx="12" cy="12" r="5" fill="#B85A30"/>',claylamp:'<path d="M5 14h14l-3 4H8z" fill="#9C6A3A"/><path d="M12 6c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="#F2C46A"/>',boneflute:'<path d="M6 17L17 6" stroke="#E8DDC8" stroke-width="3" stroke-linecap="round"/><circle cx="10" cy="13" r="1" fill="#1A140F"/><circle cx="13" cy="10" r="1" fill="#1A140F"/>',heartscarab:'<ellipse cx="12" cy="13" rx="5" ry="6" fill="#2F5A45"/><path d="M12 7v12" stroke="#1A140F"/>',canopic:'<path d="M8 9h8v9a4 3 0 0 1-8 0z" fill="#D9C79A"/><circle cx="12" cy="7" r="3" fill="#C9A24A"/>',shabti:'<path d="M9 7a3 3 0 0 1 6 0v11H9z" fill="#2E8B8B"/>',wedjat:'<path d="M5 12c3-4 11-4 14 0-3 4-11 4-14 0z" fill="none" stroke="#F1D58A" stroke-width="1.6"/><circle cx="12" cy="12" r="2" fill="#24507A"/><path d="M11 15l-2 4" stroke="#F1D58A" stroke-width="1.4"/>',
 ultramarine:'<path d="M5.5 16.5c1.5-5.5 11.5-5.5 13 0z" fill="#1E4F8F"/><path d="M8 13.5l2-3 3 1.5 2.5-2 1.5 3.5" fill="#3A6EB5"/><circle cx="10" cy="14.5" r=".9" fill="#E6C27A"/><circle cx="14.5" cy="14" r=".7" fill="#E6C27A"/>',
 hourglass:'<path d="M7.5 5.5h9M7.5 18.5h9" stroke="#C9A24A" stroke-width="1.6" stroke-linecap="round"/><path d="M9 6c0 4 6 4 6 6s-6 2-6 6h6c0-4-6-4-6-6s6-2 6-6z" fill="none" stroke="#E8DDC8" stroke-width="1.2"/><path d="M10 17.6h4L12 14.5z" fill="#E6C27A"/>',
 pilgrim:'<path d="M12 18.5L5.8 9.5a6.4 5.2 0 0 1 12.4 0z" fill="#C8CCD0"/><path d="M12 18.5L8.6 9M12 18.5V7.8M12 18.5L15.4 9" stroke="#3A2E24" stroke-width=".8"/><path d="M9.5 18.5h5" stroke="#C8CCD0" stroke-width="1.4" stroke-linecap="round"/>',
 bookchain:'<rect x="6" y="6" width="9" height="12" rx="1" fill="#8E2414"/><path d="M7.5 7.5h6v9h-6" fill="none" stroke="#C9A24A" stroke-width=".8"/><path d="M15 12h2.2" stroke="#C8CCD0" stroke-width="1.4"/><ellipse cx="18.2" cy="14.2" rx="1.2" ry="1.7" fill="none" stroke="#C8CCD0" stroke-width="1.1"/><ellipse cx="18.2" cy="17.4" rx="1.2" ry="1.7" fill="none" stroke="#C8CCD0" stroke-width="1.1"/>',
 goldenbull:'<path d="M12 3.5v4.5" stroke="#8E2414" stroke-width="1.6"/><circle cx="12" cy="13.5" r="5.6" fill="#D9B04A" stroke="#8A6A1E" stroke-width="1"/><circle cx="12" cy="13.5" r="3.6" fill="none" stroke="#8A6A1E" stroke-width=".8"/><path d="M10.4 13.5h3.2M12 11.9v3.2" stroke="#8A6A1E" stroke-width=".9"/>',
 florin:'<circle cx="12" cy="12" r="6.4" fill="#D9B04A" stroke="#8A6A1E" stroke-width="1"/><path d="M12 7.6v8.8M9.4 10.2c1.2-1 1.8-1.2 2.6-1.2s1.4.2 2.6 1.2M9.4 12.4c1.2-.9 1.8-1.1 2.6-1.1s1.4.2 2.6 1.1" fill="none" stroke="#8A6A1E" stroke-width=".9" stroke-linecap="round"/>',
 camera:'<rect x="5.5" y="8" width="13" height="9" rx="1" fill="#3A2A1C" stroke="#C9A24A" stroke-width=".9"/><circle cx="8.6" cy="12.5" r="1.4" fill="#F1D58A"/><path d="M10 12.5l7 -2.6v5.2z" fill="#F1D58A" opacity=".55"/>',
 notebook:'<rect x="6.5" y="5.5" width="10" height="13" rx="1" fill="#C9A86A" stroke="#5E3A18" stroke-width=".9"/><path d="M9 9h5.5M9 11.4h5.5M9 13.8h3.6" stroke="#5E3A18" stroke-width=".8" transform="matrix(-1 0 0 1 23.5 0)"/>',
 movable:'<g fill="#C8CCD0" stroke="#3A2E24" stroke-width=".6"><rect x="6" y="9" width="3.6" height="7"/><rect x="10.2" y="9" width="3.6" height="7"/><rect x="14.4" y="9" width="3.6" height="7"/></g><path d="M7.8 11v3M11.2 14l1.6-3M16.2 11v3" stroke="#3A2E24" stroke-width=".9"/>',
 candle:'<path d="M12 4.5c1.4 2 2.1 3.2 2.1 4.3a2.1 2.1 0 0 1-4.2 0c0-1.1.7-2.3 2.1-4.3z" fill="#F2C46A"/><rect x="10.2" y="11" width="3.6" height="6.5" fill="#F2E6CC"/><path d="M7.5 18.5h9" stroke="#C9A24A" stroke-width="1.8" stroke-linecap="round"/>',
 telescope:'<path d="M5.5 15.5l11-6" stroke="#C9A24A" stroke-width="3.2" stroke-linecap="round"/><path d="M14 10.9l3.6-2" stroke="#E8DDC8" stroke-width="3.8" stroke-linecap="round"/><path d="M11 13l-2.5 5.5M11 13l2.5 5.5" stroke="#8A6A3A" stroke-width="1.1"/>',
 unicorn:'<path d="M8 18.5L15.5 5" stroke="#F2E6CC" stroke-width="2.6" stroke-linecap="round"/><path d="M9.2 16.2l1.8.5M10.4 14l1.8.5M11.6 11.8l1.8.5M12.8 9.6l1.6.4" stroke="#B8A27A" stroke-width=".9"/>',
 gildedframe:'<rect x="5.5" y="6.5" width="13" height="11" fill="none" stroke="#D9B04A" stroke-width="2.4"/><rect x="8.2" y="9.2" width="7.6" height="5.6" fill="#24507A"/>'}[id]||''}</svg>`;
const evArt=(inner)=>`<svg viewBox="0 0 320 170" class="evart" aria-hidden="true"><rect width="320" height="170" fill="url(#limeG)"/>${inner}<rect width="320" height="170" filter="url(#grain)" opacity=".35"/><rect width="320" height="170" fill="url(#vig)"/></svg>`;

// figures without a hand-drawn gold line get their own: the Insight line is traced from the figure's outline at runtime (v3.4)
for(const A of Object.values(EART))if(A.gold===goldArch||A.gold===mgGold)A.trace=1;

// warm the cache with the small drawings so cards never appear blank when drawn (about 250 KB once)
(window.requestIdleCallback||((f)=>setTimeout(f,800)))(()=>{for(const id of CARD_IMG){const i=new Image();i.decoding='async';i.src='art/cards/m/'+id+'.webp'}});
