// The view: what the player sees when the engine changes state. Every hook is called by the engine (W.V).
// Headless runs use a silent view instead, so nothing here may change game state.
const VIEW = {
  wait: ms => wait(ms),
  render(what, e) {
    switch (what) {
      case 'tally': renderTally(); break; case 'top': renderTop(); break; case 'ink': renderInk(); break;
      case 'hand': renderHand(); break; case 'table': renderTable(); break; case 'piles': renderPiles(); break;
      case 'foes': renderFoes(); break; case 'foe': renderFoe(e); break; case 'all': renderAll(); break;
    }
  },
  toast: m => toast(m),
  pop: (where, txt, cls, dy) => popEl($('#' + where), txt, cls, dy),
  sfx: k => sfx[k] && sfx[k](),
  async feature(o) { const fm = await featureOpen(o); await wait(300); await fm.close(); },
  layoutHand: () => layoutHand(),
  beforeAction() { hideHint(); closeZoom(); },
  comboReset() { LT.base = 0; renderTally(); },

  /* ---------- damage, Insight, Doubt ---------- */
  async stone(e, d) { const r = R(sceneEl(e)); popAt(r.cx, r.y + r.h * .35, 'Stone: ' + d + ' ignored', 'gold'); sfx.guard(); await wait(260); },
  async arcTo(src, e) { const r = R(sceneEl(e)); await goldArc(src, { x: r.cx, y: r.cy }, 240); },
  blocked(e, b) { const r = R(sceneEl(e)); sfx.guard(); popAt(r.cx, r.y + r.h * .25, b + ' blocked', 'green'); renderFoe(e); },
  async hit(e, d) {
    const r = R(sceneEl(e)), T = tierOf(d);
    slash(r, '#C2341E', (W.ES.length > 1 ? 6 : 9) + T * 3, 380 + T * 50); sfx.tear(T); if (T >= 2) sfx.boom(); vib([22, 32, 48, [40, 30, 70]][T]); flare([.25, .45, .8, 1.2][T]); if (T >= 3) whiteFlash(.7);
    await hitStop(e, d); shake(foeEl(e).querySelector('.vig'), [5, 8, 11, 15][T]); if (T >= 2) shake(app, T * 3); addScratch(e, T); if (T >= 2) addScratch(e, T);
    popAt(r.cx, r.y + r.h * .35, '-' + d, 'red t' + T); if (T) sparks(r.cx, r.cy, [0, 6, 14, 28][T], { color: '#FFB08A', far: 60 + T * 35 }); if (e.def.half) popAt(r.cx, r.y + r.h * .35 + 26 + T * 6, 'halved', 'gold'); renderFoe(e); await wait(260);
  },
  reflect(e) { const r = R(sceneEl(e)); popAt(r.cx, r.y + r.h, 'eye for an eye', 'gold'); },
  async glyphs(e, n) { const T = tierOf(n * 2); await glyphs(W.S.src || stage(), $('#e' + e.i + 'mys'), Math.min(8 + T * 5, n + 2 + T * 3)); },
  insight(e, n) {
    const T = tierOf(n * 2), b = R($('#e' + e.i + 'mys'));
    popAt(b.cx, b.y - 24 - T * 6, '+' + n + ' Insight', 'blue t' + T); sfx.shimmer(T);
    if (T) sparks(b.cx, b.cy, [0, 5, 12, 22][T], { color: '#BFE0FF', up: 1, far: 50 + T * 25 }); flare([.08, .18, .32, .5][T]); renderFoe(e); flashInsight(e);
    if (T >= 2) { const g = sceneEl(e).querySelector('.goldL'); if (g) anim(g, [{ filter: 'drop-shadow(0 0 3px rgba(241,213,138,.95))' }, { filter: 'drop-shadow(0 0 12px rgba(241,213,138,1)) brightness(1.6)' }, { filter: 'drop-shadow(0 0 3px rgba(241,213,138,.95))' }], { duration: 700 }); }
  },
  revealed(e) {
    const b = R($('#e' + e.i + 'mys')); popAt(b.cx, b.y - 48, 'Revealed', 'gold t2'); sfx.shimmer(3); renderFoe(e);
    const m = $('#e' + e.i + 'mys'); anim(m, [{ boxShadow: '0 0 0 rgba(241,213,138,0)' }, { boxShadow: '0 0 18px rgba(241,213,138,1)' }, { boxShadow: '0 0 8px rgba(226,191,106,.45)' }], { duration: 700 });
    if (!VIEW.seenReveal) { VIEW.seenReveal = true; toast('Revealed: half its Mystery is known. It takes double damage.'); }
  },
  warning(e) { sfx.bell(); toast('The Warning reaches you. The water stops rising.'); renderFoe(e); },
  doubt(e, n) { const r = R(sceneEl(e)); popAt(r.cx, r.y + r.h * .6, 'Doubt +' + n, 'violet'); sfx.swish(); anim(sceneEl(e), [{ filter: 'none' }, { filter: 'blur(2px) grayscale(.6)' }, { filter: 'none' }], { duration: 500 }); renderFoe(e); },
  ping: w => pingWork(w),
  async guard(n) { renderTop(); popEl($('#guardB'), '+' + n + ' Guard', 'green', 26); sfx.guard(); pulse($('#guardB')); await wait(280); },
  async faith(n) { renderTop(); popEl($('#faithB'), '+' + n + ' Faith', 'faith', 26); sfx.coin(); await wait(240); },
  async heal(h) { renderTop(); if (h) popEl($('.hp'), '+' + h, 'green', 30); await wait(220); },
  scarab(hp) { toast('Heart Scarab: you return to ' + hp + ' Vitality'); sfx.bell(); renderTop(); },
  hurt(n) { renderTop(); popEl($('.hp'), '-' + n, 'red', 30); sfx.hurt(); flashRed(); },
  humour(i, before, after) { renderTable(); const v = document.querySelectorAll('.vial')[i]; if (v) { pulse(v); if (before < 3 && after >= 3) popEl(v, HUM[i][0] + ': ' + HUM[i][2], 'gold', -6); } },
  async rise(e) { sfx.thud(); const sc = sceneEl(e); sc.querySelectorAll('.crack').forEach(c => c.style.strokeDashoffset = 100); await anim(sc, [{ filter: 'brightness(.3)' }, { filter: 'brightness(1.6) sepia(.6)' }, { filter: 'none' }], { duration: 900 }); toast(e.def.name + ' rises again'); renderFoe(e); },
  async kill(e, path) { renderFoes(); if (path !== 'force' && path !== 'bribed') flashInsight(e); if (path === 'force') await (useRaster(e) ? sandDissolve(e) : crumble(e)); else await dissolve(e); foeEl(e).classList.add('dead'); },

  /* ---------- cards ---------- */
  async give(c, from) {
    const sg = from === 'enemies' ? sigGiveFrom(c) : null, fr = sg || R($('#' + from)); c.el = makeMini(c); const h = R(handEl); c.el.style.transition = 'none'; c.el.style.opacity = 0;
    c.el.style.transform = `translate(${fr.cx - h.x - 59}px,${fr.cy - h.y - 83}px) scale(.3) rotate(-25deg)`; handEl.appendChild(c.el); c.el.getBoundingClientRect(); c.el.style.transition = sg ? 'transform .95s cubic-bezier(.35,0,.25,1),opacity .5s' : '';
    if (sg) c.el.classList.add('sigFloat');
    layoutHand(); renderPiles(); sfx.draw(); await wait(sg ? 950 : 85); if (sg && c.el) { c.el.style.transition = ''; c.el.classList.remove('sigFloat'); }
  },
  async reshuffle() { renderPiles(); sfx.swish(); await pulse($('#drawPile')); },
  async consume(c) { if (c.el) { const el = c.el; lift(el); layoutHand(); await anim(el, [{ transform: el.style.transform, opacity: 1, filter: 'none' }, { transform: el.style.transform + ' scale(1.15)', opacity: 0, filter: 'brightness(2) blur(4px)' }], { duration: 420 }); el.remove(); c.el = null; } },
  async tickStart(w) {
    const b = document.querySelector(`.work[data-work="${w.c.uid}"]`), here = b ? (r => ({ x: r.cx, y: r.cy }))(R(b)) : null;
    if (here && W.S.chainPrev) await goldArc(W.S.chainPrev, here, 220);
    sfx.note(W.S.chainN); pingWork(w); W.S.here = here;
  },
  tickEnd() { if (W.S.here) W.S.chainPrev = W.S.here; W.S.here = null; },
  mpGrow: (w, n) => mpGrow(w, n),
  async playStart(c, ti) {
    const d = D(c); renderTop(); renderInk(); renderFoes(); sfx.coin(); escalate();
    const el = c.el; lift(el); layoutHand();
    const tE = d.tg && ti !== null && ti !== undefined && W.ES[ti] && !W.ES[ti].dead && d.type === 'Strike' ? foeEl(W.ES[ti]) : null;
    const p = tE ? (r => ({ x: r.cx, y: Math.min(r.y + r.h * .8, stage().y) }))(R(tE)) : stage();
    el.classList.add('glow'); await flyTo(el, p.x, p.y, tE ? .95 : 1.25, tE ? 180 : 300, tE ? -6 : 0);
    if (tE) anim(foeEl(W.ES[ti]).querySelector('.vig'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-6px) scale(1.02)' }, { transform: 'translateY(0)' }], { duration: 180 });
    sfx.swish(); W.S.src = p;
  },
  async workPlaced(c) { const el = c.el; renderTable(); const chip = document.querySelector(`.work[data-work="${c.uid}"]`); const t = chip ? R(chip) : stage(); await flyTo(el, t.cx, t.cy, .3, 380, 0, 0); el.remove(); c.el = null; if (chip) pingWork(W.P.works.find(w => w.c === c)); sfx.seal(); },
  async playedConsume(c) { const el = c.el; el.classList.remove('glow'); await anim(el, [{ transform: el.style.transform, opacity: 1, filter: 'none' }, { transform: el.style.transform + ' scale(1.15)', opacity: 0, filter: 'brightness(2) blur(4px)' }], { duration: 420 }); el.remove(); c.el = null; },
  async playedDiscard(c) { const el = c.el; el.classList.remove('glow'); const t = R($('#discard')); await flyTo(el, t.cx, t.cy, .22, 300, 25, 0); el.remove(); c.el = null; },
  async synthesis(c) {
    const fm = await featureOpen({ title: 'Synthesis', pre: 'Thesis and Antithesis', fuse: ['thesis', 'antithesis'] });
    /* the new card is staged above the feature layer, then handed to the fan */
    const el = makeMini(c), p = { x: fm.x, y: fm.y + 70 }, T = k => `translate(${p.x - 59}px,${p.y - 83}px) scale(${k})`; el.style.transition = 'none'; el.style.zIndex = 5; el.style.transform = T(.2); el.classList.add('glow'); fx.appendChild(el);
    await anim(el, [{ transform: T(.2) }, { transform: T(1.5) }], { duration: 560, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    await wait(650); await fm.close();
    const h = R(handEl); el.style.transform = `translate(${p.x - h.x - 59}px,${p.y - h.y - 83}px) scale(1.5)`; el.style.zIndex = ''; handEl.appendChild(el); el.getBoundingClientRect(); el.style.transition = ''; el.classList.remove('glow');
    c.el = el;
  },
  async synthesisDone(c, toHand) { if (!toHand && c.el) { c.el.remove(); c.el = null; } layoutHand(); await wait(300); },
  async inkStart(c) {
    const el = c.el; const r = lift(el); layoutHand(); const blot = document.createElement('div'); blot.className = 'blot'; const bx = r.cx - 30, by = r.cy - 30; blot.style.left = bx + 'px'; blot.style.top = by + 'px'; fx.appendChild(blot); sfx.quill(); vib(18);
    for (let i = 0; i < 9; i++) {
      const dp = document.createElement('div'); dp.className = 'drop'; const z = rnd(4, 10); dp.style.cssText = `left:${r.cx - z / 2}px;top:${r.cy - z / 2}px;width:${z}px;height:${z}px`; fx.appendChild(dp); const a = Math.random() * Math.PI * 2, dist = rnd(50, 95);
      anim(dp, [{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) scale(1)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist + 12}px) scale(.8)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.2,.8,.3,1)' }).then(() => dp.remove());
    }
    await anim(blot, [{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(3.3)', opacity: .97 }], { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)' }); el.style.opacity = 0;
    const iw = R($('#inkwell')); await anim(blot, [{ transform: 'scale(3.3)', left: bx + 'px', top: by + 'px', opacity: .97 }, { transform: 'scale(.4)', left: (iw.cx - 30) + 'px', top: (iw.cy - 30) + 'px', opacity: .7 }], { duration: 420, easing: 'cubic-bezier(.6,0,.4,1)' });
    blot.remove(); el.remove(); c.el = null;
  },
  inked(c, gain) { const iw = R($('#inkwell')); sfx.coin(); pulse($('#inkwell')); const v = W.inkValue(c), capped = !gain && W.income() >= 10;
    popAt(iw.cx, iw.y - 10, D(c).type === 'Curse' ? 'buried' : capped ? 'ink capped' : v % 1 ? `+${Math.floor(v) || ''}½ per turn` : `+${gain} per turn`, 'gold'); renderInk(); },
  whenInked(c) { const iw = R($('#inkwell')); toast('When inked: ' + fmtPlain(D(c).marg)); W.S.src = { x: iw.cx, y: iw.cy }; },

  /* ---------- turns and enemies ---------- */
  async turnStart(turn) { LT.base = 0; renderTally(); renderAll(); banner(turn === 1 ? 'Your turn' : `Turn ${turn}`); await wait(300); if (!TURBO) setTimeout(princeLieHint, 450 * SPEED); },
  async discardHand(cards) { const t = R($('#discard')); for (const c of cards) { if (!c.el) continue; const el = c.el; lift(el); flyTo(el, t.cx, t.cy, .22, 260, 20, 0).then(() => el.remove()); c.el = null; sfx.swish(); await wait(50); } await wait(250); renderPiles(); },
  async intentPulse(e) { await anim($('#e' + e.i + 'int'), [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 320 }); },
  async attack(e, it) {
    if (EART[e.def.skin || e.def.art].guns && pageAct()) { await cannonFire(e, it); return; }
    if (await sigAttack(e, it)) return;
    { const k = e.def.art; if (k === 'musketeer') sfx.musket(); else if (k === 'leviathan') sfx.seaWave(); }
    const vg = foeEl(e).querySelector('.vig');
    await anim(vg, [{ transform: 'none' }, { transform: 'translateY(-10px) scale(.96)' }], { duration: 260, easing: 'ease-out' });
    { const hd = vg.querySelector('.rig .rh'); if (hd) hd.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-10deg) translateY(5%)', offset: .35 }, { transform: 'rotate(0)' }], { duration: 520, easing: 'ease-out' }); }
    await anim(vg, [{ transform: 'translateY(-10px) scale(.96)' }, { transform: 'translateY(26px) scale(1.08)' }], { duration: 110, easing: 'ease-in' });
    anim(vg, [{ transform: 'translateY(26px) scale(1.08)' }, { transform: 'translateY(26px) scale(1.08)', offset: .2 }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    slash(R(app), it.k === 'wave' ? 'rgba(120,170,200,.8)' : 'rgba(142,36,20,.85)', 16, 460); it.k === 'wave' ? sfx.wave() : sfx.slash(); if (it.k === 'pest' || it.l === 'Pestilence') sfx.toll(); shake(app, 9); vib([35, 40, 35]);
  },
  absorbed(ab) { const p = R($('.hp')); if (ab) popAt(p.cx - 40, p.y + 40, `${ab} blocked`, 'green'); renderTop(); },
  addedCard() { popEl($('#discard'), '+ Decay', 'violet', -20); renderPiles(); },
  numbed() { const p = R($('.hp')); popAt(p.cx, p.y + 70, 'Numb: next card costs 1 more', 'violet'); renderTop(); },
  async obscureStart(e) {
    if (W.S && W.S.act === 'cabinet' && e.def.art === 'inquisitor' && !TURBO && !LT.reduce) { sfx.ink(); await inquisitorDraw(e); return; }
    const r = R($('#e' + e.i + 'mys')); sfx.ink();
    const w = document.createElement('div'); w.className = 'blot'; w.style.cssText = `left:${r.x}px;top:${r.cy - 30}px;width:60px;height:60px`; fx.appendChild(w);
    await anim(w, [{ transform: 'scale(.3)', opacity: .95 }, { transform: `translateX(${r.w - 60}px) scale(1.1,.7)`, opacity: .9, offset: .7 }, { transform: `translateX(${r.w - 60}px) scale(1.4,.6)`, opacity: 0 }], { duration: 700, easing: 'ease-in-out' }); w.remove();
  },
  obscured(e, k) { const r = R($('#e' + e.i + 'mys')); renderFoe(e); popAt(r.cx, r.y - 22, k ? '-' + k + ' Insight' : 'Dust settles', 'violet'); },
  async foeAct(e, it) {
    if (await sigAct(e, it)) return;
    const vg = foeEl(e).querySelector('.vig'), r = () => R(sceneEl(e));
    switch (it.k) {
      case 'guard': { sfx.guard(); const q = r(); popAt(q.cx, q.y + q.h * .4, '+' + it.n + ' Guard', 'green'); await anim(vg, [{ transform: 'none' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 400 }); break; }
      case 'esc': { sfx.boom(); shake(app, 6); await anim(vg, [{ transform: 'none' }, { transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.3,1.6,.5,1)' }); const q = r(); popAt(q.cx, q.y + 20, `${it.l || 'Bellow'}: attacks +${it.n}`, 'gold'); break; }
      case 'howl': { sfx.thud(); await anim(vg, [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 500 }); const q = r(); popAt(q.cx, q.y + 20, `Howl: the pack +${it.n}`, 'gold'); renderFoes(); break; }
      case 'lurk': { sfx.guard(); await anim(vg, [{ transform: 'none' }, { transform: 'translateY(14px) scale(.96)' }, { transform: 'translateY(6px)' }], { duration: 500 }); const q = r(); popAt(q.cx, q.y + q.h * .4, `Lurks: +${it.n} Guard, next attack +${it.b}`, 'green'); break; }
      case 'bury': { sfx.wave && sfx.wave(); anim(vg, [{ filter: 'none' }, { filter: 'blur(3px) sepia(1)' }, { filter: 'none' }], { duration: 700 }); { const nm = D({ id: it.card || 'sand' }).name; popEl($('#drawPile') || $('#discard'), '+' + it.n + ' ' + nm, 'violet', -20); toast(it.n + ' ' + nm + ' added to your draw pile'); } renderPiles(); await wait(400); break; }
      case 'dawn': { sfx.chord && sfx.chord(); whiteFlash(.4); const p = R($('.hp')); popAt(p.cx, p.y + 70, (it.l || 'Dawn Song') + ': next ' + it.n + ' cards cost 1 more', 'violet'); renderTop(); await wait(500); break; }
      case 'roar': { sfx.thud(); await anim(vg, [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.3,1.6,.5,1)' }); const q = r(); popAt(q.cx, q.y + 20, `Roar: next attack +${it.n}`, 'gold'); break; }
      case 'pilfer': sfx.chain(); await anim(vg, [{ transform: 'none' }, { transform: 'translateX(-12px)' }, { transform: 'none' }], { duration: 360 }); break;
      case 'gnaw': { sfx.swish(); await anim(vg, [{ transform: 'none' }, { transform: 'translateX(-10px) scale(1.04)' }, { transform: 'none' }], { duration: 380 }); break; }
      case 'curse': { sfx.thud(); anim(vg, [{ filter: 'none' }, { filter: 'brightness(.4) sepia(1)' }, { filter: 'none' }], { duration: 700 }); popEl($('#discard'), '+ Decay', 'violet', -20); toast('Decay is added to your discard pile'); renderPiles(); await wait(400); break; }
    }
  },
  gnawed(c) { popEl($('#discard'), D(c).name + ' eaten', 'red', -14); toast(D(c).name + ' is eaten for this fight'); renderPiles(); },
  gaze(e, n) { const q = R(sceneEl(e)); popAt(q.cx, q.y + q.h * .3, 'Gaze: -' + n + ' HP', 'red'); },
  pilfered(c) { sigPilfered(c); sfx.swish(); popEl($('#inkwell'), D(c).name + ' stolen', 'red', -14); toast(D(c).name + ' is stolen from your inkwell'); renderInk(); renderPiles(); },
  fightStart(enc) { closeZoom(); fx.innerHTML = ''; $('#rewardOv').classList.remove('on'); LT.base = 0; LT.zoom = 0; handEl.innerHTML = ''; app.style.filter = 'none'; buildScene(); renderAll(); if (enc.tier === 'Guardian') setTimeout(() => banner('Act Guardian'), 400);
    const plague = enc.foes.includes('plague'), pyre = enc.foes.includes('bonfire'), war = enc.foes.includes('war'); SND.scene(enc.act === 'margins' ? (plague ? 'plague' : 'fight') : enc.act === 'workshop' ? (pyre ? 'bonfire' : 'wsfight') : enc.act === 'cabinet' ? (war ? 'cbwar' : 'cbfight') : 'off', true); if (war) setTimeout(sfx.musket, 420); if (plague) setTimeout(sfx.toll, 380); if (pyre) setTimeout(sfx.fire, 420); },
  fightEnd(won) { LT.base = 0; renderTally(); renderAll(); const s = W.S;
    if (won) { sfx.victory(); setTimeout(() => { if (W.S === s) SND.scene(s.act === 'margins' ? 'map' : s.act === 'workshop' ? 'wsmap' : s.act === 'cabinet' ? 'cbmap' : 'off'); }, 1400); } else SND.scene('off'); wait(won ? 900 : 500).then(() => { if (W.S === s) (won ? showEnd : defeat)(); }); },
};

// choices during an effect: a card from the hand, or one from a list
const ASK = {
  pickHand(prompt) { return new Promise(res => { W.S.picking = { prompt, res }; renderPick(); renderHand(); }); },
  pickList(title, cards) {
    return new Promise(res => {
      const cnt = [...cards].reverse();
      sheet(`<h2>${title}</h2><div class="col">${cnt.map(c => `<button class="opt" data-pick="${c.uid}">${D(c).name}<small>${fmtPlain(D(c).text)}</small></button>`).join('')}</div>`, true);
      $('#sheet').onclick = ev => { const b = ev.target.closest('[data-pick]'); if (!b) return; const c = cnt.find(x => x.uid == b.dataset.pick); $('#sheet').onclick = null; closeSheet(); res(c); };
    });
  },
};
W.ask = ASK;
window.__VIEW = VIEW;
