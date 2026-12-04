// Writes build.json (v5.14.1) and the offline list (v5.16): the build's version and a short content hash for every script and
// style the page loads, so ui/load.js can fetch each file under a URL that changes exactly when the file does; precache.json,
// every file the installed web app keeps for offline play (scripts and styles under those URLs); and BUILD in sw.js, a hash
// over all of them, so a phone notices a new build. Run before every publish and every push to the web app:
//   node tools/stamp.mjs [root]      (root: the folder to stamp, default this build; the web app's full copy has all the art)
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
const here = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const root = path.resolve(process.argv[2] || here);
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, p))).digest('hex').slice(0, 10);
const walk = (d, out = []) => { if (!fs.existsSync(path.join(root, d))) return out;
  for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) { const p = path.posix.join(d, e.name); e.isDirectory() ? walk(p, out) : out.push(p); }
  return out; };
// scripts and styles with their hashes (ui/load.js itself is loaded plainly)
const files = {};
for (const d of ['art', 'content', 'css', 'engine', 'ui']) for (const p of walk(d)) if (/\.(js|css)$/.test(p) && p !== 'ui/load.js') files[p] = sha(p);
const version = (fs.readFileSync(path.join(root, 'ui/app.js'), 'utf8').match(/const VERSION='([^']+)'/) || [])[1] || '';
fs.writeFileSync(path.join(root, 'build.json'), JSON.stringify({ version, files }, null, 1) + '\n');
// everything the game needs offline
const keep = ['index.html', 'manifest.webmanifest', 'build.json', 'ui/load.js'];
for (const d of ['art', 'audio', 'content', 'css', 'engine', 'ui']) for (const p of walk(d)) if (!keep.includes(p) && !/\.(md|txt|py)$/.test(p)) keep.push(p);
const urls = keep.filter(p => fs.existsSync(path.join(root, p))).map(p => files[p] ? `${p}?v=${files[p]}` : p);
const all = crypto.createHash('sha256'); for (const p of keep.filter(p => fs.existsSync(path.join(root, p)))) all.update(p + sha(p));
const BUILD = all.digest('hex').slice(0, 12);
fs.writeFileSync(path.join(root, 'precache.json'), JSON.stringify({ build: BUILD, version, files: urls }) + '\n');
const swp = path.join(root, 'sw.js');
if (fs.existsSync(swp)) fs.writeFileSync(swp, fs.readFileSync(swp, 'utf8').replace(/^const BUILD = '[^']*';/, `const BUILD = '${BUILD}';`));
const bytes = keep.filter(p => fs.existsSync(path.join(root, p))).reduce((s, p) => s + fs.statSync(path.join(root, p)).size, 0);
console.log(`build.json: ${version}, ${Object.keys(files).length} scripts and styles; offline: ${urls.length} files, ${(bytes / 1e6).toFixed(1)} MB, build ${BUILD}`);
