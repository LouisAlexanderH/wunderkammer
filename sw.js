const BUILD = '61d22428dee6';
// Offline play (v5.16): the installed web app keeps every file of the build in a cache named after the build, so it starts
// and plays without a connection. tools/stamp.mjs writes BUILD (above) and precache.json before each publish; a new BUILD
// makes the browser install the new set in the background, and the next start uses it. Only used outside Claude (ui/load.js).
const CACHE = 'wk-' + BUILD;
const FONTS = 'wk-fonts';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const list = await (await fetch('precache.json', { cache: 'no-store' })).json();
    const c = await caches.open(CACHE);
    // a few at a time, so a phone on a slow line is not flooded
    for (let i = 0; i < list.files.length; i += 8) await Promise.all(list.files.slice(i, i + 8).map(u => c.add(new Request(u, { cache: 'reload' }))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('wk-') && k !== CACHE && k !== FONTS) await caches.delete(k);
    await self.clients.claim();
  })());
});

// a cached file answered for a range request (music and ambience on iOS ask for byte ranges)
async function ranged(req, res) {
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || ''); if (!m) return res;
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  const start = m[1] ? +m[1] : size - +m[2], end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, statusText: 'Partial Content',
    headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // fonts from Google: kept once fetched, so the text looks the same offline
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(FONTS).then(async c => (await c.match(req)) || fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; })));
    return;
  }
  if (url.origin !== location.origin) return;
  // the build's version: from the network when there is one, else the cached copy
  if (url.pathname.endsWith('/build.json')) {
    e.respondWith(fetch(req).then(r => { caches.open(CACHE).then(c => c.put('build.json', r.clone())); return r; }).catch(() => caches.match('build.json')));
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    let hit = req.mode === 'navigate' ? await c.match('index.html') : await c.match(req, { ignoreVary: true });
    // the page's first, plain links (before ui/load.js adds the hashes) find the same file kept under its hashed URL
    if (!hit && req.mode !== 'navigate') hit = await c.match(req, { ignoreVary: true, ignoreSearch: true });
    if (hit) return req.headers.has('range') ? ranged(req, hit) : hit;
    try { const r = await fetch(req); if (r.ok && r.status === 200) c.put(req, r.clone()); return r; }
    catch (err) { return req.mode === 'navigate' ? c.match('index.html') : Response.error(); }
  })());
});
