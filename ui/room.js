// The Wunderkammer room (P5; decisions U3 to U9; project docs claude/wunderkammer-navigation.md and claude/art-*.md): the home screen.
// Four painted walls around the player. Drag sideways to turn the head (a WebGL view while turning, the page at rest), tap a
// piece to read its museum label. The menu lives on the front wall as tags and steps aside while you look around or read.
// Places earned on a journey (content/collection.js, engine/collection.js) are revealed one by one when you come home.
// Ported from the style frame v6.1. Classic script loaded before ui/app.js: the game's globals (W, sheet, toast, deckScreen, ...)
// are used inside functions only.
const ROOM = (() => {
  const RW = 1024, RH = 1824, IMG = 'art/img/room/';
  // per wall: base painting, area prefix, window beams (four corners x, y and strength), candles, places [x, y, w, h, box x0, y0, x1, y1]
  const LAYOUT = {
    front:{base:"base.webp",pre:"a-",beams:[[40,170,135,210,860,1520,250,1560,1],[40,560,130,620,520,1400,220,1430,0.5]],candles:[[971,1414]],
     A:{mp1:[158,250,264,328,176,268,404,560],
      mp2:[410,250,280,328,428,284,672,560],
      mp3:[674,250,288,328,692,268,944,560],
      chandelier:[312,0,416,338,330,0,710,268],
      saliera:[312,600,262,180,330,618,556,762],
      mercury:[538,580,242,238,556,598,762,800],
      coins:[308,744,266,274,326,762,556,1000],
      pieta:[538,782,242,240,556,800,762,1004],
      melencolia:[312,986,468,226,330,1004,762,1194],
      nightwatch:[770,560,254,474,788,578,1012,1016],
      chest:[766,992,258,428,784,1010,1024,1402],
      tondo:[90,838,310,582,108,856,382,1402]}},
    nat:{base:"nbase.webp",pre:"n-",beams:[[1010,170,920,215,230,1540,860,1580,1],[984,560,894,620,504,1400,804,1430,0.5]],candles:[],
     A:{grotto:[264,298,496,936,282,316,742,1216],
      crocodile:[182,0,696,318,200,0,860,300],
      rhino:[10,310,286,250,28,328,278,542],
      turf:[4,538,296,262,22,556,282,782],
      lapis:[4,774,296,280,22,792,282,1036],
      dodo:[0,1024,300,340,14,1042,282,1346],
      hare:[732,310,248,270,750,328,962,562],
      insects:[732,550,248,290,750,568,962,822],
      coco:[738,810,234,262,756,828,954,1054],
      tulips:[730,1058,294,306,748,1076,1022,1346]}},
    sci:{base:"sbase.webp",pre:"s-",beams:[[10,200,95,240,760,1560,170,1600,1],[10,600,85,650,480,1420,150,1450,0.5]],candles:[],
     A:{ambassadors:[298,318,440,546,316,336,720,846],
      armillary:[278,848,474,654,296,866,734,1484],
      vitruvian:[26,298,282,268,44,316,290,548],
      telescopes:[26,530,282,264,44,548,290,776],
      bible:[26,758,282,270,44,776,290,1010],
      kepler:[18,992,296,370,36,1010,296,1344],
      dialogue:[716,298,306,276,734,316,1004,556],
      pascal:[716,538,306,244,734,556,1004,764],
      vesalius:[716,746,306,322,734,764,1004,1050],
      camera:[716,1032,306,322,734,1050,1004,1336]}},
    mir:{base:"mbase.webp",pre:"m-",beams:[[1010,170,920,215,230,1540,860,1580,0.85],[984,560,894,620,504,1400,804,1430,0.45]],candles:[[496,124],[409,147],[595,148],[620,184],[399,182],[458,188],[122,207],[905,207]],
     A:{vertumnus:[298,312,428,546,316,330,708,840],
      galleon:[278,828,468,680,296,846,728,1490],
      monk:[26,288,282,286,44,306,290,556],
      bezoar:[26,538,282,262,44,556,290,782],
      plague:[26,764,282,268,44,782,290,1014],
      griffin:[18,996,296,366,36,1014,296,1344],
      cheat:[716,288,308,286,734,306,1006,556],
      alchemist:[716,538,308,306,734,556,1006,826],
      mandrake:[716,808,308,282,734,826,1006,1072],
      mirror:[716,1054,308,308,734,1072,1006,1344]}}
  };
  const TAGS = [{ id: 'tagMap', big: 1, x: 23, y: 84.6 }, { id: 'tagDeck', x: 62, y: 88.2 }, { id: 'tagDealer', x: 88, y: 74.4 }];
  // decor from the dealer (v5.15, U13): the wall, the layer's left, top and width (height from the picture), the tap box,
  // and the label of its empty spot. Hits of places lie above decor hits, so a piece in front never hides a place's tap.
  const DECOR_AT = {
    cat: { wall: 'front', x: 10, y: 1092, w: 180, hit: [10, 1112, 190, 1232],nozoom:1,
      empty: "A spot by the window, where something could curl up in the sun." },
    tulipvase: { wall: 'front', x: 10, y: 962, w: 88, hit: [10, 962, 98, 1074],
      empty: "The sill by the window, bare and sunny." },
    parrot: { wall: 'nat', x: -69, y: 1320, w: 306, hit: [70, 1320, 230, 1790],
      empty: "An empty corner by the wainscot. Something with feathers would like it here." },
    lectern: { wall: 'nat', x: 676, y: 1340, w: 343, hit: [791, 1340, 1018, 1795],
      empty: "A free spot in the light, made for reading." },
    globe: { wall: 'sci', x: 637, y: 1415, w: 347, hit: [716, 1415, 984, 1795],
      empty: "A free spot on the floor, about the size of the world." },
    greyhound: { wall: 'front', x: 441, y: 1278, w: 298, hit: [441, 1278, 739, 1468],
      empty: "A warm patch of floor by the cabinet, just right for a long sleep." },
    armour: { wall: 'mir', x: 662, y: 1325, w: 330, hit: [770, 1325, 990, 1795],
      empty: "A free spot by the wall, the height of a standing man." }
  };
  const decorOn = id => byId('r-' + id).classList.contains('on');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pc = (v, d) => (100 * v / d) + '%';
  const byId = id => document.getElementById(id);
  const later = ms => new Promise(r => setTimeout(r, ms));
  const loaded = i => i.complete && i.naturalWidth > 0;
  let root, stage, cvs, gl = null, GLS = null, WALLS = [], RING = [], NAMES = [], WF = null, AREA = {};
  let built = false, shown = false, opened = false, cur = 0, yaw = 0, busy = false, moved = false, inspecting = false, peeked = false;
  let tickOn = false, dlast = 0;

  // ---------- building the room (once, on the first visit) ----------
  function build() {
    built = true;
    const COL = CONTENT.COLLECTION;
    WALLS = COL.walls.map((cw, i) => { const L = LAYOUT[cw.id], A = {};
      for (const k of cw.areas) { const v = L.A[k]; A[k] = { x: v[0], y: v[1], w: v[2], h: v[3], box: v.slice(4, 8) }; AREA[k] = i; }
      return { id: cw.id, name: cw.name, ring: i, base: IMG + L.base, pre: L.pre, beams: L.beams, candles: L.candles, order: cw.areas, A, on: new Set(), dirty: true }; });
    RING = WALLS.slice(0, 4); NAMES = RING.map(w => w.name); WF = WALLS[0];
    root = document.createElement('div'); root.id = 'room'; root.className = 'room-root';
    root.innerHTML = `<img class="rbg" alt=""><div class="rstage"><div class="rwalls"></div><canvas class="rgl"></canvas><div class="rspot"></div></div>
      <div class="rtitle"><b></b><span></span></div>
      <div class="rpurse fade" style="--d:.28s"></div>
      <button class="rcodex fade" style="--d:.32s" aria-label="Codex">${icn('book', 21)}</button>
      <button class="rkey fade" style="--d:.36s" aria-label="Settings"><svg width="21" height="21" viewBox="-12 -12 24 24" aria-hidden="true"><circle cx="-4" cy="-4" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M0 0l9 9M5 5l2.5-2.5M7.5 7.5l2-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
      <button class="rhint l" aria-label="Turn left">‹<small></small></button><button class="rhint r" aria-label="Turn right">›<small></small></button>
      <div class="rlabel" role="dialog"><button class="x" aria-label="Close">×</button><span class="nw"></span><h2></h2><div class="o"></div><p></p><div class="e"></div></div>
      <div class="ropen"><i>Opening the cabinet</i></div>`;
    byId('app').appendChild(root); root.querySelector('.rbg').src = WALLS[0].base;
    { const bc = byId('bootCover'); if (bc) bc.remove(); }   // the room's own opening screen takes over from the page's cover
    stage = root.querySelector('.rstage'); cvs = root.querySelector('.rgl');
    const wallsEl = root.querySelector('.rwalls');
    WALLS.forEach(w => {
      const wall = document.createElement('div'); wall.className = 'rwall'; w.el = wall;
      const room = document.createElement('div'); room.className = 'rroom'; w.room = room;
      room.innerHTML = `<img class="l base" src="${w.base}" alt=""><div class="areas"></div>`; w.baseImg = room.querySelector('img.base');
      const areas = room.querySelector('.areas');
      for (const k of w.order) { const a = w.A[k], im = document.createElement('img'); im.className = 'l area'; im.id = 'r-' + k; im.src = IMG + w.pre + k + '.webp'; im.alt = ''; im.decoding = 'async';
        Object.assign(im.style, { left: pc(a.x, RW), top: pc(a.y, RH), width: pc(a.w, RW), height: pc(a.h, RH) }); areas.appendChild(im); }
      for (const [id, d] of Object.entries(DECOR_AT)) if (d.wall === w.id) { const c = document.createElement('img'); c.className = 'l area decor'; c.id = 'r-' + id; c.src = IMG + id + '.webp'; c.alt = '';
        Object.assign(c.style, { left: pc(d.x, RW), top: pc(d.y, RH), width: pc(d.w, RW) }); room.appendChild(c); }
      const bc = document.createElement('canvas'); bc.className = 'beamc'; bc.width = RW / 8; bc.height = RH / 8; w.beamCv = bc; drawBeam(w); room.appendChild(bc);
      const dust = document.createElement('canvas'); dust.className = 'fx'; room.appendChild(dust); w.dust = dust;
      room.insertAdjacentHTML('beforeend', '<div class="lights"></div>');
      const spark = document.createElement('canvas'); spark.className = 'fx'; room.appendChild(spark); w.spark = spark;
      const hits = document.createElement('div'); room.appendChild(hits);
      const hit = (k, b, cls) => { const h = document.createElement('div'); h.className = 'hit' + (cls || ''); h.dataset.k = k;
        Object.assign(h.style, { left: pc(b[0], RW), top: pc(b[1], RH), width: pc(b[2] - b[0], RW), height: pc(b[3] - b[1], RH) }); hits.appendChild(h); };
      for (const [id, d] of Object.entries(DECOR_AT)) if (d.wall === w.id) hit(id, d.hit, ' decor');
      for (const k of w.order) hit(k, w.A[k].box);
      wall.appendChild(room);
      if (w === WALLS[0]) TAGS.forEach((t, i) => { const d = document.createElement('button'); d.className = 'tag fade' + (t.big ? ' big' : ''); d.id = t.id; d.style.left = t.x + '%'; d.style.top = t.y + '%'; d.style.setProperty('--d', (.05 + i * .09) + 's'); wall.appendChild(d); });
      wallsEl.appendChild(wall);
      w.motes = Array.from({ length: 70 }, () => ({ t: Math.random(), s: Math.random(), v: .00004 + Math.random() * .00008, r: .6 + Math.random() * 1.6, ph: Math.random() * 6.28 }));
      w.cv = document.createElement('canvas'); w.cv.width = RW; w.cv.height = RH;
      for (const [x, y] of w.candles) flame(w, x, y);
    });
    root.classList.add('lit');
    setupGL(); bindInput();
    root.querySelector('.rlabel .x').onclick = e => { e.stopPropagation(); closeInspect(); };
    root.querySelector('.rkey').onclick = () => { if (moved) return; audio(); homeMenu(); };
    root.querySelector('.rcodex').onclick = () => { if (moved) return; audio(); codexSheet(); };
    root.querySelector('.rhint.l').onclick = () => turnTo(cur - 1); root.querySelector('.rhint.r').onclick = () => turnTo(cur + 1);
    byId('tagMap').onclick = () => { if (!moved) { audio(); tagMap(); } };
    byId('tagDeck').onclick = () => { if (!moved) { audio(); sfx.tick && sfx.tick(5); deckScreen(true); } };
    byId('tagDealer').onclick = () => { if (!moved) { audio(); dealerSheet(); } };
    addEventListener('resize', () => { if (shown) layout(); });
    WALLS.forEach(w => w.el.classList.toggle('cur', w.ring === cur));
    // open as soon as the four walls and what hangs on them are here; the turning textures follow while the room rests
    sync();
    const first = [...WALLS.map(w => w.baseImg), ...[...root.querySelectorAll('img.area.on')]];
    Promise.all(first.map(i => i.decode ? i.decode().catch(() => { }) : 0)).then(openRoom);
    setTimeout(openRoom, 9000);   // never keep the door shut on a stalled connection
    Promise.all([...root.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => { }) : 0)).then(() => { if (GLS) freshTextures(); });
  }
  function openRoom() { if (opened) return; opened = true; root.querySelector('.ropen').classList.add('done'); if (shown) { layout(); if (GLS) { sizeGL(); freshTextures(); } arrive(); setTimeout(reveal, 700); }
    if (!store.get('wk-room-seen', false)) { store.set('wk-room-seen', true); setTimeout(() => { if (shown && !covered()) toast('Your Wunderkammer: every journey brings something home'); }, 1200); } }

  // ---------- the window light, candles, dust ----------
  // painted once at an eighth of the size and blurred, so it costs nothing to show and appears at once
  function drawBeam(w) { const c = w.beamCv.getContext('2d', { alpha: false }); c.setTransform(1 / 8, 0, 0, 1 / 8, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, RW, RH); if ('filter' in c) c.filter = 'blur(2.2px)';
    for (const b of w.beams) { const g = c.createLinearGradient(b[0], b[1], (b[4] + b[6]) / 2, (b[5] + b[7]) / 2), op = b[8];
      g.addColorStop(0, `rgba(255,241,200,${.55 * op})`); g.addColorStop(.55, `rgba(255,216,144,${.22 * op})`); g.addColorStop(1, 'rgba(255,204,128,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[2], b[3]); c.lineTo(b[4], b[5]); c.lineTo(b[6], b[7]); c.closePath(); c.fill(); } }
  const BR = .735;   // the light breathes slowly around BR
  let breath0 = performance.now(), settleT = 0;
  const breath = t => BR + .115 * Math.sin((t - breath0) / 9000 * 2 * Math.PI);
  function flame(w, x, y) { const L = w.room.querySelector('.lights');
    const g = document.createElement('div'); g.className = 'glow'; g.style.left = pc(x, RW); g.style.top = pc(y, RH);
    const f = document.createElement('div'); f.className = 'flame'; f.style.left = pc(x, RW); f.style.top = pc(y, RH); f.style.animationDelay = (-Math.random() * 2) + 's'; L.append(g, f); }
  function sizeCanvas(c) { const r = c.getBoundingClientRect(), d = devicePixelRatio || 1; c.width = r.width * d; c.height = r.height * d; return d; }
  function beamPt(b, t, s) { const L = [b[0] + (b[6] - b[0]) * t, b[1] + (b[7] - b[1]) * t], R = [b[2] + (b[4] - b[2]) * t, b[3] + (b[5] - b[3]) * t]; return [L[0] + (R[0] - L[0]) * s, L[1] + (R[1] - L[1]) * s]; }
  const covered = () => byId('sheetOv').classList.contains('on') || byId('zoom').classList.contains('on');
  function tick(now) {
    if (!shown) { tickOn = false; return; }
    const dt = Math.min(50, now - (dlast || now)); dlast = now; const w = RING[cur];
    if (w && !covered()) { w.beamCv.style.opacity = breath(now);
      if (!root.classList.contains('turning')) { const fadeIn = Math.min(1, (now - settleT) / 700), dust = w.dust, dx = dust.getContext('2d'), r = dust.getBoundingClientRect(), d = devicePixelRatio || 1;
        if (dust.width !== Math.round(r.width * d)) sizeCanvas(dust);
        dx.clearRect(0, 0, dust.width, dust.height);
        if (!reduce) for (const m of w.motes) { m.t = (m.t + m.v * dt) % 1; m.ph += dt * .0007; const [x, y] = beamPt(w.beams[0], m.t, (m.s + .05 * Math.sin(m.ph)) % 1);
          const a = fadeIn * Math.sin(Math.PI * m.t) * .8 * (.6 + .4 * Math.sin(m.ph * 1.7)); dx.fillStyle = `rgba(255,240,205,${a})`; dx.beginPath(); dx.arc(x / RW * dust.width, y / RH * dust.height, m.r * d, 0, 6.283); dx.fill(); } } }
    requestAnimationFrame(tick); }
  function startTick() { if (!tickOn) { tickOn = true; dlast = 0; requestAnimationFrame(tick); } }

  // ---------- the walls as one painted texture each (what you see while turning) ----------
  let texT = 0;   // painted while the room rests, so the first drag never stutters
  function scheduleTex() { clearTimeout(texT); texT = setTimeout(() => { if (GLS && !root.classList.contains('turning')) freshTextures(); }, 150); }
  function compose(w) {
    const c = w.cv.getContext('2d');
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.drawImage(w.baseImg, 0, 0, RW, RH);
    for (const k of w.order) if (w.on.has(k)) { const a = w.A[k]; c.drawImage(byId('r-' + k), a.x, a.y, a.w, a.h); }
    for (const [id, d] of Object.entries(DECOR_AT)) if (d.wall === w.id && decorOn(id)) { const im = byId('r-' + id); c.drawImage(im, d.x, d.y, d.w, d.w * im.naturalHeight / im.naturalWidth); }
    c.globalCompositeOperation = 'screen';
    for (const [x, y] of w.candles) { const r = RW * .09, o = .55, g = c.createRadialGradient(x, y - 20, 0, x, y - 20, r); g.addColorStop(0, `rgba(255,200,120,${.45 * o})`); g.addColorStop(.4, `rgba(255,170,80,${.18 * o})`); g.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g; c.fillRect(x - r, y - 20 - r, 2 * r, 2 * r); }
    c.globalCompositeOperation = 'source-over'; w.dirty = false; return w.cv;
  }

  // ---------- WebGL: four walls around the camera ----------
  function setupGL() {
    gl = reduce ? null : (cvs.getContext('webgl', { alpha: false, antialias: true }) || cvs.getContext('experimental-webgl'));
    if (!gl) return;
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec2 t;uniform mat4 m;uniform float mo;varying vec2 v;void main(){v=t;float d=mix(.5/cos(p.z),.5,mo);gl_Position=m*vec4(sin(p.x)*d,p.y,-cos(p.x)*d,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;uniform sampler2D tx;uniform float bl,ao,vg,md,ba;uniform vec2 rs;varying vec2 v;
      void main(){float e=min(v.x,1.-v.x);float s=1.-ao*(1.-smoothstep(0.,.24,e));vec2 q=gl_FragCoord.xy/rs-.5;float g=1.-vg*smoothstep(.18,.72,length(q*vec2(1.,.62)));
      if(md>.5){gl_FragColor=vec4(texture2D(tx,v).rgb*ba*s*g,1.);return;}
      vec2 d=vec2(bl,0.);vec3 c=texture2D(tx,v).rgb*.2270+(texture2D(tx,v+d).rgb+texture2D(tx,v-d).rgb)*.1945+(texture2D(tx,v+2.*d).rgb+texture2D(tx,v-2.*d).rgb)*.1216+(texture2D(tx,v+3.*d).rgb+texture2D(tx,v-3.*d).rgb)*.0540;
      gl_FragColor=vec4(c/.9672*s*g,1.);}`));
    gl.linkProgram(pr); gl.useProgram(pr);
    // each wall in 32 columns: p = (world angle of the column, height, angle from the wall's centre), so the walls can bend
    // from flat (at rest, exactly the painting) towards a cylinder while turning (no gaps at the corner, no fold in the floor)
    const HH = RH / RW / 2, N = 32, data = [];
    for (let r = 0; r < 4; r++) for (let i = 0; i < N; i++) {
      const col = j => { const u = j / N, fr = Math.atan(2 * u - 1); return [r * Math.PI / 2 + fr, fr, u]; };
      const [a0, f0, u0] = col(i), [a1, f1, u1] = col(i + 1);
      data.push(a0, HH, f0, u0, 0, a1, HH, f1, u1, 0, a0, -HH, f0, u0, 1, a1, HH, f1, u1, 0, a1, -HH, f1, u1, 1, a0, -HH, f0, u0, 1); }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(pr, 'p'), at = gl.getAttribLocation(pr, 't');
    gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 20, 12);
    const mk = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const tex = [0, 1, 2, 3].map(mk), btex = [0, 1, 2, 3].map(mk);
    RING.forEach((w, r) => { gl.bindTexture(gl.TEXTURE_2D, btex[r]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, w.beamCv); });
    const U = k => gl.getUniformLocation(pr, k);
    GLS = { tex, btex, n: N * 6, um: U('m'), umo: U('mo'), umd: U('md'), uba: U('ba'), ubl: U('bl'), uao: U('ao'), uvg: U('vg'), urs: U('rs'), ready: false, lost: false };
    cvs.addEventListener('webglcontextlost', e => { e.preventDefault(); GLS.ready = false; GLS.lost = true; });
  }
  function upload(r, src) { gl.bindTexture(gl.TEXTURE_2D, GLS.tex[r]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); }
  function wallReady(w) { if (!loaded(w.baseImg)) return false; for (const k of w.order) if (w.on.has(k) && !loaded(byId('r-' + k))) return false;
    return !Object.entries(DECOR_AT).some(([id, d]) => d.wall === w.id && decorOn(id) && !loaded(byId('r-' + id))); }
  function freshTextures() { if (!GLS || GLS.lost) return false;
    RING.forEach((w, r) => { if (w.dirty && wallReady(w)) upload(r, compose(w)); });
    GLS.ready = RING.every(w => wallReady(w) && !w.dirty); return GLS.ready; }
  function sizeGL() { const d = Math.min(devicePixelRatio || 1, 2), r = stage.getBoundingClientRect(); cvs.width = Math.round(r.width * d); cvs.height = Math.round(r.height * d); }
  function render(vel) {
    if (!GLS) return;
    const off = Math.abs(yaw - 90 * Math.round(yaw / 90)) / 45, k = Math.sin(Math.min(1, off) * Math.PI / 2);   // 0 at rest, 1 mid-turn
    const th = yaw * Math.PI / 180, c = Math.cos(th), s = Math.sin(th), Z = 1 + .11 * k;   // a gentle push-in while turning, which also covers the bend
    const a = RW / RH, n = .01, f = 10;
    const V = [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1];   // view = Ry(th); 90 degrees across, so a resting wall fills the screen exactly
    const P = [Z, 0, 0, 0, 0, a * Z, 0, 0, 0, 0, (f + n) / (n - f), 2 * f * n / (n - f), 0, 0, -1, 0];
    const M = new Float32Array(16);   // column-major P*V
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let sum = 0; for (let q = 0; q < 4; q++) sum += P[i * 4 + q] * V[q * 4 + j]; M[j * 4 + i] = sum; }
    gl.viewport(0, 0, cvs.width, cvs.height); gl.clearColor(.05, .03, .02, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(GLS.um, false, M); gl.uniform2f(GLS.urs, cvs.width, cvs.height);
    gl.uniform1f(GLS.ubl, Math.min(.0042, Math.abs(vel) * 16 / 90 * .11)); gl.uniform1f(GLS.uao, .55 * Math.pow(k, .8)); gl.uniform1f(GLS.uvg, .38 * k); gl.uniform1f(GLS.umo, .75 * k);
    gl.disable(gl.BLEND); gl.uniform1f(GLS.umd, 0);
    for (let r = 0; r < 4; r++) { gl.bindTexture(gl.TEXTURE_2D, GLS.tex[r]); gl.drawArrays(gl.TRIANGLES, r * GLS.n, GLS.n); }
    // the window light on top, screen-blended, with the same breath as on the page (eased to BR so the hand-over back is exact)
    const u = Math.min(1, (performance.now() - turnT) / 450), b0 = beamStart + (BR - beamStart) * u;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.uniform1f(GLS.umd, 1); gl.uniform1f(GLS.ubl, 0); gl.uniform1f(GLS.uba, b0);
    for (let r = 0; r < 4; r++) { gl.bindTexture(gl.TEXTURE_2D, GLS.btex[r]); gl.drawArrays(gl.TRIANGLES, r * GLS.n, GLS.n); }
    gl.disable(gl.BLEND);
  }

  // ---------- turning: finger, inertia, spring ----------
  let target = 0, vel = 0, raf = 0, last = 0, onSettle = [], peekBack = null, dragging = false, turnT = 0, beamStart = BR;
  const canTurn = () => !!(GLS && !GLS.lost && (root.classList.contains('turning') || freshTextures()));
  function startTurn() {
    if (root.classList.contains('turning')) return;
    if (inspecting) closeInspect(true); sizeGL(); freshTextures(); yaw = cur * 90;
    turnT = performance.now(); beamStart = breath(turnT); render(0);
    WALLS.forEach(w => w.el.classList.toggle('pre', (w.ring - cur + 4) % 4 === 1 || (w.ring - cur + 4) % 4 === 3));   // painted under the turning view, ready for the hand-over
    root.classList.add('turning'); root.classList.remove('home', 'idle'); root.querySelector('.rtitle').classList.remove('on'); clearTimeout(homeT); clearTimeout(idleT);
  }
  function loop(t) {
    const dt = Math.min(64, t - (last || t)); last = t;
    if (!dragging) {   // a spring, slightly under critical damping, so it lands softly
      const w0 = 2 * Math.PI / 640, z = .86; let left = dt;
      while (left > 0) { const h = Math.min(4, left); left -= h; const acc = -w0 * w0 * (yaw - target) - 2 * z * w0 * vel; vel += acc * h; yaw += vel * h; }
      if (peekBack !== null && Math.abs(yaw - target) < .8) { target = peekBack; peekBack = null; }
      if (Math.abs(yaw - target) < .03 && Math.abs(vel) < .0008) { yaw = target; vel = 0; render(0); raf = 0; settle(); return; }
    }
    render(vel); raf = requestAnimationFrame(loop);
  }
  function run() { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
  function turnTo(r) { return new Promise(res => {
    r = ((r % 4) + 4) % 4;
    if (r === cur && !root.classList.contains('turning')) return res();
    if (!canTurn()) { cur = r; yaw = cur * 90; target = yaw; onSettle.push(res); settle(); return; }
    startTurn(); target = cur * 90 + (((r - cur + 6) % 4) - 2) * 90; onSettle.push(res); run(); }); }
  function settle() {
    cur = ((Math.round(yaw / 90) % 4) + 4) % 4; breath0 = performance.now(); settleT = breath0;   // the light resumes exactly where the turn left it
    WALLS.forEach(w => { w.el.classList.toggle('cur', w.ring === cur); w.room.style.transform = ''; w.beamCv.style.opacity = BR; });
    root.querySelector('.rbg').src = RING[cur].base;
    requestAnimationFrame(() => requestAnimationFrame(() => {   // the wall is painted below; now let the turning view go
      if (raf) return; root.classList.remove('turning'); WALLS.forEach(w => w.el.classList.remove('pre')); arrive(); const cbs = onSettle; onSettle = []; cbs.forEach(f => f()); }));
  }
  // pointer: drag sideways turns the head; a tap goes to the piece under the finger
  let px0 = 0, py0 = 0, yaw0 = 0, samples = [], downOn = false, glDrag = false;
  const UI_SEL = '.rlabel,.rpurse,.rkey,.rcodex,.rhint,.tag';
  function bindInput() {
    root.addEventListener('pointerdown', e => {
      if (e.target.closest(UI_SEL) || busy || !opened) return;
      downOn = true; px0 = e.clientX; py0 = e.clientY; moved = false; samples = []; poke();
      if (root.classList.contains('turning')) { dragging = true; moved = true; glDrag = true; yaw0 = yaw; peekBack = null; run(); }
    });
    root.addEventListener('pointermove', e => {
      if (!downOn) return; const dx = e.clientX - px0, dy = e.clientY - py0;
      if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) { moved = true; dragging = true; glDrag = canTurn(); if (glDrag) { startTurn(); run(); } yaw0 = yaw; px0 = e.clientX; }
      if (!dragging) return;
      const ny = yaw0 - (e.clientX - px0) * 90 / stage.clientWidth, t = performance.now();
      samples.push([t, ny]); while (samples.length > 2 && t - samples[0][0] > 120) samples.shift();
      yaw = ny;
    });
    const release = () => {
      if (!downOn) return; downOn = false; setTimeout(() => moved = false, 60); if (!dragging) return; dragging = false;
      const s0 = samples[0], s1 = samples[samples.length - 1]; vel = s0 && s1 && s1[0] > s0[0] && performance.now() - s1[0] < 200 ? (s1[1] - s0[1]) / (s1[0] - s0[0]) : 0;
      if (!glDrag) { const d = yaw - cur * 90, r = Math.abs(d) > 12 ? cur + Math.sign(d) : cur; yaw = cur * 90; vel = 0; turnTo(r); return; }
      // forgiving snap: a quarter of a turn, or a flick, is enough to reach the next wall
      const base = cur * 90, d = yaw - base; let t = base;
      if (Math.abs(d) > 22 && vel * Math.sign(d) > -.05) t = base + 90 * Math.sign(d);
      else if (Math.abs(vel) > .12) t = base + 90 * Math.sign(vel);
      target = t; run();
    };
    root.addEventListener('pointerup', release); root.addEventListener('pointercancel', release);
    root.addEventListener('click', e => { if (moved || busy || e.target.closest(UI_SEL)) return; const h = e.target.closest('.hit'); if (h) show(h.dataset.k); else if (inspecting) closeInspect(); });
  }

  // ---------- what the screen shows when ----------
  let homeT = 0, idleT = 0, titleT = 0;
  function poke() { clearTimeout(idleT); root.classList.remove('idle'); if (!root.classList.contains('turning') && !inspecting) idleT = setTimeout(() => root.classList.add('idle'), 2400); }
  function arrive() {
    const w = RING[cur], hl = root.querySelector('.rhint.l'), hr = root.querySelector('.rhint.r');
    hl.classList.add('on'); hr.classList.add('on');
    hl.querySelector('small').textContent = NAMES[(cur + 3) % 4]; hr.querySelector('small').textContent = NAMES[(cur + 1) % 4];
    clearTimeout(titleT); clearTimeout(homeT);
    const ti = root.querySelector('.rtitle');
    if (cur === 0) homeT = setTimeout(() => { if (!inspecting && !busy && !root.classList.contains('turning')) root.classList.add('home'); }, 260);
    else { ti.querySelector('b').textContent = w.name; ti.querySelector('span').textContent = `${w.on.size} of ${w.order.length} found`; ti.classList.add('on'); titleT = setTimeout(() => ti.classList.remove('on'), 2600); }
    poke();
    if (!peeked && GLS && GLS.ready && cur === 0 && !W.colState().pend.length) { peeked = true;
      setTimeout(() => { if (!shown || downOn || inspecting || busy || covered() || root.classList.contains('turning') || cur !== 0) return; startTurn(); target = 7; peekBack = 0; run(); }, 2200); }
  }
  // looking closely: zoom to the piece, dim the rest around it
  function zoomTo(w, a, s) { const b = a.box, cx = (b[0] + b[2]) / 2 / RW, cy = (b[1] + b[3]) / 2 / RH;
    const lim = (s - 1) / 2 * 100, cl = v => Math.max(-lim, Math.min(lim, v));
    const tx = reduce ? 0 : cl((.5 - cx) * 100 * s), ty = reduce ? 0 : cl((.42 - cy) * 100 * s), sc = reduce ? 1 : s;
    w.room.style.transform = `translate(${tx}%,${ty}%) scale(${sc})`;
    const X = 50 + (cx - .5) * 100 * sc + tx, Y = 50 + (cy - .5) * 100 * sc + ty, rx = (b[2] - b[0]) / RW * 100 * sc * .95, ry = (b[3] - b[1]) / RH * 100 * sc * .95;
    root.querySelector('.rspot').style.background = `radial-gradient(ellipse ${rx}% ${ry}% at ${X}% ${Y}%, rgba(12,7,3,0) 62%, rgba(12,7,3,.58) 100%)`; }
  function show(k, fresh) {
    const COL = CONTENT.COLLECTION, w = RING[cur], cat = k in DECOR_AT;   // cat: any decor piece (the cat came first)
    const d = cat ? COL.decor[k] : COL.areas[k], a = cat ? { box: DECOR_AT[k].hit } : w.A[k];
    const has = cat ? decorOn(k) : w.on.has(k), L = root.querySelector('.rlabel');
    L.querySelector('h2').textContent = has ? d.t : 'Still empty';
    L.querySelector('.o').textContent = has ? d.o : d.t;
    L.querySelector('p').textContent = has ? d.p : cat ? DECOR_AT[k].empty : 'This place in the room waits for something you have not yet brought home.';
    const pg = !cat && !has ? W.colProgress(k) : null;
    L.querySelector('.e').textContent = cat ? (has ? 'Decor: for the eye only' : W.decorOpen(k) ? `The dealer sells it for ${d.price} Fragments` : `The dealer brings it once ${d.after} places are filled`)
      : (has ? 'Earned: ' + d.e : `To fill it: ${d.e}${pg.need > 1 ? ` · so far ${pg.have} of ${pg.need}` : ''}`);
    const more = fresh ? W.colState().pend.filter(x => x in AREA).length : 0;
    L.querySelector('.nw').textContent = fresh ? (more ? `New · ${more} more to see` : 'New') : '';
    L.classList.toggle('fresh', !!fresh);
    inspecting = true; root.classList.add('inspect'); root.classList.remove('home', 'idle'); root.querySelector('.rtitle').classList.remove('on'); clearTimeout(homeT); clearTimeout(idleT);
    L.classList.add('up'); if (a && !(cat && DECOR_AT[k].nozoom)) zoomTo(w, a, k === 'grotto' ? 1.15 : 1.35);
  }
  function closeInspect(quick) {
    if (!inspecting) return;
    inspecting = false; root.querySelector('.rlabel').classList.remove('up'); root.classList.remove('inspect');
    const w = RING[cur]; if (w) w.room.style.transform = '';
    if (!quick) { if (cur === 0) homeT = setTimeout(() => { if (!inspecting && !busy && !root.classList.contains('turning')) root.classList.add('home'); }, 700); setTimeout(reveal, 450); }
    poke();
  }
  function sparkle(w, b) { if (reduce) return; const sp = w.spark, sx = sp.getContext('2d'), d = sizeCanvas(sp), n = 46;
    const ps = Array.from({ length: n }, () => ({ x: b[0] + Math.random() * (b[2] - b[0]), y: b[1] + Math.random() * (b[3] - b[1]), vy: -0.02 - Math.random() * .04, l: Math.random() * .4, s: 1 + Math.random() * 2.4 }));
    const t0 = performance.now();
    (function f(now) { const t = (now - t0) / 1600; sx.clearRect(0, 0, sp.width, sp.height); if (t > 1) return;
      for (const p of ps) { const u = (t - p.l) / .6; if (u < 0 || u > 1) continue; const yy = p.y + p.vy * (now - t0);
        const al = Math.sin(Math.PI * u); sx.fillStyle = `rgba(255,228,150,${al})`; sx.beginPath(); sx.arc(p.x / RW * sp.width, yy / RH * sp.height, p.s * d * (0.6 + al), 0, 6.283); sx.fill(); }
      requestAnimationFrame(f); })(t0); }
  // a piece arrives: turn to its wall, look closely, let it appear out of the light
  async function fill(k) {
    const cat = k in DECOR_AT, w = cat ? WALLS.find(x => x.id === DECOR_AT[k].wall) : WALLS[AREA[k]], a = cat ? { box: DECOR_AT[k].hit } : w.A[k];
    busy = true; root.classList.remove('home', 'idle');
    if (inspecting) { closeInspect(true); await later(300); }
    if (w.ring !== cur) await turnTo(w.ring);
    root.querySelector('.rtitle').classList.remove('on'); clearTimeout(homeT);
    const zoom = !(cat && DECOR_AT[k].nozoom); if (zoom) zoomTo(w, a, k === 'grotto' ? 1.25 : cat ? 1.4 : 1.55);
    root.classList.add('inspect'); await later(reduce || !zoom ? 200 : 950);
    const el = byId('r-' + k); el.style.transition = 'none'; el.style.clipPath = 'circle(0% at 50% 55%)'; el.classList.add('on'); el.style.filter = 'brightness(1.8) saturate(.7)';
    void el.offsetWidth; el.style.transition = 'clip-path 1.1s cubic-bezier(.3,.6,.2,1), filter 1.6s ease-out'; el.style.clipPath = 'circle(75% at 50% 55%)'; el.style.filter = 'none';
    sfx.shimmer(2); sparkle(w, a.box); if (!cat) w.on.add(k); w.dirty = true; scheduleTex();
    await later(reduce ? 0 : 1200); el.style.clipPath = ''; busy = false; show(k, !cat);
  }
  // places earned on a journey: shown one at a time, nearest wall first, each with its label
  function reveal() {
    if (!shown || !opened || busy || inspecting || covered() || root.classList.contains('turning')) return;
    const pend = W.colState().pend.filter(k => k in AREA); if (!pend.length) return;
    const dist = k => Math.min((AREA[k] - cur + 4) % 4, (cur - AREA[k] + 4) % 4);
    pend.sort((x, y) => dist(x) - dist(y) || RING[AREA[x]].order.indexOf(x) - RING[AREA[y]].order.indexOf(y));
    const k = pend[0]; W.colSeen(k); fill(k);
  }

  // ---------- the state of the save, shown in the room ----------
  function sync() {
    const c = W.colState();
    WALLS.forEach(w => { for (const k of w.order) { const has = !!c.got[k] && !c.pend.includes(k); if (has !== w.on.has(k)) { has ? w.on.add(k) : w.on.delete(k); w.dirty = true; } byId('r-' + k).classList.toggle('on', has); } });
    for (const [id, d] of Object.entries(DECOR_AT)) { const has = !!c.decor[id]; if (has !== decorOn(id)) { byId('r-' + id).classList.toggle('on', has); WALLS.find(x => x.id === d.wall).dirty = true; } }
    const f = W.META.frag, run = W.RUN && !W.RUN.over, ok = wkValid();
    root.querySelector('.rpurse').innerHTML = `${fragIc(f)}<small>Fragments</small>`; root.querySelector('.rpurse').setAttribute('aria-label', f + ' Fragments');
    const tm = byId('tagMap');
    tm.innerHTML = run ? `<b>Continue the journey</b><small>Act ${['', 'I', 'II', 'III'][W.RUN.act || 1] || W.RUN.act} · ${W.RUN.hp} / ${W.RUN.max} Vitality</small>` : `<b>Begin the journey</b>${ok ? '' : '<small>Your deck needs fixing</small>'}`;
    tm.classList.toggle('off', !run && !ok);
    byId('tagDeck').innerHTML = `<b>Your deck</b>${ok ? '' : '<span class="seal">!</span>'}`;
    const D = CONTENT.COLLECTION.decor, aff = W.affordCount(launchIds()) + Object.keys(D).filter(id => !c.decor[id] && W.decorOpen(id) && f >= D[id].price).length;
    byId('tagDealer').innerHTML = `<b>The dealer</b>${aff ? `<span class="seal">${aff}</span>` : ''}`;
    scheduleTex();
  }
  // fit the room to the screen: the whole wall when it fits, cropping at most 4% at each side on tall phones; the rest is a soft blur
  function layout() {
    const r = root.getBoundingClientRect(); if (!r.width) return;
    const vw = Math.min(r.height * RW / RH, r.width * 1.08), vh = vw * RH / RW;
    Object.assign(stage.style, { width: vw + 'px', height: vh + 'px', left: (r.width - vw) / 2 + 'px', top: (r.height - vh) / 2 + 'px' });
    WALLS.forEach(w => sizeCanvas(w.dust)); if (GLS && root.classList.contains('turning')) sizeGL();
    // keep the menu tags inside the screen
    TAGS.forEach(t => { const el = byId(t.id); el.style.marginLeft = '0px'; const b = el.getBoundingClientRect(), over = b.right - (r.right - 8), under = (r.left + 8) - b.left;
      if (over > 0) el.style.marginLeft = -over + 'px'; else if (under > 0) el.style.marginLeft = under + 'px'; });
  }

  // ---------- the front wall's menu ----------
  function tagMap() {
    if (W.RUN && !W.RUN.over) { showMap(true); return; }
    if (!wkValid()) { const n = wkCount(), b = wkBudget(), B = metaBudget(); toast(n !== 10 ? `Your deck needs 10 cards (now ${n})` : `Your deck is over budget by ${b - B}`); deckScreen(true); return; }
    W.setup.deck = 'wk'; store.set('wk-setup3', W.setup); startRun();
  }
  function homeMenu() {
    const run = W.RUN && !W.RUN.over;
    sheet(shHead('Settings', `Wunderkammer ${VERSION}`) + `<div class="mrows">${mrow('hmSound', 'sound', 'Sound', '', sw(!muted))}${volRows()}${mrow('hmSpeed', 'bolt', 'Fast animations', '', sw(SPEED < 1))}</div>
      ${run ? `<h3 class="mh">Journey</h3><div class="mrows">${mrow('hmNew', 'restart', 'Start a new journey', 'Ends the journey in progress; its Fragments are kept', chev)}</div>` : ''}
      <h3 class="mh">For testers</h3><div class="mrows">${window.PT ? mrow('hmPlay', 'flag', 'Playtest', 'The guide, the questions and your runs', chev) : ''}${mrow('hmTest', 'flask', 'Testing', 'Test decks, single fights, the room', chev)}</div>
      <details class="rulesd"><summary>Rules in brief</summary>${rules()}</details>`);
    fullSheet(); bindVol();
    byId('sheet').onclick = ev => { const t = ev.target.closest('button'); if (!t) return; audio();
      if (t.dataset.close !== undefined) { closeSheet(); return; }
      if (t.id === 'hmPlay' && window.PT) PT.guide(false);
      if (t.id === 'hmSpeed') { SPEED = SPEED < 1 ? 1 : .5; store.set('wk-fast', SPEED < 1); homeMenu(); }
      if (t.id === 'hmSound') { setMuted(!muted); homeMenu(); }
      if (t.id === 'hmNew') { bankRun(); W.RUN = null; saveRun(); closeSheet(); sync(); tagMap(); }
      if (t.id === 'hmTest') { closeSheet(); testSheet(); } };
  }
  // the dealer (v5.14, U12): the one shop for Fragments. Cards: unlock for good, straight into the deck when the budget allows.
  // Decor: for the room, each piece once, on sale once enough places are filled.
  let dTab = 'cards';
  function dealerSheet(tab) {
    if (tab) dTab = tab;
    const D = CONTENT.COLLECTION.decor, c = W.colState(), f = W.META.frag;
    const all = launchIds(), vis = id => wkFilter === 'All' || CARDS[id].disc === wkFilter;
    const sale = all.filter(id => canBuy(id)).sort((a, b) => (f >= W.priceOf(b) ? 1 : 0) - (f >= W.priceOf(a) ? 1 : 0) || W.priceOf(a) - W.priceOf(b) || CARDS[a].name.localeCompare(CARDS[b].name));
    const hidden = all.filter(id => !STARTERS.includes(id) && !W.META.owned[id] && !canBuy(id));
    const dec = Object.keys(D).filter(id => !c.decor[id] && W.decorOpen(id));
    const s3 = tileS(3), s4 = tileS(4);
    const cards = `${wkChips(all)}<p class="hint2">Unlocked cards are yours for good and go straight into your deck when the budget allows. Uncommons and rares go on sale once you take one on a journey.</p>
      ${sale.filter(vis).length ? `<div class="tgrid" style="--cols:3">${sale.filter(vis).map(id => { const pr = W.priceOf(id); return tileHTML(id, false, { s: s3, cls: 'buyable' + (f >= pr ? ' afford' : ''), foot: `<button class="price" data-buy="${id}" ${f >= pr ? '' : 'disabled'}>${fragIc(pr)}</button>` }); }).join('')}</div>` : '<p class="hint2">Nothing for sale here right now.</p>'}
      ${hidden.filter(vis).length ? `<details class="tofind"><summary>Still to find <span class="dbn">${hidden.filter(vis).length}</span></summary><div class="tgrid" style="--cols:4">${hidden.filter(vis).map(id => tileHTML(id, false, { s: s4, cls: 'locked', foot: `<span class="tstate">${icn('lock', 13)} ${CARDS[id].rar}</span>` })).join('')}</div></details>` : ''}`;
    const decor = Object.entries(D).map(([id, d]) => { const own = !!c.decor[id], open = W.decorOpen(id);
      return `<div class="dlr"><img src="${IMG}${id}.webp" alt=""><div class="dlrt"><b>${d.t}</b><span>${d.p}</span></div>${own ? `<span class="dlrown">${icn('check', 15)} In the room</span>` : open ? `<button class="price" data-decor="${id}" ${f >= d.price ? '' : 'disabled'}>${fragIc(d.price)}</button>` : `<span class="dlrown">${icn('lock', 13)} after ${d.after} places</span>`}</div>`; }).join('')
      + '<p class="hint2">Decor is for the eye only and never changes a journey. The dealer brings new pieces as your collection grows.</p>';
    sheet(`<div class="shhead"><div><h2>The dealer</h2><span class="shsub">Cards and decor, paid in Fragments</span></div><span class="purse2" aria-label="${f} Fragments">${fragIc(f)}</span><button class="iconbtn" data-close aria-label="Back to the room">${icn('close')}</button></div>
      <div class="seg dtabs"><button data-tab="cards" class="${dTab === 'cards' ? 'on' : ''}">Cards <span class="dbn">${sale.length}</span></button><button data-tab="decor" class="${dTab === 'decor' ? 'on' : ''}">Decor <span class="dbn">${dec.length}</span></button></div>
      ${dTab === 'cards' ? cards : decor}`, true);
    fullSheet('cab');
    byId('sheet').onclick = ev => { const t = ev.target.closest('button,.tile'); if (!t) return; audio();
      const y = byId('sheet').scrollTop, again = () => { dealerSheet(); byId('sheet').scrollTop = y; };
      if (t.dataset.close !== undefined) { closeSheet(); return; }
      if (t.dataset.tab) { dealerSheet(t.dataset.tab); return; }
      if (t.dataset.filt) { wkFilter = t.dataset.filt; again(); return; }
      if (t.dataset.buy) { deckBuy(t.dataset.buy); again(); return; }
      if (t.dataset.tid) { deckZoom(t.dataset.tid, again); return; }
      const id = t.dataset.decor; if (id && W.decorBuy(id)) { sfx.coin(); closeSheet(); byId('r-' + id).classList.remove('on'); setTimeout(() => fill(id), 250); } };
  }

  // ---------- entry points ----------
  function showRoom() {
    if (!built) build();
    root.classList.add('on'); shown = true; byId('mapOv').classList.remove('on'); byId('evOv').classList.remove('on');
    sync(); layout(); startTick();
    if (opened) { root.querySelector('.rbg').src = RING[cur].base; arrive(); setTimeout(reveal, 500); }
  }
  function hideRoom() {
    if (!built || !shown) return;
    shown = false; if (inspecting) closeInspect(true); clearTimeout(homeT); clearTimeout(idleT);
    if (raf) { cancelAnimationFrame(raf); raf = 0; yaw = cur * 90; target = yaw; vel = 0; }
    root.classList.remove('on', 'turning', 'home', 'idle'); WALLS.forEach(w => w.el.classList.remove('pre')); onSettle.splice(0).forEach(f => f());
  }
  return { show: showRoom, hide: hideRoom, refresh: () => { if (shown && built) { sync(); setTimeout(reveal, 400); } }, dealer: t => { if (built) dealerSheet(t); }, turnTo, get state() { return { cur, yaw, opened, shown, busy, inspecting, ready: !!(GLS && GLS.ready) }; } };
})();
