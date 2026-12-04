// Boot: builds the game world from engine and content, then loads art and UI (classic scripts sharing one page scope).
import { createGame } from '../engine/game.js';
import { CONTENT } from '../content/index.js';

const store = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
};
// the engine talks to the view through this forwarder; ui/view.js fills window.__VIEW
const view = new Proxy({}, { get: (t, k) => (k === 'then' ? undefined : (...a) => { const v = window.__VIEW; return v && v[k] ? v[k](...a) : undefined; }) });

window.CONTENT = CONTENT;
// #seed-123 (or ?seed=123 locally) makes a session reproducible (bug reports, the UI regression); without it play is unseeded
const seed = +((location.hash.match(/^#seed-(\d+)$/) || [])[1] || new URLSearchParams(location.search).get('seed') || 0);
window.W = createGame({ content: CONTENT, ...(seed ? { seed } : { rng: Math.random }), view, store });

// each with its content hash in the URL when ui/load.js found build.json (v5.14.1)
for (const src of ['art/art.js', 'ui/sound.js', 'ui/room.js', 'ui/app.js', 'ui/foefx.js', 'ui/view.js', 'ui/playtest.js']) {
  await new Promise((res, rej) => { const s = document.createElement('script'); s.src = (window.__wkV || (x => x))(src); s.onload = res; s.onerror = () => rej(new Error('failed to load ' + src)); document.body.appendChild(s); });
}

