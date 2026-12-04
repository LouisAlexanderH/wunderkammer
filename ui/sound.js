// Sound: the audio context and its buses, the synthesized effects' voice (noise, tone), sampled effects,
// music and ambience with fades between screens. Classic script, loaded before ui/app.js (same page scope).
// Files live in audio/ and load only when needed: effects at the first tap, a piece of music when its screen needs it.
// Any missing or undecodable file is skipped: effects fall back to the synthesized sounds in ui/app.js, music stays silent.

const SND_DIR = 'audio/';
// music and ambience: file, loop crossfade in seconds, level inside the music bus.
// Each music file was cut on beats so that its point (duration - xf) and its start fall on the same beat:
// the second element starts there and the two crossfade in time. Cuts and loudness: CHANGELOG v3.9.
const SND_TRACKS = {
  map: { src: 'music-map.mp4', xf: 3.065, lvl: 1 },
  fight: { src: 'music-fight.mp4', xf: 2.926, lvl: .8 },
  plague: { src: 'music-plague.mp4', xf: 5, lvl: .85 },
  amb: { src: 'amb-scriptorium.mp4', xf: 3, lvl: .8, amb: 1 },
  // Act II, the Workshop (v5.1): Florence map, Workshop fights, the Bonfire, the workshop ambience. Cuts: tools/audio/s2-audio.py.txt
  wsmap: { src: 'music-ws-map.mp4', xf: 2.763, lvl: 1 },
  // Workshop fights in three stages (v5.3, Louis): the same loop at 70%, 85% and 100% tempo, each its own file (SND_STAGES)
  wsfight1: { src: 'music-ws-fight-s1.mp4', xf: 4.18, lvl: .7 },
  wsfight2: { src: 'music-ws-fight2.mp4', xf: 3.442, lvl: .78 },
  wsfight3: { src: 'music-ws-fight.mp4', xf: 2.926, lvl: .85 },
  bonfire: { src: 'music-bonfire.mp4', xf: 2.786, lvl: .85 },
  ambws: { src: 'amb-workshop.mp4', xf: 3, lvl: .8, amb: 1 },
  // Act III, the Cabinet (v5.8): a Dutch consort pavan for the map, stile concitato fights in three stages, the War's processional,
  // a guardroom at night. Cuts: tools/audio/s3-audio.py.txt
  cbmap: { src: 'music-cb-map.mp4', xf: 4.063, lvl: 1 },
  cbfight1: { src: 'music-cb-fight-s1.mp4', xf: 4.91, lvl: .7 },
  cbfight2: { src: 'music-cb-fight2.mp4', xf: 4.044, lvl: .78 },
  cbfight3: { src: 'music-cb-fight.mp4', xf: 3.437, lvl: .85 },
  cbwar: { src: 'music-cb-war.mp4', xf: 4.017, lvl: .85 },
  ambcb: { src: 'amb-cabinet.mp4', xf: 3, lvl: .8, amb: 1 },
};
// a scene piece in stages: the tracks, their tempo against the original, and when each stage after the first begins
// (turn reached or Vitality share at or below); a fight only steps up, one stage at a time (sndStageUp)
const SND_STAGES = {
  wsfight: { tracks: ['wsfight1', 'wsfight2', 'wsfight3'], tempo: [.7, .85, 1], at: [null, { turn: 4, hp: .6 }, { turn: 7, hp: .3 }] },
  cbfight: { tracks: ['cbfight1', 'cbfight2', 'cbfight3'], tempo: [.7, .85, 1], at: [null, { turn: 4, hp: .6 }, { turn: 7, hp: .3 }] },
};
// what plays where: a piece of music and the ambience under it, if any
const SND_SCENES = {
  // home: the room is 17th century, so it gets the Cabinet's consort pavan, without the guardroom's rain (v5.15)
  home: { m: 'cbmap' }, map: { m: 'map', a: 'amb' }, fight: { m: 'fight' }, plague: { m: 'plague' },
  wsmap: { m: 'wsmap', a: 'ambws' }, wsfight: { m: 'wsfight' }, bonfire: { m: 'bonfire' },
  cbmap: { m: 'cbmap', a: 'ambcb' }, cbfight: { m: 'cbfight' }, cbwar: { m: 'cbwar' }, off: {},
};
// sampled effects: file and level inside the effects bus
// (files are normalised to the same loudness; lvl sets them against the synthesized sounds, which keep their old levels)
const SND_FX = {
  page: { src: 'fx-page.mp3', lvl: .25 }, quill: { src: 'fx-quill.mp3', lvl: .4 }, tear: { src: 'fx-tear.mp3', lvl: .56 },
  gold: { src: 'fx-gold.mp3', lvl: .25 }, seal: { src: 'fx-seal.mp3', lvl: .4 }, bell: { src: 'fx-bell.mp3', lvl: .5 },
  toll: { src: 'fx-toll.mp3', lvl: .7 }, chain: { src: 'fx-chain.mp3', lvl: .4 },
  fire: { src: 'fx-fire.mp3', lvl: .55 }, cannon: { src: 'fx-cannon.mp3', lvl: .6 },
  musket: { src: 'fx-musket.mp3', lvl: .55 }, wave: { src: 'fx-wave.mp3', lvl: .55 },
};

const sndGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const sndSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };

let ac = null, muted = sndGet('wk-muted', false);
const SND = {
  vol: { music: sndGet('wk-vol-music', .7), sfx: sndGet('wk-vol-sfx', 1) },
  bus: null, buf: {}, last: {}, tracks: {}, want: 'off', cur: null, loading: false,
  off: !!window.__wkTurbo,
};

function sndBus() {
  if (SND.bus || !ac) return SND.bus;
  const out = ac.createGain(); out.connect(ac.destination);
  const music = ac.createGain(), sfx = ac.createGain();
  music.connect(out); sfx.connect(out);
  SND.bus = { out, music, sfx }; sndLevels();
  return SND.bus;
}
function sndLevels() {
  if (!SND.bus) return; const t = ac.currentTime;
  SND.bus.music.gain.setTargetAtTime(muted ? 0 : SND.vol.music * SND.vol.music, t, .08);
  SND.bus.sfx.gain.setTargetAtTime(muted ? 0 : SND.vol.sfx * SND.vol.sfx, t, .05);
}

// called on every tap: makes or resumes the context, loads the effects once, starts what the screen wants
function audio() {
  if (SND.off) return;
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { } // iOS 17+: play even with the ringer switch on silent (v5.9.1)
  sndBus(); sndLoadFx(); sndApply();
}

/* ---------- synthesized voice (the fallback effects use these) ---------- */
function noise(dur, type, freq, gain) {
  if (!ac || muted) return; gain *= .5; freq *= rnd(.9, 1.1);
  const b = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  const g = ac.createGain(), t = ac.currentTime; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(sndBus().sfx); s.start(t); s.stop(t + dur);
}
function tone(f1, f2, dur, gain, type) {
  if (!ac || muted) return; gain *= .45; const k = rnd(.95, 1.05); f1 *= k; f2 *= k;
  const o = ac.createOscillator(); o.type = type || 'sine'; const g = ac.createGain(), t = ac.currentTime;
  o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(sndBus().sfx); o.start(t); o.stop(t + dur);
}

/* ---------- sampled effects ---------- */
function sndLoadFx() {
  if (SND.loading || !ac) return; SND.loading = true;
  for (const [k, f] of Object.entries(SND_FX)) {
    fetch(SND_DIR + f.src).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(a => new Promise((res, rej) => ac.decodeAudioData(a, res, rej))).then(b => { SND.buf[k] = b; }).catch(() => { });
  }
}
// plays a sample; false when it is not loaded (the caller then plays its synthesized sound)
// o.g: level 0..1, o.rate: fixed playback rate (default a small random spread), o.gap: seconds before the same sample may start again
SND.fx = function (k, o) {
  o = o || {}; if (SND.off) return true; if (!ac || muted) return true; const b = SND.buf[k]; if (!b) return false;
  const t = ac.currentTime; if (t - (SND.last[k] || -9) < (o.gap ?? .045)) return true; SND.last[k] = t;
  const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = o.rate || rnd(.95, 1.05);
  const g = ac.createGain(); g.gain.value = (o.g ?? 1) * SND_FX[k].lvl;
  s.connect(g).connect(sndBus().sfx); s.start(t + (o.at || 0)); return true;
};

/* ---------- music and ambience ---------- */
// one looping file: two <audio> elements take turns, crossfading over xf seconds at the loop point,
// so the loop never depends on gapless decoding. The track's own gain does the fades between screens.
function sndTrack(k) {
  if (SND.tracks[k]) return SND.tracks[k];
  const def = SND_TRACKS[k], T = { k, def, els: [], i: 0, g: null, on: false, swapAt: 0, ok: true };
  for (let j = 0; j < 2; j++) {
    const el = new Audio(); el.preload = j ? 'none' : 'auto'; el.src = SND_DIR + def.src;
    el.addEventListener('error', () => { T.ok = false; });
    T.els.push({ el, g: null, src: null });
  }
  SND.tracks[k] = T; return T;
}
function sndWire(T) {
  if (T.g || !ac) return; T.g = ac.createGain(); T.g.gain.value = 0; T.g.connect(sndBus().music);
  for (const x of T.els) { try { x.src = ac.createMediaElementSource(x.el); x.g = ac.createGain(); x.g.gain.value = 0; x.src.connect(x.g).connect(T.g); } catch (e) { T.ok = false; } }
  T.els[0].g && (T.els[0].g.gain.value = 1);
}
// playback rate (the stage step-up's accelerando); the browser keeps the pitch
function sndRate(T, r) { T.rate = r; for (const x of T.els) { const el = x.el; el.preservesPitch = el.webkitPreservesPitch = el.mozPreservesPitch = true; el.playbackRate = r; } }
function sndStart(T, fade) {
  if (!T.ok) return; sndWire(T); if (!T.g) return; const t = ac.currentTime, x = T.els[T.i];
  T.on = true; T.g.gain.cancelScheduledValues(t); T.g.gain.setValueAtTime(T.g.gain.value, t); T.g.gain.linearRampToValueAtTime(T.def.lvl, t + fade);
  T.els.forEach((y, j) => { if (y.g && (j === T.i) !== (y.g.gain.value > .5) && !(j !== T.i && !y.el.paused)) { y.g.gain.cancelScheduledValues(t); y.g.gain.setValueAtTime(j === T.i ? 1 : 0, t); } });
  if (x.el.paused) x.el.play().catch(() => { });
}
function sndStop(T, fade) {
  clearTimeout(T.sched); T.sched = 0;
  if (!T.g) { T.on = false; return; } const t = ac.currentTime; T.on = false;
  T.g.gain.cancelScheduledValues(t); T.g.gain.setValueAtTime(T.g.gain.value, t); T.g.gain.linearRampToValueAtTime(0, t + fade);
  clearTimeout(T.pauseT); T.pauseT = setTimeout(() => { if (!T.on) T.els.forEach(x => x.el.pause()); }, fade * 1000 + 80);
}
// the loop watch: a second before the loop point it readies the other element, then starts it on the point and crossfades
// back to the start; a host that does not answer range requests cannot seek, so the file is reloaded (from the cache)
function sndRewind(el) { el.pause(); try { el.currentTime = 0; } catch (e) { } if (el.currentTime > .5) el.load(); }
function sndSwap(T) {
  T.sched = 0; if (!T.on || !T.g) return;
  const a = T.els[T.i], b = T.els[1 - T.i], t = ac.currentTime, xfM = Math.min(T.def.xf, Math.max(.3, (a.el.duration || 0) - a.el.currentTime)), xf = xfM / (a.el.playbackRate || 1);
  b.el.playbackRate = a.el.playbackRate || 1; b.el.play().catch(() => { });
  // v5.8.1: the crossfade itself (it was lost in v5.3, so the second copy played at gain 0: a loop's worth of silence after every loop point)
  if (a.g && b.g) { a.g.gain.cancelScheduledValues(t); a.g.gain.setValueAtTime(a.g.gain.value, t); a.g.gain.linearRampToValueAtTime(0, t + xf);
    b.g.gain.cancelScheduledValues(t); b.g.gain.setValueAtTime(0, t); b.g.gain.linearRampToValueAtTime(1, t + xf); }
  setTimeout(() => sndRewind(a.el), xf * 1000 + 150);
  T.i = 1 - T.i; T.swapAt = performance.now() + xf * 1000 + 500;
}
function sndTick() {
  if (!ac) return;
  for (const T of Object.values(SND.tracks)) {
    if (!T.on || !T.g || T.sched) continue; const a = T.els[T.i], el = a.el, d = el.duration;
    if (!d || !isFinite(d) || el.paused || performance.now() < T.swapAt) continue;
    const lead = d - T.def.xf - el.currentTime;
    if (lead < 1.2) { const b = T.els[1 - T.i]; b.el.preload = 'auto'; if (b.el.currentTime) sndRewind(b.el); }
    if (lead <= 0) sndSwap(T);
    else if (lead < .45) T.sched = setTimeout(() => sndSwap(T), lead * 1000 / (el.playbackRate || 1));
  }
}
setInterval(sndTick, 150);

/* ---------- stages ---------- */
// the stage the running fight asks for: turn reached or Vitality share low enough; -1 outside a running fight
function sndStageFor(st) {
  const W = window.W, S = W && W.S, P = W && W.P; if (!S || S.over || !P || !P.max) return -1;
  let k = 0; st.at.forEach((a, i) => { if (a && ((S.turn || 0) >= a.turn || P.hp / P.max <= a.hp)) k = i; }); return k;
}
// one stage up: the playing piece speeds up to the next tempo over 1.6 s (an accelerando), then the next file takes over
// at the same place in the music (its time = old time x old tempo / new tempo) with a short crossfade. A host that cannot seek
// starts the new file from its beginning instead. The stage after that is loaded meanwhile.
function sndStageUp(st, k) {
  const O = SND.tracks[st.tracks[SND.stage]], N = sndTrack(st.tracks[k]), want = SND.want, ratio = st.tempo[k] / st.tempo[SND.stage];
  if (!O || !O.on || !N.ok) { SND.stage = k; sndApply(); return; }
  SND.stageBusy = true; sndWire(N); const t0 = performance.now(), D = 1600;
  const step = () => {
    if (SND.want !== want || !O.on) { sndRate(O, 1); SND.stageBusy = false; return; }
    const u = Math.min(1, (performance.now() - t0) / D); sndRate(O, 1 + (ratio - 1) * u * u * (3 - 2 * u));
    if (u < 1) { setTimeout(step, 90); return; }
    const a = O.els[O.i].el, b = N.els[N.i].el; b.playbackRate = 1;
    try { b.currentTime = Math.max(0, a.currentTime * st.tempo[SND.stage] / st.tempo[k]); } catch (e) { }
    SND.stage = k; SND.cur = N.k; sndStart(N, .35); sndStop(O, .35);
    setTimeout(() => { sndRate(O, 1); SND.stageBusy = false; if (st.tracks[k + 1]) SND.warm(st.tracks[k + 1]); }, 500);
  };
  step();
}
setInterval(() => {
  try {
    const st = SND_STAGES[(SND_SCENES[SND.want] || {}).m]; if (!ac || !st || SND.stageBusy || muted || document.hidden) return;
    const k = sndStageFor(st); if (k > (SND.stage || 0)) sndStageUp(st, (SND.stage || 0) + 1);
  } catch (e) { SND.stageBusy = false; console.warn('sound stage', e); }
}, 400);

// what the screen wants: 'home', 'map', 'fight', 'plague', 'wsmap', 'wsfight' (in stages), 'bonfire' or 'off'
// fresh: a new fight (stages start again from the first even if the scene stays the same)
// sound must never stop the game: every entry point the screens call catches its own errors (v5.3.1)
SND.scene = function (name, fresh) {
  try {
    name = SND_SCENES[name] ? name : 'off'; if (name !== SND.want || fresh) SND.stage = 0;
    SND.want = name; sndApply();
    // the next stage loads a little later, so it does not compete with the fight's art
    const st = SND_STAGES[(SND_SCENES[name] || {}).m]; clearTimeout(SND.warmT); if (st) SND.warmT = setTimeout(() => SND.want === name && SND.warm(st.tracks[1]), 6000);
  } catch (e) { console.warn('sound scene', e); }
};
function sndApply() { try { sndApply0(); } catch (e) { console.warn('sound apply', e); } }
function sndApply0() {
  if (!ac || SND.off || document.hidden) return;
  const sc = muted ? {} : SND_SCENES[SND.want] || {}, st = SND_STAGES[sc.m], wantM = st ? st.tracks[SND.stage || 0] : sc.m || null, wantA = sc.a || null;
  for (const k of Object.keys(SND_TRACKS)) {
    const on = k === wantM || k === wantA, T = SND.tracks[k], amb = !!SND_TRACKS[k].amb;
    if (on && !(T && T.on)) sndStart(sndTrack(k), amb ? 2.5 : (SND.cur ? 1.6 : 2.2));
    else if (!on && T && T.on) sndStop(T, amb ? 1.5 : 1.2);
  }
  SND.cur = wantM;
}
// warms a piece the next screen may need (the map warms its act's fight music, a reachable Guardian the Guardian's)
SND.warm = function (k) { try { if (SND_STAGES[k]) k = SND_STAGES[k].tracks[0]; if (SND.off || muted || !SND_TRACKS[k]) return; sndTrack(k); } catch (e) { console.warn('sound warm', e); } };

/* ---------- settings ---------- */
function setMuted(m) { muted = !!m; sndSet('wk-muted', muted); audio(); if (ac) { sndLevels(); sndApply(); } }
SND.setVol = function (kind, v) { SND.vol[kind] = Math.max(0, Math.min(1, v)); sndSet('wk-vol-' + kind, SND.vol[kind]); if (ac) sndLevels(); };

// the phone locks or the tab hides: everything pauses; it comes back where it was
document.addEventListener('visibilitychange', () => {
  if (!ac) return;
  if (document.hidden) { for (const T of Object.values(SND.tracks)) T.els.forEach(x => x.el.pause()); ac.suspend().catch(() => { }); }
  else { ac.resume().catch(() => { }); for (const T of Object.values(SND.tracks)) if (T.on && T.g) T.els[T.i].el.play().catch(() => { }); sndApply(); }
});
