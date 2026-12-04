// Loader (v5.14.1): every script and style is fetched with its own content hash in the URL (build.json, written by
// tools/stamp.mjs before each publish), so a phone never runs cached files of an older build or a mix of two builds.
// ES modules get the hashes through an import map, the classic scripts through window.__wkV (ui/boot.js), styles here.
(function () {
  function go(B) {
    var f = (B && B.files) || {}, abs = function (p) { return new URL(p, location.href).href; };
    var q = function (p) { return f[p] ? p + '?v=' + f[p] : p; };
    var map = { imports: {} };
    Object.keys(f).forEach(function (p) { if (/\.js$/.test(p)) map.imports[abs(p)] = abs(q(p)); });
    var im = document.createElement('script'); im.type = 'importmap'; im.textContent = JSON.stringify(map); document.head.appendChild(im);
    window.__wkV = q; window.__wkBuild = (B && B.version) || '';
    // a fresh style sheet goes in beside the old one, which leaves only once the new one has loaded (no unstyled flash)
    [].forEach.call(document.querySelectorAll('link[data-v]'), function (l) { var h = q(l.getAttribute('data-v')); if (h === l.getAttribute('href')) return;
      var n = l.cloneNode(); n.href = h; n.removeAttribute('data-v'); n.onload = function () { l.remove(); }; l.after(n); });
    var s = document.createElement('script'); s.type = 'module'; s.src = q('ui/boot.js'); document.body.appendChild(s);
  }
  var done = false, once = function (B) { if (!done) { done = true; go(B); } };
  // offline play only on the game's own site (GitHub Pages, or ?sw=1 for a local test), never inside Claude's viewer (v5.16)
  if ('serviceWorker' in navigator && (/\.github\.io$/.test(location.hostname) || /[?&]sw=1/.test(location.search))) navigator.serviceWorker.register('sw.js').catch(function () { });
  fetch('build.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(once, function () { once(null); });
  setTimeout(function () { once(null); }, 4000);   // a stalled request never keeps the game from starting
  // the cover from the page itself (#bootCover) hides the screens until the room opens; never longer than 12 s
  setTimeout(function () { var c = document.getElementById('bootCover'); if (c) c.remove(); }, 12000);
})();
