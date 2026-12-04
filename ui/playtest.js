// Playtest kit (backlog 1.5): three questions after each run, a run log kept on the tester's phone,
// and ways to send it to Louis (share sheet, copy, download). Nothing leaves the phone unless the tester sends it.
// Classic script: shares page scope with ui/app.js (W, store, sheet, closeSheet, $, CARDS, ENC, FOES, CURIO, VERSION).
const PT = (() => {
  const KEY = 'wk-testlog', NAME = 'wk-tester', SEEN = 'wk-guide-seen', MAX = 40;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const log = () => store.get(KEY, []);
  const name = () => store.get(NAME, '');
  const cardName = id => (CARDS[id] ? CARDS[id].name : id);
  const encName = k => (ENC[k] ? ENC[k].name : k);
  // the Wunderkammer screen leaves the overlay in full-screen mode, whose card styles darken plain text
  const plainSheet = (html) => { $('#sheetOv').classList.remove('full', 'cab'); sheet(html); };

  // one finished run, from the run state plus the tester's answers
  function entry(won, answers) {
    const R = W.RUN, act = R.act || 1, roman = ['I', 'II', 'III'][act - 1] || String(act);
    const result = won ? `Act ${roman} complete` : `Defeated in Act ${roman}`;
    const d = new Date(), p2 = n => String(n).padStart(2, '0');
    return {
      v: VERSION, at: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`, seed: R.seed, deck: R.deckName,
      start: R.startDeck || {}, result, hp: Math.max(0, R.hp), max: R.max, frag: R.frag || 0, duc: R.duc || 0,
      curios: (R.curios || []).slice(), gained: R.gained.slice(), upgraded: R.upgraded.slice(), removed: R.removed.slice(),
      route: R.log.slice(), fights: (R.fights || []).slice(), deckSize: R.deck.length, answers, dev: devLine(),
    };
  }
  // the tester's device, so sound or animation trouble on a friend's phone can be traced (v5.9.1): browser, sound state, reduced motion, script errors
  function devLine() {
    try { const u = navigator.userAgent, D = window.__wkDiag || {};
      const os = /iPhone|iPad/.test(u) ? 'iOS ' + ((u.match(/OS (\d+)_/) || [])[1] || '?') : /Android (\d+)/.test(u) ? 'Android ' + u.match(/Android (\d+)/)[1] : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'other';
      const br = /FBAN|FBAV|Instagram|WhatsApp|Line\//.test(u) ? 'in-app browser' : /CriOS|Chrome\//.test(u) ? 'Chrome' : /FxiOS|Firefox/.test(u) ? 'Firefox' : /Safari/.test(u) ? 'Safari' : 'webview';
      return [os, br, (screen.width + 'x' + screen.height), 'sound ' + (typeof ac !== 'undefined' && ac ? ac.state : 'none') + (typeof SND !== 'undefined' && SND.off ? ' (off)' : ''),
        (typeof LT !== 'undefined' && LT.reduce ? 'reduced motion ON' : 'motion on'), (window.top !== window ? 'framed' : 'top'), 'outline fails ' + (D.outline || 0),
        'errors ' + ((D.errs || []).length ? D.errs.slice(0, 3).join(' / ') : 'none')].join(' · ');
    } catch (e) { return 'unknown'; }
  }
  function save(e) { const l = log(); l.push(e); while (l.length > MAX) l.shift(); store.set(KEY, l); }

  // plain text Louis can paste into the chat; compact but readable
  function text(entries) {
    const who = name() || 'anonymous';
    const out = [`Wunderkammer playtest log · ${who} · ${entries.length} run${entries.length === 1 ? '' : 's'}`];
    entries.forEach((e, i) => {
      const a = e.answers || {};
      out.push('', `Run ${i + 1} · ${e.at} · ${e.v} · seed ${e.seed}`,
        `${e.result} · Vitality ${e.hp}/${e.max} · Fragments ${e.frag}${e.duc !== undefined ? ` · Ducats left ${e.duc}` : ''} · deck ${e.deck} (${e.deckSize} cards at the end)`,
        `Device: ${e.dev || '-'}`,
        `Want another run: ${a.again ? a.again + '/5' : 'no answer'}`,
        `Best moment or card: ${a.best || '-'}`,
        `Unfair, unclear or boring: ${a.worst || '-'}`,
        `Start deck: ${Object.entries(e.start).map(([id, n]) => n + 'x ' + cardName(id)).join(', ') || '-'}`,
        `Fights: ${e.fights.map(f => `${encName(f.enc)} ${f.won ? 'won' : 'LOST'} ${f.turns}t -${f.lost}hp ${f.paths}`).join(' | ') || '-'}`,
        `Route: ${e.route.join(' > ') || '-'}`,
        `Curiosities: ${e.curios.map(k => (CURIO[k] ? CURIO[k].name : k)).join(', ') || '-'} · Gained: ${e.gained.map(cardName).join(', ') || '-'} · Upgraded: ${e.upgraded.map(cardName).join(', ') || '-'} · Scraped: ${e.removed.map(cardName).join(', ') || '-'}`);
    });
    return out.join('\n');
  }

  // copy with the clipboard API, then the old selection route; resolves true when it worked
  async function copy(t, ta) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) { }
    try { if (ta) { ta.focus(); ta.select(); return document.execCommand('copy'); } } catch (e) { }
    return false;
  }
  async function downloads() { try { const c = window.claude; return c && c.use ? await c.use('downloads') : null; } catch (e) { return null; } }

  // the send sheet: share, copy, download, and the text itself as a last resort
  async function sendSheet(t, back) {
    const canShare = !!navigator.share;
    plainSheet(`<h2>Send to Louis</h2><p class="small">Pick any way that works on your phone. You can also send later from Playtest in the Wunderkammer.</p>
      <div class="col">${canShare ? '<button class="btn" id="ptShare">Share (WhatsApp, mail…)</button>' : ''}<button class="btn" id="ptCopy">Copy text</button><button class="btn" id="ptDl" style="display:none">Save as a file</button></div>
      <textarea class="pttext" id="ptText" readonly>${esc(t)}</textarea>
      <div class="row" style="margin-top:12px"><button class="btn quiet" id="ptBack">Done</button></div>`);
    const ta = $('#ptText');
    if (canShare) $('#ptShare').onclick = async () => { try { await navigator.share({ title: 'Wunderkammer playtest', text: t }); } catch (e) { if (e && e.name !== 'AbortError') toast('Sharing did not work here. Copy the text instead.'); } };
    $('#ptCopy').onclick = async ev => { const ok = await copy(t, ta); ev.target.textContent = ok ? 'Copied' : 'Select the text below and copy it'; };
    const dl = await downloads();
    if (dl) { const b = $('#ptDl'); if (b) { b.style.display = ''; b.onclick = async () => { try { await dl.save({ filename: `wunderkammer-playtest-${(name() || 'tester').replace(/\W+/g, '-')}-${Date.now().toString(36)}.txt`, data: t }); } catch (e) { } }; } }
    $('#ptBack').onclick = () => { closeSheet(); if (back) back(); };
  }

  // three questions, shown on the run end screen; fills `host` and calls done() after saving
  function questions(host, won, done) {
    let again = 0;
    host.innerHTML = `<div class="ptq"><h3>Three quick questions</h3>
      <p class="small">1. Do you want to start another run right now?</p>
      <div class="ptscale">${[1, 2, 3, 4, 5].map(n => `<button class="btn sm" data-a="${n}">${n}</button>`).join('')}</div><p class="small ptlab"><span>Not at all</span><span>Right away</span></p>
      <p class="small">2. Best moment or card?</p><input class="ptin" id="ptBest" maxlength="300" placeholder="Optional">
      <p class="small">3. What felt unfair, unclear or boring?</p><input class="ptin" id="ptWorst" maxlength="300" placeholder="Optional">
      <button class="btn" id="ptSave" style="width:100%;margin-top:10px">Save and send to Louis</button>
      <button class="btn quiet sm" id="ptSkip" style="width:100%;margin-top:6px">Skip, keep the log only</button></div>`;
    host.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { again = +b.dataset.a; host.querySelectorAll('[data-a]').forEach(x => x.classList.toggle('sel', x === b)); }; });
    const finish = send => {
      const e = entry(won, { again, best: host.querySelector('#ptBest').value.trim().slice(0, 300), worst: host.querySelector('#ptWorst').value.trim().slice(0, 300) });
      save(e); host.innerHTML = `<p class="small" style="text-align:center">Saved to your playtest log${send ? '' : '. Send it any time from Playtest in the Wunderkammer'}.</p>`;
      if (send) sendSheet(text([e])); if (done) done();
    };
    host.querySelector('#ptSave').onclick = () => finish(true);
    host.querySelector('#ptSkip').onclick = () => finish(false);
  }

  // the tester guide, also the playtest hub: name, guide, past runs, send all
  function guide(first) {
    store.set(SEEN, 1);
    const l = log();
    plainSheet(`<h2>${first ? 'Welcome, tester' : 'Playtest'}</h2>
      <p>Thanks for testing <b>Wunderkammer</b>, a card game about travelling through art history. Your deck is your character.</p>
      <h3>How to play</h3>
      <p class="small">Tap a card to bring it forward; hold it to read it. Swipe a card up onto an enemy to play it. Swipe it onto the inkwell (bottom left) to ink it: inked cards give you more ink every turn, but you lose them for this fight. Beat each enemy by force (empty its Vitality) or by understanding (fill its Mystery). From half Mystery it takes double damage. Tap anything to read it.</p>
      <p class="small">On a journey you collect Ducats for the Market. Every journey, won or lost, also pays Fragments: back in the Wunderkammer, open <b>Your starter deck</b> to unlock new cards with them and swap them in for starter cards.</p>
      <h3>What we ask</h3>
      <p class="small">Play three runs, or more if you like. After each run, answer three short questions on the end screen and send them. Honest answers help most: "boring" and "confusing" are the most useful words you can write.</p>
      <p class="small">Your runs stay on this phone until you send them. Nothing is collected automatically.</p>
      <h3>Your name</h3><input class="ptin" id="ptName" maxlength="40" placeholder="So Louis knows who sent it" value="${esc(name())}">
      <h3>Your runs (${l.length})</h3>
      ${l.length ? `<ul class="list">${l.slice().reverse().map(e => `<li><b>${esc(e.result)}</b><span class="small">${esc(e.at)} · ${esc(e.deck)} · want another run: ${e.answers && e.answers.again ? e.answers.again + '/5' : '-'}</span></li>`).join('')}</ul>` : '<p class="small">No runs yet. Begin the journey from the Wunderkammer.</p>'}
      <div class="col" style="margin-top:10px">${l.length ? '<button class="btn" id="ptAll">Send all runs to Louis</button>' : ''}<button class="btn${l.length ? ' quiet' : ''}" id="ptClose">${first ? 'Start playing' : 'Close'}</button>${l.length ? '<button class="btn quiet sm" id="ptClear">Clear the log (after sending)</button>' : ''}</div>`);
    const nm = $('#ptName'); nm.onchange = nm.onblur = () => store.set(NAME, nm.value.trim().slice(0, 40));
    const back = () => setupSheet();
    $('#ptClose').onclick = () => { store.set(NAME, nm.value.trim().slice(0, 40)); closeSheet(); back(); };
    if (l.length) {
      $('#ptAll').onclick = () => { store.set(NAME, nm.value.trim().slice(0, 40)); sendSheet(text(log()), () => guide(false)); };
      $('#ptClear').onclick = ev => { if (ev.target.dataset.sure) { store.set(KEY, []); guide(false); } else { ev.target.dataset.sure = 1; ev.target.textContent = 'Tap again to clear ' + l.length + ' runs'; } };
    }
  }

  return { questions, guide, text, log, sendSheet };
})();
window.PT = PT;
// first visit: show the tester guide once, on top of the Wunderkammer
if (!store.get('wk-guide-seen', 0)) PT.guide(true);
