// Signature enemy animations (A11, package 1). Classic script, loaded after ui/app.js and before ui/view.js.
// One move per enemy shows what it does, driven by the figure itself; at most about one second each.
// View only: nothing here reads or writes game state beyond what an enemy shows (fire level, calm).
// Turbo runs (UI regression) and prefers-reduced-motion fall back to the generic motion, so headless and UI logs stay identical.

const sigOn = () => !TURBO && !LT.reduce && pageAct();
const ms = v => v * SPEED;
function play(el, frames, o) { if (!el) return Promise.resolve(); o = Object.assign({}, o); o.duration = (o.duration || 300) * SPEED; if (o.delay) o.delay *= SPEED; const a = el.animate(frames, o); return a.finished.catch(() => { }); }
const later = (t, f) => setTimeout(f, ms(t));
Object.assign(sfx, {
  // the fire: the sampled flare (v5.1, audio/fx-fire.mp3) when it has loaded, the synthesized roar otherwise
  fire: () => SND.fx('fire', { gap: .3 }) || (noise(.9, 'lowpass', 900, .32), noise(.5, 'bandpass', 2400, .06), tone(70, 45, .7, .16)),
  roar: () => { noise(.8, 'bandpass', 260, .34); tone(110, 52, .8, .26, 'sawtooth'); },
  crackle: () => { for (let i = 0; i < 5; i++) setTimeout(() => noise(.05, 'highpass', 2600, .07), i * 70 + Math.random() * 40); },
  stone: () => { noise(.45, 'bandpass', 520, .16); tone(160, 90, .3, .08, 'triangle'); },
});

/* ---------- geometry: image fractions to screen ---------- */
const figImg = e => { const sc = sceneEl(e); return sc && sc.querySelector('img.fgImg'); };
const rigEl = e => { const sc = sceneEl(e); return sc && sc.querySelector('.rig'); };
// a point given as a fraction of the figure's image, in app coordinates (raster figures: drawBox; rigs: the rig box)
function figPt(e, u, v) {
  const rg = rigEl(e); if (rg) { const r = R(rg); return { x: r.x + u * r.w, y: r.y + v * r.h }; }
  const b = drawBox(e); return b ? { x: b.x + u * b.w, y: b.y + v * b.h } : null;
}
/* split a part off a figure: a copy of the image clipped to the part, the original clipped around it (both from the same file,
   so they line up exactly). The part sits in its own wrapper that can turn about a pivot. clone and cut are polygons in image
   fractions; the cut is drawn a little smaller than the part, so the two overlap at the joint and no gap opens when it moves. */
function splitPart(e, img, clone, cut, pivot, o) {
  o = o || {};
  const rig = !!img.closest('.rig'), b = rig ? null : drawBox(e), r = R(img);
  if (!rig && !b) return null;
  const fr = rig ? (u, v) => [u, v] : (u, v) => [(b.x - r.x + u * b.w) / r.w, (b.y - r.y + v * b.h) / r.h];
  const P = pts => pts.map(([u, v]) => { const [x, y] = fr(u, v); return (x * 100).toFixed(2) + '% ' + (y * 100).toFixed(2) + '%'; }).join(',');
  const wr = document.createElement('div'); wr.className = 'sigPart'; const cl = img.cloneNode(); cl.removeAttribute('id'); wr.appendChild(cl); img.after(wr); if (o.behind) wr.style.zIndex = '-1';
  cl.style.clipPath = `polygon(${P(clone)})`;
  img.style.clipPath = cut ? `polygon(evenodd,0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,${P(cut)})` : '';
  const ba = img.getAnimations(); cl.getAnimations().forEach(a => { const o = ba.find(x => x.animationName === a.animationName); if (o) a.startTime = o.startTime; });
  const w = R(wr), [px, py] = fr(pivot[0], pivot[1]); wr.style.transformOrigin = `${(r.x + px * r.w - w.x).toFixed(1)}px ${(r.y + py * r.h - w.y).toFixed(1)}px`;
  let gone = false; const done = () => { if (gone) return; gone = true; img.style.clipPath = ''; wr.remove(); };
  setTimeout(done, ms(2400)); // never leave a figure cut, whatever happens to the fight
  return { wr, cl, P, done, k: rig ? R(img).w / 100 : b.w / 100 };
}
const rot = (p, c, deg) => { const a = deg * Math.PI / 180, dx = p.x - c.x, dy = p.y - c.y; return { x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a) }; };

/* ---------- a particle layer over the whole screen for one move ---------- */
const SPR = {};
function sprite(key, stops) { if (SPR[key]) return SPR[key]; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return SPR[key] = c; }
const FIRE = () => sprite('fire', [[0, 'rgba(255,250,225,1)'], [.25, 'rgba(255,214,120,.9)'], [.55, 'rgba(240,120,40,.45)'], [1, 'rgba(200,50,10,0)']]);
const FLAME = () => sprite('flame', [[0, 'rgba(255,200,90,.95)'], [.35, 'rgba(240,110,30,.6)'], [1, 'rgba(160,30,10,0)']]);
const EMBER = () => sprite('ember', [[0, 'rgba(255,255,235,1)'], [.3, 'rgba(255,190,90,.85)'], [1, 'rgba(255,90,20,0)']]);
const SMOKE = () => sprite('smoke', [[0, 'rgba(70,62,56,.55)'], [.55, 'rgba(60,54,50,.25)'], [1, 'rgba(50,46,44,0)']]);
function fxCanvas(dur, step, o) {
  o = o || {}; const a = R(app), d = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas');
  cv.width = Math.round(a.w * d); cv.height = Math.round(a.h * d); cv.className = 'sigCv'; cv.style.cssText = `width:${a.w}px;height:${a.h}px;z-index:${o.z || 38}`; if (o.filter) cv.style.filter = o.filter;
  fx.appendChild(cv); const c = cv.getContext('2d'); c.scale(d, d); const t0 = performance.now(), D = ms(dur); let last = t0;
  return new Promise(res => { const tick = now => { if (!cv.isConnected) return res(); const t = (now - t0) / D, dt = Math.min(.05, (now - last) / 1000 / SPEED); last = now; c.clearRect(0, 0, a.w, a.h); const alive = step(c, Math.min(1, t), dt, a); if (t < 1 || (alive && t < 1.6)) requestAnimationFrame(tick); else { cv.remove(); res(); } }; requestAnimationFrame(tick); });
}
// heat shimmer: the displacement filter in index.html, its noise moved every frame while a fire move runs
let HEAT = 0;
function heatOn(els, dur) { const tb = document.getElementById('heatT'); if (!tb) return; HEAT++; els.forEach(el => el && (el.style.filter = 'url(#heat)')); const t0 = performance.now();
  const f = now => { const t = (now - t0) / ms(dur); tb.setAttribute('seed', (now / 40 | 0) % 97); tb.setAttribute('baseFrequency', `${(.012 + .004 * Math.sin(now / 90)).toFixed(4)} ${(.05 + .01 * Math.sin(now / 70)).toFixed(4)}`); if (t < 1) requestAnimationFrame(f); else { els.forEach(el => el && (el.style.filter = '')); HEAT--; } }; requestAnimationFrame(f); }
const handCenter = () => { const h = R(handEl), s = stage(); return { x: h.cx, y: Math.min(h.y + 40, s.y + 90), w: h.w }; };

/* ================= The Bonfire of the Vanities: Blaze ================= */
async function bonfireBlaze(e) {
  const b = drawBox(e); if (!b) return false;
  const vg = foeEl(e).querySelector('.vig'), lvl = Math.max(1, e.level | 0), calm = !!e.calm, tgt = handCenter();
  if (calm) {
    // the crowd has turned: the glow sinks, smoke rises instead of sparks, the heat still reaches you
    sfx.crackle();
    play(vg, [{ filter: 'none' }, { filter: 'brightness(.62) saturate(.55)', offset: .35 }, { filter: 'brightness(.8) saturate(.75)' }, { filter: 'none' }], { duration: 950 });
    fxCanvas(1000, (c, t, dt) => {
      if (!c.P) { c.P = []; for (let i = 0; i < 16; i++) c.P.push({ x: b.x + b.w * (.25 + Math.random() * .5), y: b.y + b.h * (.08 + Math.random() * .35), vx: (Math.random() - .3) * 18, vy: -40 - Math.random() * 50, s: 18 + Math.random() * 20, d: Math.random() * .3, a: 0 }); }
      c.globalCompositeOperation = 'source-over'; let n = 0;
      for (const p of c.P) { const lt = (t - p.d) / (1 - p.d); if (lt <= 0) { n++; continue; } if (lt >= 1) continue; n++; p.x += p.vx * dt; p.y += p.vy * dt; p.s += 34 * dt; const al = Math.sin(lt * Math.PI) * .9; c.globalAlpha = al; c.drawImage(SMOKE(), p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
      c.globalAlpha = 1; return false;
    });
    await wait(380); shake(app, 6); vib([25, 30, 25]); await wait(220); return true;
  }
  // the fire flares up: the pyre leaps, flames climb with the level, sparks fly at you
  sfx.fire(); later(120, sfx.crackle); flare(.12 + .06 * lvl);
  play(vg, [{ transform: 'none', filter: 'none' }, { transform: 'scale(1.02,1.07)', filter: 'brightness(1.35) saturate(1.25)', offset: .3 }, { transform: 'scale(.99,1.02)', filter: 'brightness(1.15)', offset: .6 }, { transform: 'none', filter: 'none' }], { duration: 900, easing: 'ease-out' });
  const nS = Math.min(40, 6 + lvl * 4), flameK = Math.min(2, .6 + lvl * .17), S = [];
  for (let i = 0; i < nS; i++) { const sx = b.x + b.w * (.22 + Math.random() * .56), sy = b.y + b.h * (.1 + Math.random() * .5); S.push({ p0: { x: sx, y: sy }, p1: { x: sx + (Math.random() - .5) * b.w * .9, y: sy - 40 - Math.random() * 90 }, p2: { x: tgt.x + (Math.random() - .5) * tgt.w * .95, y: tgt.y + (Math.random() - .5) * 60 }, d: Math.random() * .3, L: .42 + Math.random() * .2, z: 1.2 + Math.random() * 1.8, tr: [] }); }
  const F = [];
  fxCanvas(1000, (c, t, dt) => {
    c.globalCompositeOperation = 'lighter';
    // flames: tongues rising off the top and flanks of the pyre while it flares
    if (t < .6) { const rate = (22 + lvl * 11) * dt; for (let i = 0; i < rate; i++) { const u = Math.random(), top = Math.random() < .55; const v = top ? .03 + Math.random() * .1 : .3 + Math.random() * .62, hw = .06 + .4 * v, side = u < .5 ? -1 : 1; F.push({ x: b.x + b.w * (top ? .38 + u * .24 : .5 + side * hw * (.85 + Math.random() * .2)), y: b.y + b.h * v, vy: -(120 + Math.random() * 160) * flameK, vx: (Math.random() - .5) * 30, s: (10 + Math.random() * 12) * flameK, l: 0, L: .35 + Math.random() * .3, h: Math.random() < .2 }); } }
    for (let i = F.length - 1; i >= 0; i--) { const p = F[i]; p.l += dt; if (p.l > p.L) { F.splice(i, 1); continue; } const k = p.l / p.L; p.x += p.vx * dt; p.y += p.vy * dt; const s = p.s * (1 - k * .6); c.globalAlpha = (1 - k) * .5; c.drawImage(p.h ? FIRE() : FLAME(), p.x - s * .8, p.y - s * 2, s * 1.6, s * 3.2); }
    // sparks: each on a curve from the fire to your hand, with a short glowing trail
    let alive = F.length > 0;
    for (const s of S) { const k = (t - s.d) / s.L; if (k <= 0) { alive = true; continue; } if (k >= 1.12) continue; alive = true; const q = Math.min(1, k), e2 = q * q, m = 1 - e2;
      const x = m * m * s.p0.x + 2 * m * e2 * s.p1.x + e2 * e2 * s.p2.x, y = m * m * s.p0.y + 2 * m * e2 * s.p1.y + e2 * e2 * s.p2.y; s.tr.push([x, y]); if (s.tr.length > 4) s.tr.shift();
      const al = k > 1 ? 1 - (k - 1) / .12 : 1; c.globalAlpha = al; c.strokeStyle = 'rgba(255,150,60,.4)'; c.lineWidth = s.z; c.lineCap = 'round'; c.beginPath(); s.tr.forEach(([a, bb], i) => i ? c.lineTo(a, bb) : c.moveTo(a, bb)); c.stroke();
      const z = s.z * 5; c.drawImage(EMBER(), x - z, y - z, z * 2, z * 2); }
    c.globalAlpha = 1; return alive;
  });
  await wait(560); shake(app, 8 + Math.min(6, lvl)); vib([35, 40, 35]); flashRed(); await wait(160); return true;
}

/* ================= The Dragon: Fire Breath and Roar ================= */
// measured on mg-dragon.webp (640 x 434): the mouth between the jaws, the head cut at the neck
const DRAGON = { mouth: [.145, .25], pivot: [.27, .36],
  head: [[0, 0], [.345, 0], [.345, .16], [.36, .25], [.33, .36], [.22, .40], [0, .40]],
  cut: [[0, 0], [.345, 0], [.345, .16], [.355, .24], [.32, .33], [.22, .37], [0, .37]] };
async function dragonBreath(e, it) {
  const img = figImg(e); if (!img) return false; const sp = splitPart(e, img, DRAGON.head, DRAGON.cut, DRAGON.pivot); if (!sp) return false;
  const pv = figPt(e, ...DRAGON.pivot), m0 = figPt(e, ...DRAGON.mouth), tgt = handCenter();
  // draws breath (the head rears), then lunges forward and down as the fire pours out
  play(sp.wr, [{ transform: 'rotate(0)' }, { transform: 'rotate(11deg)', offset: .26 }, { transform: 'rotate(-7deg)', offset: .36 }, { transform: 'rotate(-5deg)', offset: .78 }, { transform: 'rotate(0)' }], { duration: 1000, easing: 'ease-in-out' }).then(sp.done);
  await wait(300); sfx.fire();
  const a0 = R(app), mouth = rot(m0, pv, -6), tx = Math.max(a0.w * .08, mouth.x - 70), aim = Math.atan2(tgt.y - 30 - mouth.y, tx - mouth.x), P = [];
  heatOn([sceneEl(e).querySelector('.fgL')], 650);
  // a jet of fire from the jaws toward you: hot and narrow at the mouth, widening, reddening and smoking as it comes
  fxCanvas(720, (c, t, dt) => {
    if (t < .6) for (let i = 0; i < 520 * dt; i++) { const a = aim + (Math.random() - .5) * .26, v = 700 + Math.random() * 260, j = Math.random() * dt; P.push({ x: mouth.x + Math.cos(a) * v * j, y: mouth.y + Math.sin(a) * v * j, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: j, L: .34 + Math.random() * .16, s: 4 + Math.random() * 3 }); }
    let n = 0;
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l += dt; if (p.l > p.L) { P.splice(i, 1); continue; } n++; const k = p.l / p.L; p.vx *= 1 - 1.2 * dt; p.vy *= 1 - 1.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const s = p.s + k * k * 44;
      if (k > .7) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = (1 - k) * .9; c.drawImage(SMOKE(), p.x - s, p.y - s, s * 2, s * 2); }
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, .9 - k); c.drawImage(k < .25 ? FIRE() : FLAME(), p.x - s * .8, p.y - s * .8, s * 1.6, s * 1.6); }
    c.globalAlpha = 1; return n > 0;
  }, { filter: 'url(#heat)' });
  heatOn([], 720); flare(.35);
  await wait(230); shake(app, 10); vib([40, 30, 50]); flashRed(); await wait(140); return true;
}
async function dragonRoar(e, it) {
  const img = figImg(e); if (!img) return false; const sp = splitPart(e, img, DRAGON.head, DRAGON.cut, DRAGON.pivot); if (!sp) return false;
  const pv = figPt(e, ...DRAGON.pivot), m0 = figPt(e, ...DRAGON.mouth);
  play(sp.wr, [{ transform: 'rotate(0)' }, { transform: 'rotate(-3deg)', offset: .12 }, { transform: 'rotate(12deg)', offset: .3 }, { transform: 'rotate(8deg)', offset: .42 }, { transform: 'rotate(11deg)', offset: .5 }, { transform: 'rotate(7deg)', offset: .58 }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-out' }).then(sp.done);
  await wait(250); sfx.roar(); shake(app, 11); vib([60, 30, 60]); flare(.2);
  // the roar seen: three arcs rolling out of the open jaws
  const mouth = rot(m0, pv, 12), sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'sigSvg');
  sv.innerHTML = [0, 1, 2].map(i => `<path d="M${mouth.x} ${mouth.y - 18} A 22 22 0 0 0 ${mouth.x} ${mouth.y + 18}" fill="none" stroke="rgba(255,236,200,.85)" stroke-width="3" stroke-linecap="round"/>`).join(''); fx.appendChild(sv);
  sv.querySelectorAll('path').forEach(p => p.style.transformOrigin = `${mouth.x}px ${mouth.y}px`);
  [...sv.children].forEach((p, i) => play(p, [{ transform: 'translateX(0) scale(.6)', opacity: 0 }, { transform: 'translateX(-14px) scale(1)', opacity: .9, offset: .25 }, { transform: 'translateX(-60px) scale(2.2)', opacity: 0 }], { duration: 600, delay: i * 110, easing: 'ease-out' }).then(() => { if (i === 2) sv.remove(); }));
  await wait(420); const q = R(sceneEl(e)); popAt(q.cx, q.y + 20, `${it.l || 'Roar'}: attacks +${it.n}`, 'gold'); return true;
}

/* ================= Landsknechts: Pike and Drink ================= */
// lk1: the pike is its own part (ra), turning about the fist at 87.1% 27.3%; its tip at 86.1% 1% of the 252 x 560 frame.
// lk2: the pike is painted into the body; the shaft from the upper hand to the tip is split off and slides along its own axis.
const LK2 = { axis: [.576, -.817], strip: [[.730, .218], [.774, .239], [1.04, .001], [.976, -.03]], cut: [[.818, .130], [.873, .155], [1.03, .004], [.976, -.021]], tip: [.989, .006] };
async function pikeThrust(e) {
  const rg = rigEl(e); if (!rg) return false; const pike = rg.querySelector('.ra'), head = rg.querySelector('.rh'), r = R(rg), lk1 = !!pike;
  if (lk1) {
    // as in the style frame v2: a small tilt toward you, a draw back, then the thrust forward along the shaft
    play(pike, [{ transform: 'rotate(0)' }, { transform: 'rotate(-18deg)', offset: .3 }, { transform: 'rotate(-21deg) translateY(5%)', offset: .5 }, { transform: 'rotate(-24deg) translateY(-20%)', offset: .64 }, { transform: 'rotate(-22deg) translateY(-16%)', offset: .78 }, { transform: 'rotate(0)' }], { duration: 950, easing: 'ease-in-out' });
    play(rg, [{ transform: 'translateX(-50%)' }, { transform: 'translateX(-50%) rotate(1.5deg)', offset: .5 }, { transform: 'translateX(-53%) translateY(2%) scale(1.05) rotate(-2deg)', offset: .64 }, { transform: 'translateX(-50%)' }], { duration: 950, easing: 'ease-in-out' });
    if (head) play(head, [{ transform: 'rotate(0)' }, { transform: 'rotate(-3deg)', offset: .4 }, { transform: 'rotate(-5deg) translateY(2%)', offset: .64 }, { transform: 'rotate(0)' }], { duration: 950 });
    await wait(600);
    const o = { x: r.x + .871 * r.w, y: r.y + .273 * r.h }, t0 = { x: r.x + .861 * r.w, y: r.y + .01 * r.h - .2 * r.h };
    stab(rot(t0, o, -24), e); return true;
  }
  const body = rg.querySelector('.rb'); if (!body) return false; const sp = splitPart(e, body, LK2.strip, LK2.cut, [.75, .25]); if (!sp) return false;
  const k = r.w / 369, d = 60 * k, ax = LK2.axis[0] * d, ay = LK2.axis[1] * d;
  play(sp.wr, [{ transform: 'none' }, { transform: `translate(${-ax * .25}px,${-ay * .25}px)`, offset: .45 }, { transform: `translate(${ax}px,${ay}px)`, offset: .62 }, { transform: `translate(${ax * .8}px,${ay * .8}px)`, offset: .76 }, { transform: 'none' }], { duration: 950, easing: 'ease-in-out' }).then(sp.done);
  play(rg, [{ transform: 'translateX(-50%)' }, { transform: 'translateX(-51.5%) rotate(-1deg)', offset: .45 }, { transform: 'translateX(-47%) translateY(1%) scale(1.04) rotate(1.5deg)', offset: .62 }, { transform: 'translateX(-50%)' }], { duration: 950, easing: 'ease-in-out' });
  if (head) play(head, [{ transform: 'rotate(0)' }, { transform: 'rotate(2deg)', offset: .45 }, { transform: 'rotate(4deg) translateY(2%)', offset: .62 }, { transform: 'rotate(0)' }], { duration: 950 });
  await wait(590); const tp = figPt(e, ...LK2.tip); stab({ x: tp.x + ax * 1.06, y: tp.y + ay * 1.06 }, e); return true;
}
function stab(p, e) {
  const f = document.createElement('div'); f.className = 'mflash'; const s = 46; f.style.cssText = `left:${p.x - s / 2}px;top:${p.y - s / 2}px;width:${s}px;height:${s}px`; fx.appendChild(f);
  play(f, [{ transform: 'scale(.2) rotate(0)', opacity: 1 }, { transform: 'scale(1.2) rotate(45deg)', opacity: 1, offset: .35 }, { transform: 'scale(.5) rotate(90deg)', opacity: 0 }], { duration: 260 }).then(() => f.remove());
  slash(R(app), 'rgba(142,36,20,.85)', 14, 420);
  sfx.slash(); shake(app, 9); vib([35, 40, 35]);
}
async function lkDrink(e) {
  const rg = rigEl(e), fl = rg && rg.querySelector('.rf'), head = rg && rg.querySelector('.rh'); if (!fl) return false;
  const lk2 = (e.def.skin || e.def.art) === 'landsknecht2';
  // the flask comes off the belt to his lips, tips up, and goes back; his head tips back to drink
  play(fl, [{ transform: 'none' }, { transform: `translate(${lk2 ? -2 : -4}%,-12%) rotate(-50deg)`, offset: .2 }, { transform: `translate(${lk2 ? -6 : -12}%,-23%) rotate(-128deg)`, offset: .38 }, { transform: `translate(${lk2 ? -6 : -12}%,-24%) rotate(-138deg)`, offset: .6 }, { transform: `translate(${lk2 ? -2 : -4}%,-10%) rotate(-40deg)`, offset: .82 }, { transform: 'none' }], { duration: 1050, easing: 'ease-in-out' });
  if (head) play(head, [{ transform: 'rotate(0)' }, { transform: 'rotate(0)', offset: .3 }, { transform: `rotate(${lk2 ? -8 : 9}deg) translateY(-1%)`, offset: .45 }, { transform: `rotate(${lk2 ? -9 : 10}deg) translateY(-1%)`, offset: .62 }, { transform: 'rotate(0)' }], { duration: 1050, easing: 'ease-in-out' });
  await wait(420); sfx.swish(); await wait(150);
  const m = figPt(e, lk2 ? .55 : .5, .22); if (m) sparks(m.x, m.y, 7, { color: '#9CE0A8', up: 1, far: 50 });
  renderFoe(e); const q = R(sceneEl(e)); popAt(q.cx, q.y + q.h * .4, 'Drink', 'green'); await wait(300); return true;
}

/* ================= The Basilisk: Gaze ================= */
const BASILISK = { eye: [.125, .222] };
async function basiliskGaze(e, it) {
  const eye = figPt(e, ...BASILISK.eye); if (!eye) return false; const vg = foeEl(e).querySelector('.vig');
  // the eye kindles
  const g = document.createElement('div'); g.className = 'sigEye'; g.style.cssText = `left:${eye.x - 40}px;top:${eye.y - 40}px`; fx.appendChild(g); sfx.chime && sfx.chime();
  play(g, [{ transform: 'scale(.15)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .3 }, { transform: 'scale(.8)', opacity: .95, offset: .7 }, { transform: 'scale(.3)', opacity: 0 }], { duration: 1000 }).then(() => g.remove());
  play(vg, [{ transform: 'none' }, { transform: 'translateY(-4px) scale(1.03)', offset: .3 }, { transform: 'none' }], { duration: 700 });
  await wait(260);
  // a grey look falls from the eye over your cards and turns them to stone for a moment, card by card
  const h = R(handEl), beam = document.createElement('div'); beam.className = 'sigBeam';
  const L = h.x - 10, Rr = h.x + h.w + 10, top = h.y + 10; beam.style.clipPath = `polygon(${eye.x}px ${eye.y}px,${eye.x + 6}px ${eye.y}px,${Rr}px ${top + 120}px,${L}px ${top + 120}px)`; fx.appendChild(beam);
  play(beam, [{ opacity: 0 }, { opacity: .85, offset: .25 }, { opacity: .6, offset: .7 }, { opacity: 0 }], { duration: 700 }).then(() => beam.remove());
  const sw = document.createElement('div'); sw.className = 'sigSweep'; sw.style.cssText = `left:${L}px;top:${h.y - 10}px;height:${h.h + 20}px`; fx.appendChild(sw);
  play(sw, [{ transform: 'translateX(-60px)', opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { transform: `translateX(${Rr - L}px)`, opacity: 0 }], { duration: 560, easing: 'ease-in-out' }).then(() => sw.remove());
  sfx.stone();
  [...handEl.querySelectorAll('.mini')].forEach(c => { const x = R(c).cx, k = Math.max(0, Math.min(1, (x - L) / (Rr - L)));
    play(c, [{ filter: 'none' }, { filter: 'grayscale(1) sepia(.12) contrast(1.18) brightness(.9)', offset: .25 }, { filter: 'grayscale(1) sepia(.12) contrast(1.18) brightness(.9)', offset: .6 }, { filter: 'none' }], { duration: 640, delay: 40 + k * 380 }); });
  await wait(560); const p = R($('.hp')); popAt(p.cx, p.y + 70, `${it.l || 'Gaze'}: next ${it.n} cards cost 1 more`, 'violet'); renderTop(); await wait(200); return true;
}

/* ================= The Censor: Strike Out ================= */
// measured on ws-censor.webp (288 x 640): the raised hand with the quill, cut at the cuff; the wrist turns
const CENSOR = { pivot: [.15, .17],
  arm: [[.03, 0], [.17, 0], [.3, .15], [.3, .2], [.21, .215], [.11, .225], [.07, .2], [.08, .12], [.02, .02]],
  cut: [[.03, 0], [.17, 0], [.3, .15], [.3, .19], [.21, .2], [.11, .205], [.075, .19], [.08, .12], [.02, .02]] };
async function censorStrike(e) {
  const img = figImg(e); if (!img) return false; const sp = splitPart(e, img, CENSOR.arm, CENSOR.cut, CENSOR.pivot); if (!sp) return false;
  // the quill draws back, then flicks: a black line goes through your hand like a deletion
  play(sp.wr, [{ transform: 'rotate(0)' }, { transform: 'rotate(-22deg)', offset: .25 }, { transform: 'rotate(17deg)', offset: .42 }, { transform: 'rotate(10deg)', offset: .6 }, { transform: 'rotate(0)' }], { duration: 850, easing: 'ease-in-out' }).then(sp.done);
  await wait(210); sfx.quill();
  const a = R(app), h = R(handEl), y = h.y + h.h * .42, sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'sigSvg');
  const d = `M-20 ${y + 14} C ${a.w * .3} ${y - 4}, ${a.w * .62} ${y + 10}, ${a.w + 20} ${y - 18}`;
  sv.innerHTML = `<g filter="url(#rough)"><path d="${d}" stroke="#0E0906" stroke-width="30" stroke-linecap="round" fill="none" pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:100"/><path d="${d}" transform="translate(0 -9)" stroke="#2A1E16" stroke-width="7" stroke-linecap="round" fill="none" opacity=".6" pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:100"/></g>`; fx.appendChild(sv);
  const ps = sv.querySelectorAll('path'); ps.forEach((p, i) => play(p, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 200, delay: i * 30, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }));
  await wait(200); sfx.slash(); shake(app, 9); vib([30, 40, 30]);
  for (let i = 0; i < 7; i++) { const dp = document.createElement('div'); dp.className = 'drop'; const z = rnd(4, 9), x = a.w - rnd(10, 70), yy = y - 16 + rnd(-8, 8); dp.style.cssText = `left:${x}px;top:${yy}px;width:${z}px;height:${z}px`; fx.appendChild(dp);
    play(dp, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${rnd(-40, 10)}px,${rnd(20, 60)}px)`, opacity: 0 }], { duration: 520, easing: 'ease-in' }).then(() => dp.remove()); }
  play(sv, [{ opacity: 1 }, { opacity: 1, offset: .4 }, { opacity: 0 }], { duration: 650 }).then(() => sv.remove());
  await wait(160); return true;
}

/* ===================== package 2 ===================== */
const FULL = [[-.15, -.15], [1.15, -.15], [1.15, 1.15], [-.15, 1.15]];
const VAPOR = () => sprite('vapor', [[0, 'rgba(170,230,120,.55)'], [.5, 'rgba(110,190,80,.25)'], [1, 'rgba(80,150,60,0)']]);
const MIASMA = () => sprite('miasma', [[0, 'rgba(120,128,100,.7)'], [.5, 'rgba(80,84,66,.35)'], [1, 'rgba(60,62,50,0)']]);
Object.assign(sfx, {
  hiss: () => { noise(.7, 'highpass', 1700, .06); noise(.5, 'bandpass', 900, .04); },
  chalk: () => { noise(.16, 'highpass', 3200, .09); setTimeout(() => noise(.18, 'highpass', 2800, .09), 170); },
  chop: () => { noise(.22, 'bandpass', 1200, .14); tone(180, 70, .2, .14, 'triangle'); },
  paper: () => { for (let i = 0; i < 4; i++) setTimeout(() => noise(.06, 'bandpass', 2600 + i * 300, .06), i * 55); },
});
// a silver arc that follows a swung blade (centre c, radius r, from angle a0 to a1 in radians, screen coordinates)
function swingArc(c, r, a0, a1, col) {
  const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'sigSvg');
  const p0 = { x: c.x + r * Math.cos(a0), y: c.y + r * Math.sin(a0) }, p1 = { x: c.x + r * Math.cos(a1), y: c.y + r * Math.sin(a1) }, sw = a1 > a0 ? 1 : 0, big = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
  sv.innerHTML = `<path d="M${p0.x.toFixed(1)} ${p0.y.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${big} ${sw} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}" fill="none" stroke="${col || 'rgba(236,232,222,.9)'}" stroke-width="7" stroke-linecap="round" pathLength="100" style="stroke-dasharray:60 100;stroke-dashoffset:60"/>`; fx.appendChild(sv);
  play(sv.firstChild, [{ strokeDashoffset: 60, opacity: 1 }, { strokeDashoffset: -40, opacity: .9, offset: .7 }, { strokeDashoffset: -100, opacity: 0 }], { duration: 300, easing: 'ease-out' }).then(() => sv.remove());
}
const angTo = (c, p) => Math.atan2(p.y - c.y, p.x - c.x);

/* ================= The Prince: Blade, and the double image on a lying turn ================= */
// ws-prince.webp (276 x 640): the dagger at his hip, hand on the hilt
const PRINCE = { blade: [[.285, .395], [.33, .392], [.41, .615], [.37, .625]], hilt: [.31, .4], tip: [.39, .612] };
async function princeBlade(e) {
  const img = figImg(e); if (!img) return false; const sp = splitPart(e, img, PRINCE.blade, null, PRINCE.hilt); if (!sp) return false;
  const vg = foeEl(e).querySelector('.vig');
  // the blade flashes, a glint runs down it, then he steps in and cuts
  sp.cl.style.filter = 'brightness(2.6) saturate(.2)'; play(sp.cl, [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: .2, offset: .5 }, { opacity: 1, offset: .62 }, { opacity: 0 }], { duration: 640 }).then(sp.done);
  const h = figPt(e, ...PRINCE.hilt), t = figPt(e, ...PRINCE.tip), st = document.createElement('div'); st.className = 'mflash'; st.style.cssText = `left:${h.x - 14}px;top:${h.y - 14}px;width:28px;height:28px`; fx.appendChild(st);
  play(st, [{ transform: 'translate(0,0) scale(.3)', opacity: 0 }, { transform: 'translate(0,0) scale(1)', opacity: 1, offset: .2 }, { transform: `translate(${t.x - h.x}px,${t.y - h.y}px) scale(1.1) rotate(90deg)`, opacity: 1, offset: .8 }, { transform: `translate(${t.x - h.x}px,${t.y - h.y}px) scale(.2)`, opacity: 0 }], { duration: 480 }).then(() => st.remove());
  sfx.chime && sfx.chime();
  play(vg, [{ transform: 'none' }, { transform: 'translateY(-4px) scale(.98) rotate(-1deg)', offset: .45 }, { transform: 'translateY(14px) scale(1.08) rotate(1.5deg)', offset: .62 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
  await wait(540); slash(R(app), 'rgba(238,234,224,.95)', 9, 300); slash(R(app), 'rgba(142,36,20,.85)', 14, 420); sfx.slash(); shake(app, 10); vib([35, 40, 35]); await wait(200); return true;
}
function princeLieHint() {
  if (!sigOn() || !W.S || W.S.over) return;
  W.ES.forEach(e => {
    if (!e.def.liar || e.dead) return; const shown = W.intentOf(e), tr = W.trueIntent(e); if (shown.k === tr.k && shown.n === tr.n) return;
    const img = figImg(e); if (!img) return; const sp = splitPart(e, img, FULL, null, [.5, 1]); if (!sp) return;
    // a second image slips out of him and back, twice: something is not what it shows
    sp.cl.style.filter = 'hue-rotate(-25deg) brightness(1.08)';
    play(sp.wr, [{ transform: 'translateX(0)', opacity: 0 }, { transform: 'translateX(8px)', opacity: .55, offset: .14 }, { transform: 'translateX(2px)', opacity: .1, offset: .3 }, { transform: 'translateX(-7px)', opacity: .5, offset: .46 }, { transform: 'translateX(0)', opacity: 0, offset: .7 }, { transform: 'translateX(0)', opacity: 0 }], { duration: 900, easing: 'steps(9)' }).then(sp.done);
  });
}

/* ================= The Poisoner: Poisoned Cup ================= */
// ws-poisoner.webp (284 x 640): the covered cup in his raised hand; the lid comes off, green vapour, the card floats to you
const POISONER = { lid: [[0, .115], [.175, .115], [.175, .173], [0, .173]], hinge: [.15, .168], cup: [.085, .17] };
let POISON_FROM = null;
async function poisonerCup(e) {
  const img = figImg(e); if (!img) return false; const sp = splitPart(e, img, POISONER.lid, POISONER.lid, POISONER.hinge); if (!sp) return false;
  const k = sp.k, cup = figPt(e, ...POISONER.cup), h = handCenter();
  play(sp.wr, [{ transform: 'none' }, { transform: `translate(${2 * k}px,${-5 * k}px) rotate(28deg)`, offset: .22 }, { transform: `translate(${2 * k}px,${-5 * k}px) rotate(30deg)`, offset: .8 }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' }).then(sp.done);
  await wait(220); sfx.hiss();
  fxCanvas(1300, (c, t, dt) => {
    if (!c.P) c.P = [];
    if (t < .6) for (let i = 0; i < 70 * dt; i++) c.P.push({ x: cup.x + (Math.random() - .5) * 8, y: cup.y, vx: (Math.random() - .5) * 30, vy: -25 - Math.random() * 25, s: 3 + Math.random() * 3, l: 0, L: .8 + Math.random() * .5, ph: Math.random() * 6 });
    let n = 0;
    // thin green wisps rise out of the cup, curl, then sink and drift toward your hand
    for (const p of c.P) { p.l += dt; if (p.l > p.L) continue; n++; const q = p.l / p.L; p.vy += (q > .22 ? 280 : -20) * dt; p.vx += ((h.x - p.x) * .9 - p.vx) * dt * 1.2; p.x += (p.vx + Math.sin(p.l * 9 + p.ph) * 22) * dt; p.y += p.vy * dt; p.s += 20 * dt; c.globalAlpha = Math.sin(q * Math.PI) * .45; c.drawImage(VAPOR(), p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
    c.globalAlpha = 1; return n > 0;
  });
  POISON_FROM = { cx: cup.x, cy: cup.y, at: performance.now() };
  await wait(420); return true;
}
// the Poison card leaves from the cup and floats slowly into your hand (VIEW.give asks)
function sigGiveFrom(c) { const p = POISON_FROM; if (!p || c.id !== 'poison' || performance.now() - p.at > ms(4000)) return null; POISON_FROM = null; return p; }

/* ================= The Rival: Critique and Imitate ================= */
// ws-rival.webp (307 x 640): the brush raised in his right hand, the palette on his left arm
const RIVAL = { pivot: [.1, .24], palette: [.76, .4],
  arm: [[.15, 0], [.24, 0], [.17, .17], [.16, .26], [.1, .275], [.03, .265], [.04, .16], [.11, .13]],
  cut: [[.15, 0], [.24, 0], [.17, .17], [.155, .25], [.1, .262], [.035, .255], [.04, .16], [.11, .13]] };
async function rivalCritique(e) {
  const img = figImg(e); if (!img) return false; const sp = splitPart(e, img, RIVAL.arm, RIVAL.cut, RIVAL.pivot); if (!sp) return false;
  // two flicks of the brush, and a red chalk cross falls over your hand: wrong, and wrong again
  play(sp.wr, [{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)', offset: .15 }, { transform: 'rotate(22deg)', offset: .3 }, { transform: 'rotate(-10deg)', offset: .5 }, { transform: 'rotate(20deg)', offset: .65 }, { transform: 'rotate(0)' }], { duration: 950, easing: 'ease-in-out' }).then(sp.done);
  const hr = R(handEl), a = R(app), cx = a.w / 2, cy = hr.y + hr.h * .38, w = Math.min(a.w * .36, 150), hh = Math.min(hr.h * .5, 90);
  const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'sigSvg');
  const st = 'stroke="#B4442A" stroke-width="15" stroke-linecap="round" fill="none" pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:100"';
  sv.innerHTML = `<g filter="url(#rough)" opacity=".9"><path d="M${cx - w} ${cy - hh} Q ${cx} ${cy - hh * .1} ${cx + w} ${cy + hh}" ${st}/><path d="M${cx + w} ${cy - hh} Q ${cx + w * .1} ${cy} ${cx - w} ${cy + hh}" ${st}/></g>`; fx.appendChild(sv);
  const ps = sv.querySelectorAll('path');
  await wait(260); sfx.chalk(); play(ps[0], [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 170, easing: 'ease-in', fill: 'forwards' });
  await wait(330); play(ps[1], [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 170, easing: 'ease-in', fill: 'forwards' });
  await wait(150); sparks(cx, cy, 12, { color: '#E8B9A0', far: 70 }); shake(app, 9); vib([35, 40, 35]); flashRed();
  play(sv, [{ opacity: 1 }, { opacity: 1, offset: .45 }, { opacity: 0 }], { duration: 700 }).then(() => sv.remove());
  await wait(120); return true;
}
// Imitate: a ghost of the card you last played appears on his palette, then comes back at you (damage) or sinks into him (Guard)
async function rivalImitate(e, it) {
  const L = W.S && W.S.lastCard, p = figPt(e, ...RIVAL.palette); if (!L || !p) return false;
  const g = document.createElement('div'); g.className = 'mini sigGhost'; try { g.innerHTML = miniHTML({ id: L.id, uid: -7 }); } catch (_) { return false; }
  g.style.transition = 'none'; fx.appendChild(g); const T = (x, y, s, r) => `translate(${x - 59}px,${y - 83}px) rotate(${r || 0}deg) scale(${s})`;
  sfx.shimmer && sfx.shimmer(1);
  await play(g, [{ transform: T(p.x, p.y, .1, -8), opacity: 0 }, { transform: T(p.x, p.y - 20, .42, -6), opacity: .85 }], { duration: 380, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' });
  await wait(260);
  if (it.k === 'atk') { const h = handCenter(); await play(g, [{ transform: T(p.x, p.y - 20, .42, -6), opacity: .85 }, { transform: T(h.x, h.y - 40, .9, 8), opacity: .3 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }); g.remove(); slash(R(app), 'rgba(142,36,20,.85)', 14, 420); sfx.slash(); shake(app, 9); vib([35, 40, 35]); }
  else { const q = R(sceneEl(e)); await play(g, [{ transform: T(p.x, p.y - 20, .42, -6), opacity: .85 }, { transform: T(q.cx, q.cy, .15, 0), opacity: 0 }], { duration: 320, easing: 'ease-in', fill: 'forwards' }); g.remove(); sfx.guard(); popAt(q.cx, q.y + q.h * .4, '+' + it.n + ' Guard', 'green'); }
  return true;
}

/* ================= Viking Raiders: Axe, Sword and Raid ================= */
// mg-viking.webp (351 x 640) axe and mg-viking2.webp (376 x 640) sword, each split at the wrist of the raised arm
const VIKING = {
  viking: { pivot: [.13, .27], head: [.3, .05], arm: [[0, 0], [.42, 0], [.42, .09], [.31, .15], [.2, .22], [.185, .275], [.12, .29], [.07, .3], [.03, .32], [0, .32]], cut: [[0, 0], [.42, 0], [.42, .09], [.31, .15], [.2, .22], [.18, .262], [.12, .278], [.07, .292], [.03, .312], [0, .312]] },
  viking2: { pivot: [.1, .245], head: [.43, .02], arm: [[0, 0], [.47, 0], [.47, .03], [.17, .2], [.16, .25], [.1, .265], [.04, .255], [0, .245]], cut: [[0, 0], [.47, 0], [.47, .03], [.17, .2], [.155, .238], [.1, .252], [.04, .243], [0, .235]] } };
async function vikingSwing(e) {
  const V = VIKING[artOf(e)], img = figImg(e); if (!V || !img) return false; const sp = splitPart(e, img, V.arm, V.cut, V.pivot); if (!sp) return false;
  const vg = foeEl(e).querySelector('.vig'), pv = figPt(e, ...V.pivot), hd = figPt(e, ...V.head), r = Math.hypot(hd.x - pv.x, hd.y - pv.y), a0 = angTo(pv, hd);
  // wind up behind the head, then a hard chop forward and down
  play(sp.wr, [{ transform: 'rotate(0)' }, { transform: 'rotate(-16deg)', offset: .38 }, { transform: 'rotate(68deg)', offset: .54 }, { transform: 'rotate(60deg)', offset: .7 }, { transform: 'rotate(0)' }], { duration: 950, easing: 'ease-in-out' }).then(sp.done);
  play(vg, [{ transform: 'none' }, { transform: 'translateX(-4px) rotate(-1.5deg)', offset: .38 }, { transform: 'translateX(8px) translateY(6px) scale(1.05) rotate(2deg)', offset: .56 }, { transform: 'none' }], { duration: 950, easing: 'ease-in-out' });
  await wait(390); sfx.chop(); swingArc(pv, r, a0 - .28, a0 + 68 * Math.PI / 180);
  await wait(130); slash(R(app), 'rgba(142,36,20,.85)', 14, 420); shake(app, 10); vib([40, 30, 40]); await wait(160); return true;
}
let RAID = null;
async function vikingRaid(e) {
  const iw = $('#inkwell'), c = !hasCur('bookchain') && W.P.inkwell[W.P.inkwell.length - 1], vg = foeEl(e).querySelector('.vig');
  play(vg, [{ transform: 'none' }, { transform: 'translateX(-10px) scale(1.04)', offset: .4 }, { transform: 'none' }], { duration: 700 });
  sfx.chain && sfx.chain(); if (!c || !iw) { await wait(500); return true; }
  // the card you inked last flies out of the inkwell into his grip
  const g = document.createElement('div'); g.className = 'mini sigGhost raid'; try { g.innerHTML = miniHTML(c); } catch (_) { return true; }
  g.style.transition = 'none'; fx.appendChild(g); const a = R(iw), q = R(sceneEl(e)), T = (x, y, s, r) => `translate(${x - 59}px,${y - 83}px) rotate(${r || 0}deg) scale(${s})`;
  await play(g, [{ transform: T(a.cx, a.cy, .2, 0), opacity: 0 }, { transform: T(a.cx, a.cy - 60, .45, -10), opacity: 1, offset: .3 }, { transform: T(q.cx, q.cy, .35, 14), opacity: 1 }], { duration: 620, easing: 'ease-in-out', fill: 'forwards' });
  RAID = { g, x: q.cx, y: q.cy, at: performance.now() }; await wait(120); return true;
}
// then he throws it on your discard pile (VIEW.pilfered asks)
function sigPilfered() {
  const r = RAID; RAID = null; if (!r || !r.g.isConnected) return; const d = R($('#discard')), T = (x, y, s, rr) => `translate(${x - 59}px,${y - 83}px) rotate(${rr}deg) scale(${s})`;
  sfx.swish(); play(r.g, [{ transform: T(r.x, r.y, .35, 14), opacity: 1 }, { transform: T((r.x + d.cx) / 2, Math.min(r.y, d.cy) - 40, .3, 200), opacity: 1, offset: .5 }, { transform: T(d.cx, d.cy, .2, 380), opacity: .2 }], { duration: 560, easing: 'ease-in', fill: 'forwards' }).then(() => r.g.remove());
}

/* ================= Giant Snails: Withdraw and Crawl ================= */
// mg-snail.webp (640 x 436) and mg-snail2.webp (640 x 367): everything in front of the shell, which slides in behind the shell
const SNAIL = {
  snail: { front: [[0, 0], [.36, 0], [.36, .32], [.33, .45], [.33, .62], [.34, .76], [.12, .76], [.05, .6], [0, .5]], into: [.38, .55], foot: [.06, .58, .95, .86] },
  snail2: { front: [[0, 0], [.36, 0], [.31, .14], [.3, .3], [.33, .5], [.38, .6], [0, .6]], into: [.42, .4], foot: [.2, .5, .9, .66] } };
async function snailWithdraw(e, it) {
  const S = SNAIL[artOf(e)], img = figImg(e); if (!S || !img) return false; const sp = splitPart(e, img, S.front, S.front, S.into, { behind: 1 }); if (!sp) return false;
  const vg = foeEl(e).querySelector('.vig'), k = sp.k;
  // head and foot pull in under the shell; the shell settles down on the grass
  play(sp.wr, [{ transform: 'none' }, { transform: `translate(${18 * k}px,${3 * k}px) scale(.55)`, offset: .4 }, { transform: `translate(${20 * k}px,${3 * k}px) scale(.5)`, offset: .78 }, { transform: 'none' }], { duration: 1050, easing: 'ease-in-out' }).then(sp.done);
  play(vg, [{ transform: 'none' }, { transform: 'scale(1.04,.9)', offset: .42 }, { transform: 'scale(1.02,.94)', offset: .78 }, { transform: 'none' }], { duration: 1050, easing: 'ease-in-out' });
  sfx.guard(); await wait(450); const q = R(sceneEl(e)); popAt(q.cx, q.y + q.h * .4, '+' + it.n + ' Guard', 'green'); await wait(250); return true;
}
async function snailCrawl(e) {
  const S = SNAIL[artOf(e)], img = figImg(e); if (!S || !img) return false; const f = S.foot;
  // a slow, heavy push toward you with a wet sheen running along the foot
  const band = x => [[x, f[1]], [x + .16, f[1]], [x + .1, f[3]], [x - .06, f[3]]];
  const sp = splitPart(e, img, band(f[2]), null, [.5, .8]); if (!sp) return false; sp.cl.style.filter = 'brightness(1.5) saturate(.6) contrast(1.05) blur(.6px)'; sp.cl.style.opacity = '.6';
  play(sp.cl, [{ clipPath: `polygon(${sp.P(band(f[2]))})` }, { clipPath: `polygon(${sp.P(band(f[0] - .1))})` }], { duration: 700, easing: 'ease-in-out', fill: 'forwards' }).then(sp.done);
  const vg = foeEl(e).querySelector('.vig');
  play(vg, [{ transform: 'none' }, { transform: 'translateX(4px) scale(.99,1.02)', offset: .25 }, { transform: 'translateX(-16px) translateY(6px) scale(1.07,.97)', offset: .6 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
  sfx.wave && sfx.wave(); await wait(540); slash(R(app), 'rgba(142,36,20,.85)', 14, 420); sfx.slash(); shake(app, 9); vib([35, 40, 35]); await wait(200); return true;
}

/* ================= The Bookworm: Bite ================= */
// mg-bookworm.webp (640 x 511): the worm above the book stretches out of its hole and snaps; paper scraps fly from the hole
const BOOKWORM = { hole: [.57, .65], jaw: [.2, .12], worm: [[.15, 0], [.36, 0], [.5, .2], [.6, .4], [.66, .5], [.69, .6], [.68, .655], [.47, .655], [.46, .56], [.4, .5], [.33, .42], [.15, .17]] };
async function wormBite(e) {
  const img = figImg(e); if (!img) return false; const sp = splitPart(e, img, BOOKWORM.worm, BOOKWORM.worm, BOOKWORM.hole); if (!sp) return false;
  play(sp.wr, [{ transform: 'none' }, { transform: 'scale(1.04,.82)', offset: .3 }, { transform: 'scale(.94,1.32) rotate(-13deg)', offset: .5 }, { transform: 'scale(.96,1.26) rotate(-11deg)', offset: .64 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' }).then(sp.done);
  const ho = figPt(e, ...BOOKWORM.hole), sc = R(sceneEl(e));
  await wait(300); sfx.paper();
  fxCanvas(900, (c, t, dt) => {
    if (!c.P) { c.P = []; for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 160 + Math.random() * 200; c.P.push({ x: ho.x + (Math.random() - .5) * 30, y: ho.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - .5) * 14, w: 5 + Math.random() * 7, h: 3 + Math.random() * 5 }); } }
    c.globalAlpha = Math.min(1, (1 - t) * 2.2); c.fillStyle = '#EDE3CB'; c.strokeStyle = 'rgba(90,70,40,.6)'; c.lineWidth = .8;
    for (const p of c.P) { p.vy += 420 * dt; p.vx *= 1 - .8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, Math.abs(Math.cos(p.r * 1.7)) * .8 + .2); c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore(); }
    c.globalAlpha = 1; return false;
  });
  await wait(160); sfx.slash(); slash(R(app), 'rgba(142,36,20,.85)', 14, 420); shake(app, 9); vib([35, 40, 35]); await wait(200); return true;
}

/* ================= The Plague: Pestilence ================= */
// mg-plague.webp (331 x 640) carries a bow, not a bell: it draws, looses a black shaft at you, and the toll lands with the hit
const PLAGUE = { grip: [.08, .31], bow: [[0, 0], [.19, 0], [.19, .27], [.155, .285], [.155, .355], [.19, .37], [.19, .77], [0, .77]], cut: [[0, 0], [.19, 0], [.19, .27], [.145, .285], [.145, .355], [.19, .37], [.19, .77], [0, .77]] };
async function plaguePestilence(e) {
  const img = figImg(e); if (!img) return false; const sp = splitPart(e, img, PLAGUE.bow, PLAGUE.cut, PLAGUE.grip); if (!sp) return false;
  const vg = foeEl(e).querySelector('.vig'), g = figPt(e, ...PLAGUE.grip), h = handCenter();
  // the bow bends as it draws, then snaps straight on the release
  play(sp.wr, [{ transform: 'none' }, { transform: 'rotate(-7deg) scaleX(1.12)', offset: .4 }, { transform: 'rotate(-3deg) scaleX(.94)', offset: .48 }, { transform: 'rotate(-1deg) scaleX(1.03)', offset: .58 }, { transform: 'none' }], { duration: 1000, easing: 'ease-in-out' }).then(sp.done);
  play(vg, [{ transform: 'none' }, { transform: 'translateX(4px) rotate(1deg)', offset: .4 }, { transform: 'translateX(-6px) rotate(-1deg)', offset: .5 }, { transform: 'none' }], { duration: 1000 });
  await wait(420); sfx.swish();
  // the shaft: a black streak with a trail of miasma, from the bow to your hand
  const P = [], dur = 200;
  fxCanvas(700, (c, t, dt, a) => {
    const q = Math.min(1, t * 700 / dur), x = g.x + (h.x - g.x) * q, y = g.y + (h.y - 30 - g.y) * q - Math.sin(q * Math.PI) * 30;
    if (q < 1) { for (let i = 0; i < 4; i++) P.push({ x, y, s: 6 + Math.random() * 6, l: 0, L: .35 + Math.random() * .3 }); }
    let n = 0; c.globalCompositeOperation = 'source-over';
    for (const p of P) { p.l += dt; if (p.l > p.L) continue; n++; const k = p.l / p.L; p.s += 40 * dt; c.globalAlpha = (1 - k) * .8; c.drawImage(MIASMA(), p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
    if (q < 1) { const an = Math.atan2(h.y - 30 - g.y, h.x - g.x); c.globalAlpha = 1; c.save(); c.translate(x, y); c.rotate(an); c.shadowColor = 'rgba(214,220,190,.9)'; c.shadowBlur = 8; c.fillStyle = '#16110E'; c.fillRect(-40, -2, 40, 4); c.beginPath(); c.moveTo(8, 0); c.lineTo(-6, -6); c.lineTo(-6, 6); c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = '#D9D2BE'; c.beginPath(); c.moveTo(-34, 0); c.lineTo(-44, -6); c.lineTo(-40, 0); c.lineTo(-44, 6); c.closePath(); c.fill(); c.restore(); }
    c.globalAlpha = 1; return n > 0;
  });
  await wait(dur);
  // the strike: the toll sounds now, the screen shakes, a dark wave crosses it
  sfx.toll(); shake(app, 11); vib([60, 40, 80]); flashRed();
  const wv = document.createElement('div'); wv.className = 'sigWave'; fx.appendChild(wv);
  play(wv, [{ transform: 'translateX(-75%)', opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .75 }, { transform: 'translateX(75%)', opacity: 0 }], { duration: 900, easing: 'linear' }).then(() => wv.remove());
  await wait(260); return true;
}

/* ---------- dispatch from the view ---------- */
const artOf = e => e.def.skin || e.def.art;

/* ================= Act III, The Cabinet (v5.8.1, Louis: small animations as in Acts I and II) =================
   One move per enemy from the painted figure itself, about a second each, no credits. Points are image fractions of the
   figures in art/img/cb-*.webp (muzzles from the style frame's aiming poses). */
const CB = { muzzle: { musketeer: [.248, .216], musketeer2: [.768, .178] }, rose: [.60, .06], hourglass: [.72, .30], cards: [.78, .24], hidden: [.24, .42],
  finger: [.14, .09], hand: [.93, .20], blade: { guardsman: [.10, .05], guardsman2: [.92, .08] }, mouth: [.40, .25], torch: [.12, .05], arm: [.72, .40] };
const SPARK = () => sprite('spark', [[0, 'rgba(255,250,230,1)'], [.3, 'rgba(255,226,150,.8)'], [1, 'rgba(255,190,90,0)']]);
const CBDROP = () => sprite('drop', [[0, 'rgba(235,245,250,.95)'], [.4, 'rgba(160,200,215,.6)'], [1, 'rgba(90,140,160,0)']]);
const PETAL = () => sprite('petal', [[0, 'rgba(235,120,120,1)'], [.45, 'rgba(190,60,72,.9)'], [1, 'rgba(120,30,40,0)']]);
const PSMOKE = () => sprite('psmoke', [[0, 'rgba(225,215,195,.7)'], [.5, 'rgba(190,180,165,.35)'], [1, 'rgba(160,150,140,0)']]); // pale powder smoke, readable on the dark guardroom
const imgOf = e => figImg(e);
const fig = (e, frames, dur, o) => play(imgOf(e), frames, Object.assign({ duration: dur, easing: 'ease-in-out' }, o || {}));
function burst(p, n, o) { // a puff of particles from a point, drifting by o.vx/vy with spread
  const ps = Array.from({ length: n }, () => ({ x: p.x, y: p.y, vx: (o.vx || 0) + (Math.random() - .5) * o.sp, vy: (o.vy || 0) + (Math.random() - .5) * o.sp, s: o.s * (.6 + Math.random() * .8), l: 0, L: .5 + Math.random() * .6, r: Math.random() * 6 }));
  return fxCanvas(o.dur || 900, (c, t, dt) => { let alive = false; for (const q of ps) { q.l += dt / q.L; if (q.l >= 1) continue; alive = true; q.vy += (o.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - (o.drag || 0) * dt; c.globalAlpha = (1 - q.l) * (o.a || 1); const k = q.s * (o.grow ? 1 + q.l * o.grow : 1); c.globalCompositeOperation = o.add ? 'lighter' : 'source-over'; c.drawImage(o.spr(), q.x - k / 2, q.y - k / 2, k, k); } return alive; }, { z: o.z || 39 });
}
function flashAt(p, size) { const f = document.createElement('div'); f.style.cssText = `position:absolute;pointer-events:none;z-index:41;border-radius:50%;mix-blend-mode:screen;background:radial-gradient(circle,rgba(255,252,235,1) 0,rgba(255,215,130,.85) 30%,rgba(255,150,60,0) 70%);left:${p.x - size / 2}px;top:${p.y - size / 2}px;width:${size}px;height:${size}px`; fx.appendChild(f); play(f, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.3)', opacity: .95, offset: .3 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 300 }).then(() => f.remove()); }
const hit = (col) => { slash(R(app), col || 'rgba(142,36,20,.85)', 14, 420); shake(app, 9); vib([35, 40, 35]); };
const beamFlare = () => { const b = document.getElementById('cbBeam'); if (b) play(b, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.8)', offset: .2 }, { filter: 'brightness(1)' }], { duration: 600 }); };

// the Musketeers: Volley, flash and smoke at the muzzle, a recoil, the beam flares (style frame A13)
async function musketVolley(e) {
  const k = artOf(e), m = CB.muzzle[k], p = m && figPt(e, m[0], m[1]); if (!p) return false;
  flashAt(p, 90); sfx.musket(); beamFlare(); whiteFlash && whiteFlash(.12);
  fig(e, [{ transform: 'none' }, { transform: 'translateY(-1%) scale(.97)', offset: .15 }, { transform: 'none' }], 520, { easing: 'ease-out' });
  burst(p, 9, { spr: PSMOKE, s: 80, sp: 40, vx: 0, vy: -14, grow: 1.4, dur: 2200, drag: .6, a: .9 });
  await wait(260); hit(); await wait(200); return true;
}
// Load: a dip and a nod, ramming the charge home
async function musketLoad(e) { await fig(e, [{ transform: 'none' }, { transform: 'translateY(1.5%) rotate(-1deg)', offset: .3 }, { transform: 'none', offset: .55 }, { transform: 'translateY(1.5%) rotate(-1deg)', offset: .75 }, { transform: 'none' }], 900); return true; }
// Vanitas: Wither, petals fall from the rose and your Works pale; Touch, a cold reach
async function vanitasWither(e) {
  const p = figPt(e, ...CB.rose); if (!p) return false; sfx.swish && sfx.swish();
  burst(p, 18, { spr: PETAL, s: 22, sp: 50, vy: 10, g: 50, drag: 1.2, dur: 1800 });
  fig(e, [{ filter: 'none' }, { filter: 'saturate(.4) brightness(.85)', offset: .5 }, { filter: 'none' }], 1200);
  document.querySelectorAll('#table .work').forEach(w => play(w, [{ filter: 'none' }, { filter: 'grayscale(1) brightness(.75)', offset: .5 }, { filter: 'none' }], { duration: 1200 }));
  await wait(900); return true;
}
async function vanitasTouch(e) {
  const h = figPt(e, ...CB.hourglass); fig(e, [{ transform: 'none' }, { transform: 'translateY(-1%) scale(1.04)', offset: .5 }, { transform: 'none' }], 700);
  if (h) burst(h, 14, { spr: SPARK, s: 16, sp: 20, vy: 60, g: 80, dur: 900, add: 1 });
  await wait(380); hit('rgba(150,140,180,.85)'); sfx.slash(); await wait(200); return true;
}
// the Cardsharp: Cheat, a card slips from behind his back and flies into your hand; Stab, a lunge
async function cardsharpCheat(e) {
  const p = figPt(e, ...CB.hidden); if (!p) return false; const h = handCenter();
  const c = document.createElement('div'); c.className = 'sigCard'; c.style.cssText = `position:absolute;left:${p.x - 14}px;top:${p.y - 20}px;width:28px;height:40px;border-radius:3px;background:linear-gradient(135deg,#F4EAD2,#D8C8A2);border:1.5px solid #7A1E0C;box-shadow:0 2px 6px rgba(0,0,0,.5);z-index:40`; fx.appendChild(c);
  sfx.swish && sfx.swish(); fig(e, [{ transform: 'none' }, { transform: 'rotate(1.5deg)', offset: .4 }, { transform: 'none' }], 700);
  await play(c, [{ transform: 'rotate(0) scale(.6)', opacity: 0 }, { transform: 'rotate(-20deg) scale(1)', opacity: 1, offset: .25 }, { transform: `translate(${h.x - p.x}px,${h.y - p.y}px) rotate(340deg) scale(1.1)`, opacity: .9 }], { duration: 760, easing: 'ease-in' });
  c.remove(); await wait(80); return true;
}
async function lunge(e, dur) { await fig(e, [{ transform: 'none' }, { transform: 'translateX(-2%) rotate(-2deg)', offset: .35 }, { transform: 'translateY(2%) scale(1.07) rotate(2deg)', offset: .6 }, { transform: 'none' }], dur || 760); }
async function cardsharpStab(e) { lunge(e, 760); await wait(440); flashAt(figPt(e, .5, .45) || handCenter(), 46); hit(); sfx.slash(); await wait(200); return true; }
// the Inquisitor: Interrogate, your Insight is drawn out of his Mystery into the raised finger; Sentence, a hard step forward
async function inquisitorDraw(e) {
  const f = figPt(e, ...CB.finger), bar = document.getElementById('e' + e.i + 'mys'); if (!f || !bar) return false; const b = R(bar);
  const ps = Array.from({ length: 16 }, (_, i) => ({ x: b.x + b.w * (i / 16), y: b.cy, t: -i * .03 }));
  fig(e, [{ filter: 'none' }, { filter: 'brightness(1.25) drop-shadow(0 0 8px rgba(255,226,150,.8))', offset: .6 }, { filter: 'none' }], 1000);
  await fxCanvas(900, (c, t) => { c.globalCompositeOperation = 'lighter'; for (const q of ps) { const u = Math.max(0, Math.min(1, (t + q.t) * 1.4)); if (u <= 0 || u >= 1) continue; const x = q.x + (f.x - q.x) * u * u, y = q.y + (f.y - q.y) * u - Math.sin(u * Math.PI) * 40; c.globalAlpha = 1 - u * .4; c.drawImage(SPARK(), x - 11, y - 11, 22, 22); } return t < 1; });
  flashAt(f, 30); return true;
}
async function inquisitorSentence(e) { fig(e, [{ transform: 'none' }, { transform: 'translateY(2%) scale(1.06)', offset: .55 }, { transform: 'none' }], 700); await wait(400); sfx.thud(); hit(); await wait(200); return true; }
// the Captain: Command, his outstretched hand sends a ring of light to every enemy; March, a stride forward
async function captainCommand(e, it) {
  const h = figPt(e, ...CB.hand); if (!h) return false; sfx.thud(); fig(e, [{ transform: 'none' }, { transform: 'rotate(2deg) translateX(1%)', offset: .4 }, { transform: 'none' }], 900);
  const r = document.createElement('div'); r.style.cssText = `position:absolute;left:${h.x - 20}px;top:${h.y - 20}px;width:40px;height:40px;border-radius:50%;border:3px solid rgba(255,220,150,.9);box-shadow:0 0 14px rgba(255,210,140,.7);z-index:40;pointer-events:none`; fx.appendChild(r);
  play(r, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(6)', opacity: 0 }], { duration: 800, easing: 'ease-out' }).then(() => r.remove());
  await wait(300); W.ES.forEach(x => { if (!x.dead && x !== e) { const im = imgOf(x); if (im) play(im, [{ filter: 'none', transform: 'none' }, { filter: 'brightness(1.4)', transform: 'scale(1.05)', offset: .4 }, { filter: 'none', transform: 'none' }], { duration: 500 }); } });
  { const q = R(sceneEl(e)); popAt(q.cx, q.y + 20, 'Command: every attack +' + it.n, 'gold'); } await wait(400); return true;
}
async function captainMarch(e) { lunge(e, 800); await wait(460); hit(); sfx.slash(); await wait(200); return true; }
// the Guardsmen: Halberd, a chop from above
async function guardChop(e) {
  const k = artOf(e), bl = CB.blade[k], p = bl && figPt(e, bl[0], bl[1]); if (!p) return false;
  fig(e, [{ transform: 'none' }, { transform: 'rotate(-3deg) translateY(-1%)', offset: .35 }, { transform: 'rotate(4deg) translateY(2%) scale(1.04)', offset: .6 }, { transform: 'none' }], 800);
  await wait(470); const s = handCenter(); flashAt({ x: s.x, y: s.y - 30 }, 50); hit(); sfx.slash(); await wait(200); return true;
}
// Leviathan: Crush rises and slams down in spray; Tide sends a wave across the floor; Swallow sinks and rises again
async function leviathanCrush(e) {
  const m = figPt(e, ...CB.mouth); fig(e, [{ transform: 'none' }, { transform: 'translateY(-4%) scale(1.04)', offset: .45 }, { transform: 'translateY(2%) scale(1.08)', offset: .62 }, { transform: 'none' }], 900);
  await wait(560); sfx.seaWave(); const b = drawBox(e); if (b) burst({ x: b.x + b.w / 2, y: b.y + b.h * .85 }, 26, { spr: CBDROP, s: 12, sp: 220, vy: -160, g: 420, dur: 1100 });
  if (m) flashAt(m, 40); hit('rgba(110,160,190,.85)'); await wait(200); return true;
}
async function leviathanTide(e) {
  sfx.seaWave(); const a = R(app), y0 = a.h * .62;
  fig(e, [{ transform: 'none' }, { transform: 'rotate(-2deg) translateX(-1%)', offset: .4 }, { transform: 'none' }], 900);
  await fxCanvas(900, (c, t) => { const x = -a.w * .4 + t * a.w * 1.6; const g = c.createLinearGradient(x - 160, 0, x + 40, 0); g.addColorStop(0, 'rgba(60,110,130,0)'); g.addColorStop(.7, 'rgba(110,170,190,.55)'); g.addColorStop(1, 'rgba(235,245,250,.85)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 200, a.h); for (let k = 0; k <= 12; k++) { const xx = x - 200 + k * 20; c.lineTo(xx, y0 - Math.sin(k / 12 * Math.PI) * 60 - Math.sin(t * 20 + k) * 6); } c.lineTo(x + 40, a.h); c.fill(); return t < 1; }, { z: 37 });
  hit('rgba(110,160,190,.85)'); return true;
}
async function leviathanSwallow(e, it) {
  sfx.guard && sfx.guard(); await fig(e, [{ transform: 'none' }, { transform: 'translateY(7%) scale(.96)', offset: .45 }, { transform: 'translateY(7%) scale(.96)', offset: .6 }, { transform: 'none' }], 1000);
  const b = drawBox(e); if (b) burst({ x: b.x + b.w / 2, y: b.y + b.h * .8 }, 14, { spr: CBDROP, s: 10, sp: 120, vy: -90, g: 300, dur: 900 }); const q = R(sceneEl(e)); popAt(q.cx, q.y + q.h * .4, '+' + it.n + ' Guard', 'green'); return true;
}
// the Thirty Years' War: Siege and Ravage, the torch flares and embers fall; Muster, the banner sways to a drum; Plunder, gold flies to his arm
async function warTorch(e) {
  const t = figPt(e, ...CB.torch); if (!t) return false; sfx.fire && sfx.fire(); sfx.boom();
  fig(e, [{ transform: 'none' }, { transform: 'translateY(-1%) rotate(-1.5deg)', offset: .4 }, { transform: 'translateY(1.5%) scale(1.05)', offset: .62 }, { transform: 'none' }], 900);
  burst(t, 26, { spr: EMBER, s: 16, sp: 120, vy: -60, g: 120, dur: 1300, add: 1 }); flashAt(t, 60);
  await wait(560); hit(); await wait(200); return true;
}
async function warMuster(e, it) {
  sfx.thud(); later(180, sfx.thud); later(360, sfx.thud);
  await fig(e, [{ transform: 'none' }, { transform: 'rotate(1.5deg)', offset: .25 }, { transform: 'rotate(-1.5deg)', offset: .6 }, { transform: 'none' }], 1000);
  const q = R(sceneEl(e)); popAt(q.cx, q.y + q.h * .4, '+' + it.n + ' Guard', 'green'); return true;
}
async function warPlunder(e) {
  const to = figPt(e, ...CB.arm), from = document.querySelector('#curios .cur, .curio, #top .cur') || document.getElementById('top'); if (!to || !from) return false; const f = R(from);
  sfx.coin && sfx.coin(); fig(e, [{ transform: 'none' }, { transform: 'rotate(-2deg) scale(1.03)', offset: .5 }, { transform: 'none' }], 900);
  await fxCanvas(800, (c, t) => { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const u = Math.max(0, Math.min(1, t * 1.3 - i * .05)); if (!u || u >= 1) continue; const x = f.cx + (to.x - f.cx) * u, y = f.cy + (to.y - f.cy) * u - Math.sin(u * Math.PI) * 60; c.globalAlpha = 1 - u * .3; c.drawImage(SPARK(), x - 8, y - 8, 16, 16); } return t < 1; });
  flashAt(to, 30); return true;
}
async function sigCabinet(e, it) {
  const a = artOf(e), l = it.l;
  if (a === 'musketeer' || a === 'musketeer2') { if (l === 'Volley') return musketVolley(e); if (l === 'Load') return musketLoad(e); return false; }
  if (a === 'vanitas') return l === 'Wither' ? vanitasWither(e) : l === 'Touch' ? vanitasTouch(e) : false;
  if (a === 'cardsharp') return l === 'Cheat' ? cardsharpCheat(e) : l === 'Stab' ? cardsharpStab(e) : false;
  if (a === 'inquisitor') return l === 'Sentence' ? inquisitorSentence(e) : false;
  if (a === 'captain') return l === 'Command' ? captainCommand(e, it) : l === 'March' ? captainMarch(e) : false;
  if (a === 'guardsman' || a === 'guardsman2') return l === 'Halberd' ? guardChop(e) : false;
  if (a === 'leviathan') return l === 'Crush' ? leviathanCrush(e) : l === 'Tide' ? leviathanTide(e) : l === 'Swallow' ? leviathanSwallow(e, it) : false;
  if (a === 'war') return (l === 'Siege' || l === 'Ravage') ? warTorch(e) : l === 'Plunder' ? warPlunder(e) : l === 'Muster' ? warMuster(e, it) : false;
  return false;
}
// ambient life in the guardroom: a moth crosses the beam now and then (style frame), dust drifts in the light
let MOTH_T = 0;
function cabinetAmbient() {
  if (!sigOn() || !W.S || W.S.act !== 'cabinet' || W.S.over || document.hidden) return;
  const b = document.getElementById('cbBeam'); if (!b) return; const r = R(b);
  if (Math.random() < .35) { const m = document.createElement('img'); m.src = 'art/img/cb-moth.webp'; m.alt = ''; m.style.cssText = `position:absolute;width:22px;left:${r.x + r.w * .5}px;top:${r.y + r.h * .35}px;z-index:36;pointer-events:none;opacity:.9`; fx.appendChild(m);
    const dx = (Math.random() - .5) * 160, dy = -40 - Math.random() * 60;
    play(m, [{ transform: 'translate(0,0) rotate(0) scale(.6)', opacity: 0 }, { transform: `translate(${dx * .3}px,${dy * .2}px) rotate(20deg) scale(1)`, opacity: .9, offset: .2 }, { transform: `translate(${dx * .6}px,${dy * .7}px) rotate(-15deg) scaleX(.6)`, opacity: .9, offset: .5 }, { transform: `translate(${dx * .9}px,${dy * .5}px) rotate(25deg) scaleX(1)`, opacity: .9, offset: .8 }, { transform: `translate(${dx}px,${dy}px) rotate(0) scale(.6)`, opacity: 0 }], { duration: 4200, easing: 'ease-in-out' }).then(() => m.remove()); }
  const ps = Array.from({ length: 10 }, () => ({ x: r.x + r.w * (.3 + Math.random() * .4), y: r.y + r.h * (.2 + Math.random() * .6), vx: (Math.random() - .5) * 6, vy: -3 - Math.random() * 5 }));
  fxCanvas(5000, (c, t, dt) => { c.globalCompositeOperation = 'lighter'; for (const q of ps) { q.x += q.vx * dt; q.y += q.vy * dt; c.globalAlpha = Math.sin(t * Math.PI) * .5; c.drawImage(SPARK(), q.x - 3, q.y - 3, 6, 6); } return t < 1; }, { z: 35 });
}
setInterval(() => { try { cabinetAmbient(); } catch (e) { } }, 7000);

async function sigAttack(e, it) {
  if (!sigOn()) return false; const a = artOf(e);
  if (W.S && W.S.act === 'cabinet') return sigCabinet(e, it);
  if (a === 'bonfire' && it.l === 'Blaze') return bonfireBlaze(e);
  if (a === 'dragon' && it.l === 'Fire Breath') return dragonBreath(e, it);
  if ((a === 'landsknecht' || a === 'landsknecht2') && it.l === 'Pike') return pikeThrust(e);
  if (a === 'censor' && it.l === 'Strike Out') return censorStrike(e);
  if (a === 'prince' && it.l === 'Blade') return princeBlade(e);
  if (a === 'rival' && it.l === 'Critique') return rivalCritique(e);
  if (a === 'rival' && it.l === 'Imitate') return rivalImitate(e, it);
  if ((a === 'viking' || a === 'viking2') && (it.l === 'Axe' || it.l === 'Sword')) return vikingSwing(e);
  if ((a === 'snail' || a === 'snail2') && it.l === 'Crawl') return snailCrawl(e);
  if (a === 'bookworm' && it.l === 'Bite') return wormBite(e);
  if (a === 'plague' && it.l === 'Pestilence') return plaguePestilence(e);
  return false;
}
async function sigAct(e, it) {
  if (!sigOn()) return false; const a = artOf(e);
  if (W.S && W.S.act === 'cabinet') return sigCabinet(e, it);
  if (a === 'dragon' && it.k === 'esc') return dragonRoar(e, it);
  if ((a === 'landsknecht' || a === 'landsknecht2') && it.k === 'heal') return lkDrink(e);
  if (a === 'basilisk' && it.k === 'dawn') return basiliskGaze(e, it);
  if (a === 'poisoner' && it.k === 'cup') return poisonerCup(e);
  if (a === 'rival' && it.k === 'guard' && it.l === 'Imitate') return rivalImitate(e, it);
  if ((a === 'viking' || a === 'viking2') && it.k === 'pilfer') return vikingRaid(e);
  if ((a === 'snail' || a === 'snail2') && it.k === 'guard') return snailWithdraw(e, it);
  return false;
}
window.__sig = { sigAttack, sigAct, sigCabinet, inquisitorDraw, CB, princeLieHint, DRAGON, CENSOR, BASILISK, LK2, PRINCE, POISONER, RIVAL, VIKING, SNAIL, BOOKWORM, PLAGUE };
