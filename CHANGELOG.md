# CHANGELOG

## v5.16 · 4 Dec 2026 · The game as an installable web app that plays offline (Louis: "Wäre super, wenn man die App offline testen kann und sie etwas flüssiger läuft als im Artefakt")

- **Own site:** the full build (every script, picture and sound, 30 MB) lives in the public GitHub repository `LouisAlexanderH/wunderkammer` and is served by GitHub Pages at https://louisalexanderh.github.io/wunderkammer/. From there it can be installed to the home screen (Android: Chrome, "Install app"; iPhone: Safari, Share, "Add to Home Screen") and runs full screen, outside Claude's viewer.
- **Offline play:** `sw.js` keeps every file of the build in a cache named after the build (`precache.json`, 356 files) on the first visit, then answers from it, so the game starts and plays with no connection. A new build is fetched in the background and used at the next start. Music asks for byte ranges on iOS; the worker answers those from the cache too. The worker registers only on github.io (or with `?sw=1` for a local test), never in the artifact.
- **App look:** `manifest.webmanifest` (name, portrait, full screen, colour #120c07), icons cut from the room's chandelier (`art/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`), iOS meta tags.
- **Fonts kept with the game:** EB Garamond (400, 600, 400 italic; Latin, Latin Extended, Greek for the Insight glyphs) and IM Fell English SC as woff2 files in `css/fonts/` (`css/fonts.css`), both SIL Open Font License 1.1, from Fontsource. The page no longer asks Google's font servers, which also matters for data protection in the EU.
- **Stamp:** `node tools/stamp.mjs [folder]` now also writes `precache.json` and the build id in `sw.js`. The web app's copy (with all art) is stamped before every push.
- **Checks:** parity and golden identical; local install in Chromium at 360, 390 and 412 px, connection cut, reload: room and map start from the cache, all four fonts load, no page errors, no failed requests.

## v5.15 · 4 Dec 2026 · The decor ladder, music in the room, no flash at start (Louis: "Artikelliste bitte entsprechend umsetzen ... Auf dem Startbildschirm ist keine Musik ... blitzt so kurz ein Level durch"; decision U13; 18 credits)

- **Six pieces of decor at the dealer**, each painted on its own with a transparent background (GPT Image 2.5 Flare, 3 credits each, all first try; prompts in `tools/room/decor-prompts.json`), trimmed, toned to its wall and given a contact and a cast shadow (`tools/room/decor-build.py.txt`): a Delft tulip vase on the front window sill (150 Fragments, on sale after 8 places), a grey parrot on a brass perch (Naturalia, 250, after 12), a terrestrial globe (Scientifica, 350, after 16), a sleeping greyhound on the floor in front of the cabinet (front wall, 450, after 22), a lectern with an open herbal (Naturalia, 600, after 28), a half armour on a stand (Mirabilia, 800, after 34). With the cat the ladder costs 2,660 Fragments. Two placements differ from the list: the greyhound lies on the front wall (in Mirabilia every free spot would hide a place), and the armour is a half armour on a low stand (a full suit would cover the lower shelf). Labels: the herbal open at the foxglove, which Leonhart Fuchs named Digitalis in 1542; Archduke Ferdinand II's Armoury of Heroes at Ambras (both checked).
- **Code:** `DECOR_AT` in `ui/room.js` (wall, layer position, tap box, the empty spot's line) replaces the cat's special case: every piece is a layer, part of the turning texture, revealed like a place when bought, with a label; an empty spot says what the dealer will bring and when. Place taps lie above decor taps.
- **Music in the room:** the home scene plays the Cabinet's consort pavan (harpsichord, lute, viols, recorder), which suits the 17th-century room. On phones the music never started there: a touch's pointerdown is not a gesture that may start sound, and the room has few buttons. The sound now also unlocks on pointerup, touchend, click and keydown.
- **No flash at start:** the page shows a dark "Opening the cabinet" cover from its first paint until the room's own opening screen takes over (at most 12 s), so the fight screen behind never shows. Style sheets fetched with their hash replace the old ones only once loaded.
- **Checks:** parity and golden identical; a journey (mix12:34) through the screens matched its headless log, no page errors; buying decor, its reveal and labels checked in Chromium; the home scene plays `cbmap` after a drag.
- **Bot check (`tools/meta.mjs --decor=late`, Artists and mixed decks, 16 journeys):** players who buy decor with what the cards leave own 1 to 1.5 pieces by journey 8, 2 by journey 10, 4 to 5 by journey 16; unspent Fragments at journey 12 fall from 600 to 730 to 175 to 220. The last two pieces wait for places (28 and 34), so the pile grows again from journey 14 (400 to 500 at journey 16).

## v5.14.1 · 4 Dec 2026 · Fresh files on every phone (Louis: "Ich sehe die Änderungen im aktuellen Build nicht")

- The published files were right (all hashes match); the phone kept older scripts in its cache, since every file had the same URL in every build. Now `ui/load.js` (the page's only script tag) reads `build.json` without cache and loads every script and style under a URL with its own content hash: ES modules through an import map, the classic scripts through `window.__wkV` in `ui/boot.js`, the two style sheets by swapping their `href`. A file's URL changes exactly when the file changes, so a phone never runs an older build or a mix of two. Without `build.json` (or after 4 s) the page loads as before.
- `tools/stamp.mjs` writes `build.json` (version and 23 hashes); run it before every publish.
- Checks: parity and golden identical; in Chromium every script and style came with its hash, no page errors; a journey (mix12:9) through the screens matched its headless log.

## v5.14 · 4 Dec 2026 · A stronger grind, the dealer as the one shop, clearer menus (Louis: "der Grind sollte stärker sein ... der Shop aktuell überflüssig ... Menüs unübersichtlich"; picked every recommendation; decision U12)

- **The room fills slowly:** a place needs its deed several times (`n` in `content/collection.js`): 12 wins for the common enemies, 8 for the Rabbit and the Plague, 6 for Vanitas and the Bonfire, 4 for the Thirty Years' War, 3 for the elites, 5 finished Masterpieces per act. Event places need every answer of their event once (`ans`); curiosities count only at the end of a won journey; the first journey, Act III and the three-act win stay single deeds. `engine/collection.js` counts each trigger once per fight, event or journey end (`cnt` in `wk-collection`), `W.colProgress(k)`; an empty place's label shows the progress ("so far 3 of 12"). Saves keep the places they have.
- **Pace (bot v3, 9 players over 50 three-act journeys, answers varied as a player would; `tools/colfreq.mjs`):** 1 place after journey 1, 5 after 5, 15 after 10, 25 after 15, 36 after 30, 40 after 50 (was 7 after 1, 22 after 5). A new player takes about twice as long.
- **Cards cost more:** `PRICE` 80 / 250 / 600 (was 40 / 150 / 400). Bot v3: Philosophers first common on journey 1, first uncommon on 5, first rare on 12 (was 3 and 7); Artists and mixed first common on 2, first uncommon on 5 and 7. From journey 10 Artists and mixed decks have 400 to 700 Fragments unspent: the decor ladder (U13) is meant to take them.
- **The dealer is the one shop:** two tabs, Cards (for sale now, sorted affordable first, filters by discipline, "Still to find") and Decor. Its tag carries the seal (cards and decor the purse buys now). The deck builder only builds: ten places, your cards, and a row "More cards at the dealer". The run's end screens open the dealer.
- **Menus:** the key opens Settings only (sound, music, effects, fast animations), then "Journey" (start a new one) and "For testers" (Playtest, Testing), rules at the end. The Codex has its own book button at the top left of the room and is grouped by act (enemies, events, places, each with a count; an unknown entry says how to unlock it); Chapter I's pages show only once read, so the count is 33 for Chapter II. Closing any sheet brings the room up to date and shows waiting pieces.
- **Testing:** "Earn three random pieces" grants them outright (`W.colGrant`).
- **Checks:** parity and golden identical; a journey (mix12:34, 852 lines) driven through the screens matched its headless log, no page errors; menus and labels checked in Chromium at 390.

## v5.13 · 4 Dec 2026 · The Wunderkammer room is the home screen (Louis: "Top bitte weiter machen"; decisions U3 to U9, U10)

- **Home = the room (`ui/room.js`, `css/room.css`, art in `art/img/room/`):** the four painted walls of style frame v6.1 replace the old cabinet sheet. Drag sideways to turn (WebGL view while turning, the page at rest, same spring, snap and light as the frame); tap a piece for its museum label; a faint arrow names the next wall after a moment of rest. The room fits the screen, cropping at most 4% at each side on tall phones; a soft blur of the wall fills the rest.
- **Menu in the room:** on the front wall only, as tags: "Begin the journey" (or "Continue the journey" with act and Vitality), "Your deck" (seal: cards the purse buys now; opens `deckScreen(true)`), "The dealer". Fragments purse at the top, the key opens a menu with Codex, Playtest, fast animations, sound and volume, "Start a new journey" (banks the old one first), Testing, rules and version. The menu steps aside while you turn or read a label.
- **Collection (`content/collection.js`, `engine/collection.js`):** 42 places, each with one trigger: a fight won against an enemy (`foe:<art>`, bribed enemies do not count), an event answered (`ev:<key>`, the Pieta only for accepting the Patron's Offer), a curiosity carried to the end of a journey (won or lost), a Masterpiece completed in an act, the first journey ended, Act III reached, a journey won through all three acts. Store key `wk-collection` (`got`, `pend`, `decor`); nothing in `W`, so the bots' lookahead earns nothing. Hooks: `endFight` (combat), `evDone` and Plato's Cave, `transitionTake`, `actComplete` and `runDefeat` (`colJourneyEnd`). No rng, no log line: parity and golden identical.
- **Reveal on return:** places earned on a journey wait in `pend`; back home the room turns to each one (nearest wall first), lets it appear out of the light with a chime and sparkles and shows its label marked "New · n more to see". On the way, a toast on the map says a piece was earned; the run's end screen says how many wait at home.
- **The dealer:** decor for Fragments, each piece once (`W.decorBuy`). The cat, 60 Fragments, on sale once 6 places are filled (bot check below); bought, it appears on the window seat.
- **Testing:** a "Wunderkammer room" block: earn three random pieces (revealed in the room), fill every place, empty the room.
- **Meta tool:** `tools/meta.mjs --decor=none|first|late` and new columns: places filled, Fragments unspent, decor owned.
- **Checks:** parity, golden identical. A whole journey (mix12:9, 665 lines) driven through the real screens matched its headless log, no page errors. Screenshots at 360, 390 and 412 wide; turning, reveal, labels, the menu, the dealer, journey start and end checked in Chromium with WebGL (swiftshader).
- **Bot check (bot v3, three acts, 6 players per style, 12 journeys):** places filled after journey 1: 6.5 (Philosophers), 2.7 (Artists, mixed); after 5: 22 to 25; after 12: 34 to 39 of 42. Unspent Fragments pile up from journey 6 (200 to 340) to 1,000 to 1,700 by journey 12, once the budget caps and the rares wait to be found: the late game needs a Fragments sink (more decor, open). The cat bought at once on sale after 0 or 3 places delayed the first card by a journey for Artists and mixed decks; after 6 places it delays nothing (first common journey 1, first uncommon 3 to 4, as without decor).
- Removed: the old home sheet (`cabinetArt`, `#wkDeck` panel). `VERSION` v5.13.

## v5.12 · 3 Dec 2026 · Journeys play all three acts (Louis: balance as in v5.11, "Erstmal weiter"; decision D11)

- **Three acts for players:** `RUN_ACTS` 3. A journey runs The Margins, The Workshop and The Cabinet; after the Thirty Years' War the chapter ends with "The cabinet is full". The home button reads "The Margins, The Workshop, The Cabinet".
- **Testing:** the old switch "Act III after Act II" is now "End journeys after Act II (test)" (store `wk-runacts` 2); an old stored 3 is dropped. The buttons that start in Act II or Act III stay.
- **UI driver (`tools/uidrive.js`):** follows any act transition, not only Act I to II.
- **Checks:** three journeys driven through the real screens matched their headless logs line for line with no page errors: mix12:9 and mix12:34 (to Act III, 665 and 852 lines), mix12:78 (won, all three Guardians, 365 Fragments banked). Parity identical; golden rewritten on purpose (one run now goes on to Act III).
- **Meta pace with three acts (bot v3, v5.11):** two commons after the first journey, first uncommon on journey 3 to 4, first rare on journey 7 (Philosophers); faster than the v4.2 aim of 9 to 11 for the first rare. Left as it is for now (Louis, 3 Dec).

## v5.11 · 3 Dec 2026 · Harder, and the disciplines level (Louis, 2 Dec: "kann ruhig ein bisschen schwerer sein"; 3 Dec: "Bitte entsprechend weiter"; decision log B5)

- **Bot v3 fixed (`tools/bot2.js` `valueFresh`, `tools/bot3.js`):** it compared positions with a Work value left over from another position, so it sometimes ended a turn without playing and undervalued every Work. Against the Plague at 45 Vitality, starter plus Underdrawing and Charcoal went from 65% to 90% won. The v5.10 numbers for Artist decks were too low; card ratings re-measured. The fixed bot is about twice as slow (about 2 s per three-act run).
- **Baseline with the fixed bot (v5.10 content, 100 three-act runs per deck):** 52% over all decks; starter 25%, starter plus Thesis and Socratic Question 60%, plus Fresco and Scaffold 45%, plus Underdrawing and Charcoal 27%; phil6 64%, art6 42%, mix6 37%; budget 12 67 to 76%. The Night Watch killed the most runs.
- **Disciplines:** Doubt cuts enemy damage by 20% (was 25%; `RULES.doubtCut`, texts updated); Charcoal Sketch deals 3, plus 3 with a Work (was 2 / 2); Underdrawing gives 4 Guard a turn (upgraded 6; was 3 / 5).
- **Night Watch:** Command +2 (was +3), Halberd 7.
- **Harder:** Act I enemies +8% Vitality, Mystery and attacks except the Plague (a cliff: +8% on it dropped the starter's Act I from 49% to 10% in v5.10); the Workshop +8% Vitality and Mystery, +10% attacks except the small Censor of the Censor and Landsknecht (the Artists' killer); the Cabinet +8% / +10%. For example Rabbit 48 / 32, Dragon 104 / 37 with Fire Breath 15, Landsknecht 36, Prince 119 / 45 with Blade 22, Musketeer 49 / 21 with Volley 19, the War 311 / 127.
- **After (shipped content, 100 three-act runs per deck):** 33% over all decks (target 25 to 30%). Starter 11% (Act I won 28%); starter plus two commons 32% (Philosopher), 21% (Underdrawing, Charcoal), 17% (Fresco, Scaffold); phil6 41%, art6 32%, mix6 24%; phil12 38%, art12 52%, mix12 63%. Killers: the Plague for small decks, the Censor and Landsknecht, the Bonfire for Artist decks. Noise at 100 runs is about plus or minus 5 points per deck.
- **Meta pace with bot v3 (`tools/meta.mjs --bot=v3 --acts=3`, 8 players per style, 12 journeys):** first journey won 0%, Act I won 13 to 25%; two commons after journey 1; first three-act win on journey 2 to 4; about half won from journey 6 to 9 once the budget reaches 14 to 15. First uncommon on journey 3 to 4, Philosophers' first rare on journey 7.
- **Checks:** parity identical (`V16_RULES` pins Doubt at 25% for the v1.6 cases); golden rewritten on purpose (all acts changed).

## v5.10 · 2 Dec 2026 · A stronger bot, and Acts II and III harder (Louis: "eher zu leicht, insbesondere mit 2 gekauften Karten ... wahrscheinlich ist der Bot einfach nur schlecht")

- **Bot v3 (`tools/bot3.js`, `tools/policy3.js`, `tools/report3.mjs`):** a stronger player as the measuring stick.
  - Fights: for every legal action, and for ending the turn now, it plays the rest of the turn out with bot v2's greedy policy on a copy, lets the enemies act, and scores the start of the next turn. It sees what the enemies' turn really does (statuses, steals, Wither, the Spotlight) and plays draw cards, which bot v2 never valued. Caveat: the copy also reveals this turn's random enemy choices and the next hand; a small advantage over a human.
  - Runs: picks rewards by card ratings (`tools/rate.mjs`: Vitality saved per fight by one more copy, on the default starter, phil6 and art6 decks; `tools/rating-*.json`, noisy at about plus or minus 2), skips cards below a bar that rises with deck size, scrapes the weakest card, upgrades early, rests below 62% Vitality, buys a strong card before a scrape.
  - Same seeds as report.mjs. Two new test decks for new players: `buy2p` (starter with Thesis and Socratic Question) and `buy2a` (Underdrawing and Charcoal Sketch), defined in report3.mjs only.
- **What v3 found (three-act journeys, before the change, 40 runs per deck):** a good player wins 56% over all decks (bot v2: 18%); starter 35% (v2: 3%), starter plus two Philosopher commons 62%, phil6 80%. The curve was upside down: Act I fights cost 9 to 14 Vitality, Acts II and III 4 to 7. Bot v2 measured a weak player, so v5.0's balance targets were read against the wrong player.
- **Acts II and III harder (`content/enemies.js`):** The Workshop +10% Vitality and Mystery, +12% attacks; The Cabinet +18% Vitality and Mystery, +20% attacks (rounded; heals, cups, Blaze, Command, Wither unchanged; the War's Ravage follows Siege to 20). For example Landsknecht 33 / 14, Pike 8; Prince 110 / 42, Blade 20; Musketeer 45 / 19, Volley 17; Leviathan 177 / 65; the War 288 / 118, Muster 25, Siege 20.
- **After (bot v3, 100 three-act runs per deck):** runs won 41% over all decks: starter 20%, buy2p 46%, buy2a 13%, phil6 55%, art6 41%, mix6 23%, phil12 58%, art12 61%, mix12 49%. Two-act journeys (the players' game) are the Act II Guardian column: starter 29%, buy2p 75%, phil6 82%, art6 58%. Acts II and III now cost 5 to 9 Vitality a fight; the Night Watch is the deadliest elite (13 to 17 of 100 runs for Philosopher decks).
- **Open (proposal B5):** two Artist commons make a new deck weaker than the starter (buy2a 13% vs starter 20%; mostly the Plague); stronger Charcoal (3 / +3) and Underdrawing (4 Guard) did not change that in 60 runs (`tools/patches.mjs`), so cards stay as they are for now. Philosopher decks beat mixed and Artist decks by 15 to 30 points.
- **Checks:** parity identical (Act I untouched); golden rewritten on purpose (Act II and III fights and two-act runs changed).

## v5.9.1 · 2 Dec 2026 · Playtest round fixes (Louis, 2 Dec evening)

- **Act II boss on the map:** the Bonfire of the Vanities no longer looks like the Refuge's campfire. Its pictogram is now Savonarola's tiered pyre of vanities (a mirror, a card, a small flame on top), `PICT2.bonfire`.
- **Market purse:** a large, sticky purse at the top of every market shows the Ducats to spend ("312 Ducats to spend · Good only on this journey"); a purchase pulses the number and lets the price fall off it (`.shopPurse`, `SHOP_PAID`).
- **Contract celebration:** a fulfilled contract no longer hides behind a button. After the reward lines the patron's seal stamps down over the reward screen with bell and chime, and the choice waits there: upgrade a card or take the Ducats (`contractCelebrate`).
- **Friends' devices (sound, animations, Insight line):** not reproducible here. iOS 17+ now plays sound even with the ringer switch on silent (`navigator.audioSession.type = 'playback'`). Every playtest log now carries a device line: system, browser (incl. in-app browsers), sound state, reduced motion, framed or not, outline failures and the first script errors (`devLine` in `ui/playtest.js`, `window.__wkDiag`). The log also names Act III correctly.
- **Checks:** browser screenshots of the new pictogram, purse and celebration; no script errors; parity and golden identical.

## v5.9 · 2 Dec 2026 · Music fix (all acts) and Act III animations (Louis: music breaks off in Act III, small animations missing; no credits)

- **Music dropped out after every loop point (all acts, since v5.3):** at the loop the second copy of a track started at gain 0 and was never faded in, so a piece went silent for a whole loop and then came back. `sndSwap` now crossfades the two elements' gains (old to 0, new to 1 over `xf`), and `sndStart` sets the gains of both copies before playing (`ui/sound.js`). Checked in Chrome with a monitor: map, ambience and fight stages loop without gaps.
- **Wave sound mix-up:** v5.8 had redefined `sfx.wave` with the Leviathan's quay sample, so Act I sounds that use the wave (Bury, the Snail) played it too. The sample is now `sfx.seaWave`, used only for the Leviathan.
- **Act III signature moves (`ui/foefx.js`, `sigCabinet`, about a second each, off in Turbo and reduced motion):** Musketeer Volley (muzzle flash at the aimed musket, pale powder smoke, recoil, the beam flares) and Load (ramming nods); Vanitas Wither (petals fall from the rose, she and your Works pale) and Touch (sand from the hourglass); Cardsharp Cheat (a card slips from behind his back into your hand) and Stab (lunge); Inquisitor Interrogate (your Insight drains from his Mystery bar into his raised finger, via `VIEW.obscureStart`) and Sentence (hard step); Captain Command (a ring of light from his hand, the others brighten) and March; Guardsmen Halberd (chop); Leviathan Crush (rise, slam, spray), Tide (a wave runs across the floor), Swallow (sinks and rises); the War's Siege and Ravage (torch flares, embers), Muster (banner sway to three drum beats), Plunder (gold flies to his arm).
- **Ambient life:** now and then the moth from the style frame crosses the beam (`art/img/cb-moth.webp`, cut from the frame) and dust drifts in the light.
- **Checks:** every move played in the browser without errors (slow-motion screenshots); parity and golden identical (view only).

## v5.8 · 2 Dec 2026 · Act III sound (Louis: "gerne mit dem Sound weitermachen"; 104 credits)

- **Music, three original instrumental pieces in an early Baroque idiom (Minimax Music 3.0):**
  - **The map:** a stately Dutch consort pavan in D minor for harpsichord, lute, viols and recorder (112 s loop), with a guardroom ambience under it: a candle crackling, floorboards, distant city bells, light rain (ElevenLabs, 30 s loop).
  - **Act III fights:** battle music in Monteverdi's stile concitato, repeated string notes, harpsichord and theorbo, timpani and a natural trumpet. In three stages like the Workshop's (70%, 85%, 100% tempo, stretched offline with Rubber Band; stage 2 from turn 4 or 60% Vitality, stage 3 from turn 7 or 30%).
  - **The Thirty Years' War:** a grave processional in C minor, sackbuts and natural trumpets, kettledrums and a field drum over an organ drone and a lament bass (67 s loop). The fight opens with a musket shot.
  - Cut on beats with an 8-beat crossfade (`tools/audio/s3-audio.py.txt`), loudness as Act II.
- **Two sampled effects:** a matchlock musket shot (the Musketeers' Volley) and a wave crashing on a quay (Leviathan's attacks); both fall back to the synthesized boom.
- **Code:** `SND_TRACKS` cbmap, cbfight1-3, cbwar, ambcb; `SND_STAGES.cbfight`; scenes `cbmap`, `cbfight`, `cbwar` (`ui/sound.js`); `SND_ACT.cabinet` (`ui/app.js`); `VIEW.fightStart` / `fightEnd` pick them for Act III (`ui/view.js`); `sfx.musket`, `sfx.wave`.
- **Checks:** in the browser the map plays `cbmap`, a fight `cbfight` (still stage 1 on turn 2), the War `cbwar`; no script errors. Parity and golden identical (sound only).
- **Credits:** 104 (three pieces 90, ambience 12, two effects 2). Act III now has all its art and sound; it is still behind the Testing switch.

## v5.7.1 · 2 Dec 2026 · Tighter Insight lines in Act III (Louis: the gold line stood too far off some enemies)

- The traced Insight line of the Act III figures follows the figure more closely: a finer grid (260 instead of 150), less growth (1 cell instead of 2) and only solid paint (alpha above 200), so soft edges no longer push it outwards (`EART[k].tr`, read by `outlineSrc` and `outlineOf`; Acts I and II unchanged).
- The Thirty Years' War traces a mask without the smoke around its legs (`art/img/cb-war-trace.webp`, smooth low-detail areas in the lower half removed).
- The Musketeers retrace when they switch to the aiming pose, so the line fits both poses.
- Checked with the line forced visible in all eight Act III encounters; parity and golden identical.

## v5.7 · 2 Dec 2026 · Act III painted: figures, stages, map, events, places and Masterpiece (Louis: "Top! Bitte weiter"; 96 credits)

- **Still test only** (Testing switch and "Start a journey in Act III"); journeys for players play two acts.
- **Fights (56 credits):** eight new figures in the frame's hand (the frame's veteran musketeer as reference): Vanitas (a pale woman in plum velvet with skull and hourglass), the Cardsharp (yellow and black stripes, a card slipped from behind his back), the Inquisitor (Dominican habit, book, raised finger), the Captain (black, lace collar, crimson sash, commanding gesture), two different Guardsmen (yellow buff coat and morion; blue doublet, gorget and plume), Leviathan (a sea serpent rising from a wave) and the Thirty Years' War (blackened armour, torch, banner, an armful of plunder from an art cabinet). Six new stages that keep the guardroom's layout (crimson curtains, gilt cartouche, ebony table edge): a scholar's study (Vanitas), a tavern back room (Cardsharp), the tribunal of the Holy Office (Inquisitor, also with a Musketeer), a civic guard gateway (Night Watch), a stormy sea at night (Leviathan), the plundered Kunstkammer with Prague burning beyond the window (the War). The Musketeers stay in the guardroom with the frame's two painted poses each: while the musket is aimed (the next move is the Volley) the figure shows the aiming pose. All 14 images were kept on the first try.
- **The Cabinet is now a page act** like the Workshop: stages placed by perspective (`CB_PAGES`, `CB_PAGE_OF`), figures on the floor, the beam behind them, lit and unlit as before, the traced Insight line on every figure; the placeholder ovals are gone.
- **Map (4 credits):** a tall atlas sheet after the Amsterdam map makers of the 1630s: a Dutch harbour with windmills at the foot, the sea with ships and a sea monster, a river up through towns and woods to a castle city at the top, a border of strapwork and garlands (`CBMAP`, rows at fixed heights).
- **Events and places (32 credits):** Pascal's Wager (the stranger with the sealed box by lantern light), The Evil Demon (the philosopher by the green tiled stove, staring at his hands, a horned shadow in the corner), The Still Life (fruit, skull, hourglass, candle, tulip, soap bubble); places: Palimpsest (a canvas scraped, an earlier face beneath), Refuge (an inn by the canal), Find (an open collector's cabinet in moonlight), Market as The rarity dealer (a nautilus cup across the counter), Restoration (a landscape half cleaned of yellow varnish), each with its own text.
- **Masterpiece (4 credits):** "Still life by candlelight", one painted framed still life and five stages derived from it (`tools/art/mpstages-cabinet.py.txt`): dark ground, falling light, objects, highlights, gilt frame. It shows on the end of the chapter.
- **Small:** curiosity icons for the Candle, the Telescope and the Unicorn Horn.
- **Checks:** parity, runs and golden identical (look only). Screens at 360, 390 and 412 px: all eight encounters, the aim pose before a Volley, the Light chip, the map, three events, the places, the end of the chapter; no script errors.
- **Credits:** 96 of the about 100 to 115 planned (GPT Image 2.5 Flare, medium, 4 each; the map 4). Act III has no music yet.

## v5.6 · 2 Dec 2026 · Act III events, the Candle and a second bot round (roadmap next step (b))

- **Three events (Testing only, like all of Act III; proposal E8):** two or three per Act III map, one guaranteed in rows 2 to 4 (`MAP_RULES[3]`: events `wager`, `demon`, `stilllife`; 300 maps: 1 event 35%, 2 45%, 3 20%; each event about equally often).
  - **Pascal's Wager:** Wager (lose 5 maximum Vitality; the sealed box opens at the next Refuge: a rare card or a curiosity, even odds), Bargain (40 Ducats for a random common curiosity), Decline. The Refuge shows what the box held.
  - **The Evil Demon:** Doubt everything (transform 3 random cards into random cards of the same rarity; starters and curses become commons), Keep one certainty (upgrade a Study card), Go back to sleep (heal 10).
  - **The Still Life:** Eat the fruit (heal 20, add Decay), Contemplate the skull (remove a card), Turn the hourglass (the next three fights start with 1 extra ink).
  - Placeholder picture per event: the guardroom in the dark with a gilt oval and initial, until the art batch. Codex entries from checked facts (Pensées published 1670, eight years after Pascal's death; Descartes' stove-heated room, winter 1619, and the evil demon of the Meditations, 1641; vanitas from Ecclesiastes).
- **The Candle (Common, Act III pool):** once each turn you may move the light to another living enemy: a small "Light" chip with a flame stands above every enemy it can move to. Testing: "Start in Act III with the Candle (test)". Bot v2 tries the light on each enemy and plays the turn out on a copy; over 450 Act III fights it saves little (18.6 to 18.2 HP lost, same win rate), so it is a choice for players, not a power spike.
- **Second bot round (fights were short, 4.3 to 4.7 turns):** every Act III enemy has 25% more Vitality and Mystery and hits 10% softer (Guard and Insight removal scale with Vitality and Mystery). Musketeers 38 / 16, Volley 14; Vanitas 69 / 28, Touch 8; Cardsharp 65 / 30, Stab 9; Inquisitor 75 / 30, Interrogate removes 9, Sentence 11 (in the pair 53 / 21, 6 and 8); Night Watch Captain 78 / 36, March 13, Guardsmen 35 / 14, Halberd 7; Leviathan 150 / 55, Crush 16, Swallow 20 Guard, Tide 11; the Thirty Years' War 244 / 100, Muster 21 Guard, Siege 17 (Ravage 17 unchanged).
- **Numbers (bot v2, 300 three-act runs per deck):** Act III fights 5.2 to 5.6 turns (was 4.3 to 4.7), HP lost per fight 8.4 to 9.7 (was 8.0 to 9.5), Act III won in 43 to 56% of the runs that reach it (v5.5: 45 to 59%), the War beaten 69 to 85%; three-act runs won 19% over all decks (was 20%). Acts I and II unchanged (runs identical up to Act III). The events alone, before the scaling, moved Act III won by noise only (43 to 60%).
- **Code:** `engine/run.js` (`wager`, `wagerOpen` at the Refuge, `wagerCanBargain`, `demon`, `demonStudy`, `stilllife`, `RUN.hourglass` passed as `ink` to `newFight`), `engine/combat.js` (`candleWhy`, `setSpot`, `o.ink` sets `P.nextInk`), `content/run.js` (Candle, `MAP_RULES[3]`), `content/enemies.js`, `content/codex.js`, `ui/app.js` (`wagerScreen`, `demonScreen`, `stilllifeScreen`, `cbEvArt`, the Refuge line, the Light chip), `css/main.css`, `tools/bot.js`, `tools/bot2.js` (`chooseCandle`), `tools/adapter.js`, `tools/uidrive.js`.
- **Checks:** parity 357/357 and 14/14 identical; golden rewritten on purpose (the 168 Act III fights changed with the numbers; the other 735 and all 14 runs identical). Screens checked at 390 px: the three events, the wager's reveal at the Refuge, the Light chip in a Musketeers fight (the beam moves to the tapped enemy, the chip disappears for the turn); no script errors.

## v5.5 · 2 Dec 2026 · Act III playable in Testing: the Spotlight on screen (Louis: "Top bitte weiter")

- **Testing:** "Act III, The Cabinet, after Act II: on" makes journeys go on after the Bonfire (store key `wk-runacts` = 3, kept across reloads; other old values are still cleared); "Start a journey in Act III (test)" skips Acts I and II. Act III fights are also in the single-fight list. Players see nothing new (`RUN_ACTS` 2).
- **The look (placeholder, with the approved frame's room):** every Act III fight stands in the style frame's guardroom (A13; `art/img/cb-page-guardroom.webp`, the frame's back layer), no torches or sun. The enemies are gilt oval cartouches with their initial until their figures are painted.
- **The Spotlight on screen:** the frame's beam (`art/img/cb-beam.webp`) stands in the enemy row behind the figures and swings from a high window above the left of the screen to the enemy in the light, 0.55 s, at the start of each turn (`spotBeam()` on every foe render); with a lone enemy out of the light it rests on the floor beside it. The lit enemy is bright with a warm glow and a light ring on its intent; the others drop to about half brightness with a warm rim. The intent bubble says when an enemy stands in the light and that the light moves on next turn. Intents already show the raised numbers (Volley 24, Halberd 12).
- **The Cardsharp's mark:** a marked card in the hand is greyed with a red seal; it can still be inked.
- **Map and texts:** gilt-oval pictograms for the eight Act III encounters on the (generic) map, "The guardroom" at its foot; the page turning into Act III, the defeat line ("The candle gutters out") and the end of the chapter ("The cabinet is full"). The Inquisitor's double encounter is now called "Inquisitor and Musketeer" (shorter on the map). Act III has no music yet.
- **Checked:** Musketeers, Cardsharp and the Night Watch in the screens (beam on turn 1 and 2, the mark, the halved Halberd text), a journey straight into Act III (map, 26 places), no script errors. Parity and golden identical.

## v5.4 · 2 Dec 2026 · Act III, The Cabinet, as rules (test only; Louis: "Sieht hervorragend aus! Die Idee mit dem Licht ist genial! Bitte weiter ausarbeiten")

- **For players nothing changes:** journeys still play two acts (`RUN_ACTS: 2`); Act III is not reachable from the screens yet. It plays headless (bots, `RUN_ACTS: 3` in a content copy) and in the Testing encounter list, with a placeholder look (a dark room behind a crimson curtain, each enemy a gilt oval cartouche with its initial). Its screens (beam, intents, map, events) come next; the approved style frame (A13) is the look to place.
- **The Spotlight (content `SPOT`):** in Act III fights one enemy stands in the beam each turn and takes and deals 1.5 times as much (damage, Insight, its attack; shown in its intent through `atkValue`). The beam moves left to right at the start of every turn and starts on the leftmost enemy; a lone enemy stands in it every second turn. `W.lit(e)`; the view gets `V.spot(i)` if it has one.
- **Enemies (eight encounters, appended to `ENC`):** Musketeers (two, 30 / 13, Load, Aim, Volley 16, staggered), Vanitas (55 / 22, Wither: your Works give 1 less for this fight, Touch 9), The Cardsharp (52 / 24, Cheat marks a card in your next hand: it cannot be played that turn but can be inked; Stab 10), The Inquisitor (60 / 24, Interrogate removes 7 Insight, Sentence 12), The Inquisitor and a Musketeer; elites The Night Watch (the Captain 62 / 29, Command: every enemy's next attack +3, March 14; two Guardsmen 28 / 11, Halberd 8; when the Captain falls the others lose heart and hit at half) and Leviathan (120 / 44, Crush 18, Swallow 16 Guard, Tide 12; every hit that gets through makes its attacks 1 stronger); Guardian The Thirty Years' War (195 / 80, Muster 17 Guard, Siege 19, Plunder; below half Vitality Ravage 17 and Wither, Plunder; Plunder takes a curiosity for the fight, or your last inked card if you have none, and stops at half Mystery).
- **Map:** `MAP_RULES[3]`, the Workshop's shape without contracts; one event place at most (Plato's Cave) until Act III's own events exist. The act transition now works for any act (`transitionTake`: act, act key and map seed `seed + 7919 x (act - 1)`, so Act II is unchanged).
- **Curiosities (Act III pool):** Telescope (Revealed from a third of Mystery) and Unicorn Horn (the first curse each fight is turned away). Candle (choose who stands in the light) waits for the screens.
- **Codex:** entries for the eight Act III enemies, verified facts only (Musketeers of the Guard 1622 and Dumas 1844; vanitas still lifes; Caravaggio's Cardsharps about 1594; Galileo's trial 1633; the Night Watch 1642 and its trimming in 1715; the Amsterdam arquebusiers' hall; Hobbes's Leviathan 1651; Prague 1618 and 1648, Rudolf II's Kunstkammer).
- **Code:** `engine/combat.js` (Spotlight, `ready`, `cheat`, `command`, `wither`, `plunder`, second pattern, Captain, Leviathan, Telescope, Unicorn Horn), `engine/run.js` (transition to any act), `content/enemies.js`, `content/run.js` (`SPOT`, `RUN_ACT_KEYS[3]`, `MAP_RULES[3]`, Act III curiosities), `content/codex.js`, `art/art.js` (placeholder look), `tools/bot2.js` (act2 flag), `tools/report.mjs` (Act III columns).
- **Numbers:** bot v2, 300 three-act runs per deck: Act III won in 45 to 59% of the runs that reach it (Act II: 27 to 64%), the War beaten in 71 to 86% of the runs that reach it (first try 175 / 66 was beaten 90 to 97%: raised to 195 / 80, Siege 19, Ravage 17); three-act runs won 20% over all decks (starter 3%, budget-6 8 to 22%, budget-12 30 to 32%). Act III fights are short (4.3 to 4.7 turns, 8 to 9.5 HP lost): the Spotlight speeds up both sides. Enemies ended by understanding in Act III: 21 to 58%. Parity identical; the old 735 golden fights and 14 runs identical when the Act III cases are left out; golden rewritten on purpose (903 fights).

## v5.3.1 · 2 Dec 2026 · Safety after "die Kämpfe starten nicht mehr" (Louis)

- Louis reported that fights no longer started after v5.3. Not reproduced here: Act I and Act II fights start, also over a real HTTP/1.1 server with a throttled mobile network (2 Mbit/s, 120 ms), and the published files match the tested ones byte for byte. Three guards so sound can never block a fight, and one aid to find the cause:
  - every sound entry point the screens call (`SND.scene`, `SND.warm`, `sndApply`, the stage watch) catches its own errors;
  - the next stage's file loads 6 s into the fight instead of at its start, so it does not compete with the fight's art on a slow connection;
  - a script error now shows as a short toast ("Error: ..."), so a tester can report it.
- Parity, runs and golden identical; one run through the screens matched its headless log; the stages behave as in v5.3.
- Louis, 2 Dec afternoon: "Passt jetzt". Test tools kept in the build for later sessions (save as .py to run): `tools/rangeserve.py.txt` (a local HTTP/1.1 server with Range support; the sandbox can serve the build after all), `tools/fightnet.py.txt` (start a journey and a fight over it on a throttled mobile network), `tools/audio/seam.py.txt`, `fine.py.txt`, `seamsim.py.txt` (loop candidates checked beat by beat at their lag, the end's onset lag, and the player's loop simulated offline).

## v5.3 · 2 Dec 2026 · Workshop fight music in three stages (Louis: "der Anfang ist immer noch zu schnell... Vielleicht können wir 3 Stufen einbauen?")

- **Three stages, three files:** the saltarello at 70% (calm, new, `music-ws-fight-s1.mp4`, 158 s loop), 85% (`music-ws-fight2.mp4`) and 100% of its tempo (`music-ws-fight.mp4`, back from v5.1). Each was stretched offline with Rubber Band, so no stage depends on the browser's time-stretching; the calm stage is also a little quieter (levels .7, .78, .85).
- **When it steps up:** stage 2 from turn 4 or at 60% Vitality, stage 3 from turn 7 or at 30% Vitality. A fight only steps up, one stage at a time; every fight starts calm.
- **How it steps up:** the playing piece speeds up to the next tempo over 1.6 s (an accelerando, pitch kept), then the next file takes over at the same place in the music with a 0.35 s crossfade (measured: within 1 ms of the mapped position). A host that cannot seek starts the next file from its beginning instead. The next stage's file loads while the current one plays.
- The v5.2 continuous tempo and its loop nudge are gone (no longer needed: every stage loops at its own rate of 1). `SND_STAGES` in `ui/sound.js`; `SND.scene(name, fresh)` restarts the stages for a new fight.
- No credits. Act I fights, the Bonfire and the map pieces are unchanged.
- **Checks:** parity, runs and golden identical (sound only); in the browser a Workshop fight starts on stage 1, steps to 2 on turn 4 and to 3 at a quarter Vitality, the handovers land on the mapped place, and the next fight starts on stage 1.

## v5.2 · 2 Dec 2026 · The Workshop's fight music starts calmer and speeds up when it gets tight (Louis: "die Musik beim Kämpfen ist etwas zu schnell ... vielleicht kann die auch so progressiv schneller werden")

- **Slower start:** the saltarello is stored at 85% of its tempo (`music-ws-fight2.mp4`, stretched with Rubber Band at studio quality, same loop scaled by 1/0.85, 130 s). Pitch and key are unchanged.
- **Tension:** the game speeds it back up to the original tempo as the fight gets long or tight: tension rises from turn 3 to turn 7, or from 60% to 20% Vitality, whichever is higher. The playback rate eases toward it in small steps (about 7 s from calm to full), the browser keeps the pitch, and the next fight starts calm again. `SND_TRACKS.wsfight.tempo` is [1, 1/0.85]; `sndTension()` reads the fight and changes nothing.
- **Loop at a raised rate:** the second copy started about 24 ms late when the rate was raised, so it is now nudged into step during the crossfade (measured afterwards: 2 to 3 ms; at the calm rate 0 ms).
- Act I fights, the Bonfire and the map pieces are unchanged. No credits.
- **Checks:** parity, runs and golden identical (sound only); in the browser the piece starts at rate 1, reaches 1.08 on turn 5 and 1.18 from turn 7 or at a quarter Vitality, and loops on time at both rates.

## v5.1 · 2 Dec 2026 · Act II has its own sound; Plato's Cave leaves Act I (Louis: "Bitte entsprechend weiter machen")

- **Music for Florence, three original instrumental pieces in a Renaissance idiom (Minimax Music 3.0, generated 2 Dec):**
  - **The map:** a basse danse in triple time, D Dorian: lute, recorder consort, bass viol, light tabor (110 s loop), with a new ambience under it: a painter's workshop by day, pestle and mortar, a chisel next door, pigeons, the street outside (ElevenLabs, 30 s loop; one loud knock pulled down so it does not stand out on every pass).
  - **Workshop fights:** a saltarello: tabor, cornetts, sackbuts, shawm, lute and viols (110 s loop).
  - **The Bonfire of the Vanities:** a grave processional in D minor: drone, sackbuts, a penitential cornett line, deep drum and a tolling bell (49 s loop). The fight opens with the fire flaring up.
  - Each piece is cut on beats like Act I (`tools/audio/s2-audio.py.txt`); new this time: every loop candidate is also checked beat by beat at its loop lag (chroma, onsets, level) and the end is moved by the measured onset lag (up to 6 ms). In the browser the second copy starts within about 1 ms of its mark. The Bonfire is encoded at 96 kbps because its drum hits overshot in AAC at 80.
  - The Wunderkammer screen keeps the Act I map piece.
- **Two sampled effects:** a fire flare (the Bonfire's Blaze, the Dragon's Fire Breath, the Bonfire fight start) and a black-powder cannon (the War Machine's guns). Both fall back to the old synthesized sounds if the file is missing. The lute sting for events was dropped: the map music runs on under the events.
- **P6, as announced:** Plato's Cave is no longer one of Act I's events; it stays in the Workshop's pool. Effect over 300 runs per deck (same bot, with and without P6): all runs won 36% to 35%; the starter deck loses most (12% to 6%, Act I 36% to 29%), the other decks move within noise. Meta pace unchanged: first uncommon on journey 3 to 5, first rare on journey 8 to 9.
- **Found while measuring, not changed yet:** with 300 runs per deck the Artist budget-6 deck wins Act I 80% (with and without P6), above the 75% cap of G1; the 75% in v5.0 came from 100 runs. Proposed as the next balance step.
- **Credits:** 104 (three pieces 90, ambience 12, two effects 2).
- **Checks:** parity 357 and runs 14 identical; golden file rewritten on purpose (P6 changes Act I's maps) and identical afterwards; two runs through the screens through both acts matched their headless logs; in the browser the Act II map, a Workshop fight and the Bonfire ask for the right scenes and every new file decodes and loops on time.

## v5.0 · 2 Dec 2026 · Journeys play both acts; balance pass; the Bonfire no longer looks cut (Louis: "Mach gerne weiter mit dem Balancing und Testing")

- **Both acts for players:** `RUN_ACTS` is 2, so every journey goes on from the Plague to Florence. The Testing switch "Act II after Act I" is gone (an old stored value is cleared once); "Start a journey in Act II (test)" stays.
- **Balance, bot v2 over 100 runs per deck and both acts (decision B3, inside the gate targets):**
  - The Bonfire of the Vanities: Vitality 125 → 110. It was the Artists' wall (art6 beat it in 59% of meetings, phil6 in 84%); now art6 72%, mix6 64%.
  - Scaffold: "Gain 4 Guard, plus 1 for each Work in play" (was plus 2). Artist decks won Act I too easily (art6 84%, above the 75% cap of G1); now 75%.
  - Result: runs won 37% over all decks (target 35 to 50%), starter 10%, budget-6 decks 21 to 38%, budget-12 decks 51 to 62%; Act I won 32% (starter) to 98%; enemies ended by understanding 31%. Underdrawing at 2 Guard was tried and dropped: it hit mixed decks hardest.
  - Meta pace over 20 two-act journeys unchanged in kind: two or three commons after the first journey, first uncommon on journey 5, first rare on journey 9; Fragment gains and prices stay.
  - I2 (ink) stays open until 2026-12-06, as agreed.
- **The Bonfire's painting (Louis):** its smoke ran off the top of the image, so the figure looked cut and the Insight line drew a flat top. The smoke now dissolves upward in soft cloud edges (`ws-bonfire2.webp`, a new name so phones load it fresh); the Insight line follows the cloud.
- **Checks:** parity 357 and runs 14 identical; golden file rewritten on purpose (Bonfire Vitality, Scaffold, two acts) and identical afterwards; four runs through the screens with the new default (two won through both acts) matched their headless logs.

## v4.9 · 1 Dec 2026 · The Workshop's events, places and Masterpiece are painted (Louis: "Ja bitte weiter")

- **Nine paintings in the hand of the Workshop style frame (A8), all right on the first try, 36 credits:**
  - **Events:** Loved or Feared (a young ruler leans across his table, a red rose and a drawn dagger between his hands), The Dignity of Man (a young scholar with a sheaf of blank theses before a fresco of a ladder from beasts to angels), The Patron's Offer (a banker in a fur-trimmed gown holds out a quill over florins, a balance and a sealed contract).
  - **Places, the five place types in Florence:** Palimpsest (an apprentice scrapes an old panel, an earlier figure shows through), Refuge (a tavern across the river: hearth, soup, bread and wine), Find (a painted wedding chest open in an empty workshop at night, one red portfolio in the moonlight), Market as **The colour seller** (painters bought their colours from the apothecary: lapis weighed on a balance, jars, gold leaf), Restoration (a painter on a scaffold freshens a faded fresco, half bright, half pale).
  - **The Masterpiece:** *Portrait in a landscape*, oil and tempera on panel, an invented young woman with a white carnation before a river valley, in a gilt frame. Its five stages are derived from the one painting, so they align exactly: underdrawing and perspective grid, contour, underpainting, glazes and sfumato, frame. It grows in Workshop fights (until now they showed Egypt's glazed lion) and closes the act on "The fire dies down".
- **Texts:** The Workshop has its own lines for Refuge, Palimpsest, Find, Market and Restoration; Find no longer says "in the sand" in Act II, and a defeat in the Workshop reads "The light fails / The panel stays unfinished" instead of the desert.
- **Code:** `EV_IMG` (events by key, Workshop places as `ws-<type>`) and `MP.workshop` in `art/art.js`; `placeKey`, `placeImg`, `inWs` in `ui/app.js`; the map now warms the next places' paintings and the act's Masterpiece in the Workshop too. Assets: `ev-loved/dignity/patron.webp`, `ws-pl-*.webp` (1056 x 539, WebP 76, 26 to 65 KB), `mp-workshop-1..5.webp` (880 x 605, WebP 78); the stage script is `tools/art/mpstages-workshop.py.txt`.
- **Checks:** parity 357, runs 14, golden 735 + 14 identical; three runs through the screens (two over both acts, through The Patron's Offer, Refuge, Market and Restoration in Florence) matched their headless logs; screenshots of all eight screens and the five Masterpiece stages at 390 px, two screens at 360 and 412 px.

## v4.8 · 1 Dec 2026 · Signature enemy animations, package 2 (Louis: "Bitte weiter", A11)

- **Seven more enemies, each with its own move from the figure, about one second each:**
  - **The Prince, Blade:** the dagger at his hip flashes, a glint runs down the blade, he steps in and cuts. **Lying turns:** at the start of a turn on which his shown move is false, a second image of him slips out and back twice (a hint, nothing more; once Revealed he no longer lies, so it stops).
  - **The Poisoner, Poisoned Cup:** the lid of his cup tips open, thin green vapour rises, curls and sinks toward you; the Poison card then leaves from the cup and floats slowly into your hand with a green glow.
  - **The Rival, Critique:** two flicks of his raised brush, and a red chalk cross falls over your hand. **Imitate:** a ghost of the card you played last appears on his palette, then comes back at you (damage) or sinks into him (Guard).
  - **Viking Raiders, Axe and Sword:** the raised arm winds up behind the head and chops forward and down with a silver arc. **Raid:** the card you inked last flies out of your inkwell into his hands, and he throws it on your discard pile.
  - **Giant Snails, Withdraw:** head and foot slide in under the shell, which settles on the grass. **Crawl:** a slow, heavy push toward you with a wet sheen along the foot.
  - **The Bookworm, Bite:** it pulls into the book, then stretches out of the hole and snaps; paper scraps fly from the hole.
  - **The Plague, Pestilence:** the painted figure carries a bow, not a bell, so it draws and looses a black shaft at you with a trail of miasma; **the toll now sounds on the hit** (before, Pestilence played no toll at all, because the engine hands the view a plain attack), the screen shakes and a dark wave crosses it. The toll on the strike also plays with reduced motion.
- **How:** all in `ui/foefx.js` (`princeBlade`, `princeLieHint`, `poisonerCup`, `rivalCritique`, `rivalImitate`, `vikingSwing`, `vikingRaid`, `snailWithdraw`, `snailCrawl`, `wormBite`, `plaguePestilence`), measured points in `PRINCE`, `POISONER`, `RIVAL`, `VIKING`, `SNAIL`, `BOOKWORM`, `PLAGUE`. `splitPart` can put a part behind the figure (`behind`). Hooks in `ui/view.js`: `give` lets the Poison card start at the cup (`sigGiveFrom`), `pilfered` throws the raided card (`sigPilfered`), `turnStart` calls `princeLieHint`. `far` added for the Vikings, Snails, Bookworm and the Plague. No credits, no new images.
- **Checks:** parity 357, runs 14, golden 735 + 14 identical; three runs through the screens (two over both acts, one Act I with the Basilisk and both Snail encounters) matched their headless logs; real-speed enemy turns against ten encounters (Prince, Poisoner, Rival, Vikings, Snail, Two Snails, Bookworm, Snail and Bookworm, Viking and Bookworm, the Plague) without errors and with nothing left over; recordings of every move at 390 px; fights at 360 and 412 px unchanged.

## v4.7 · 1 Dec 2026 · Signature enemy animations, package 1 (Louis, A11)

- **One move per enemy, driven by the figure itself, about one second each:**
  - **The Bonfire of the Vanities, Blaze:** the pyre leaps, flames climb off its top and flanks and sparks fly on curves into your hand. Flames and sparks grow with the fire level. Once the crowd has turned, the glow sinks and smoke rises instead of sparks.
  - **The Dragon, Fire Breath:** the head (split off the painting at the neck) rears back, then lunges as a jet of fire pours from the painted jaws toward you, with a heat shimmer over jet and figure. **Roar:** the head jerks up, the screen shakes, sound arcs roll out of the jaws.
  - **Landsknechts, Pike:** the first one tilts his pike, draws back and thrusts it forward along the shaft through his fist (as in the style frame v2); the second one, whose pike is painted into the body, thrusts its upper shaft forward along its own axis. **Drink:** the flask (cut from both figures locally) comes off the belt to his lips, tips up and goes back while his head tips back.
  - **The Basilisk, Gaze:** the eye kindles and a grey look falls over your cards, turning them to stone one after another for a moment. The pop now says "Gaze" (it said "Dawn Song").
  - **The Censor, Strike Out (also the smaller Censor):** the quill hand draws back and flicks; a black ink line runs through your hand like a deletion, with a few drops.
- **How:** `ui/foefx.js` (new, loaded between `ui/app.js` and `ui/view.js`): `sigAttack` and `sigAct` take over `VIEW.attack` and `VIEW.foeAct` for these moves; `splitPart` clips a part (dragon head, censor's hand, lk2's pike) off the same image so it lines up exactly and turns or slides; `fxCanvas` draws fire, sparks and smoke on one canvas per move; `heatOn` moves the new `#heat` displacement filter. Measured points live in `DRAGON`, `CENSOR`, `BASILISK`, `LK2` (image fractions). `EART.dragon.far` and `EART.basilisk.far` added for `drawBox`. Two new rig parts `rf` (flasks, `ws-lk1-rig-5.webp`, `ws-lk2-rig-3.webp`) on bodies with the flask painted out (`ws-lk1-rig-1b.webp`, `ws-lk2-rig-1b.webp`); the flask breathes with the body (`rgFlask`). No credits.
- **Rules kept:** the view changes no game state; turbo (UI regression) and prefers-reduced-motion keep the generic motion; a split figure always restores itself (at the latest after 2.4 s).
- **Checks:** parity 357, runs 14, golden 735 + 14 identical; two two-act runs through the screens (Bonfire, Dragon, Censor, Landsknechts among them) matched their headless logs; real-speed enemy turns against all six encounters (Bonfire, Dragon, Landsknechts, Basilisk, Censor, Censor and a Landsknecht) without errors and with nothing left over; recordings of every move at 390 px; fights at 360 and 412 px unchanged.

## v4.6.2 · 1 Dec 2026 · The War Machine fires; art appears together (Louis)

- **War Machine:** it rocks on its wheels every few seconds (`idle-rock`) and a thin smoke rises from the gun that smokes in the painting (`.wisps`). Its attack is no longer the lunge: it settles, fires with a boom, jolts back, muzzle flashes run along its six guns and smoke rolls up from each of them (`cannonFire`, guns in `WM_GUNS`).
- **Enemies on time (Louis: they now came later):** v4.6.1 downloaded the whole act at once and slowed the next fight's figures. Now the next fights' pages and figures load first at high priority; the rest of the act follows one file at a time at low priority, only after those are ready and never during a fight. When a fight opens before its art is decoded, page and figures stay hidden and appear together (at most 1.6 s), so the enemies no longer pop in after the background.
- **Checks:** parity, runs and golden identical; two two-act runs through the screens matched their headless logs; two enemy turns against the War Machine without errors; screenshots of its smoke and its volley.

## v4.6.1 · 1 Dec 2026 · War Machine nearer, art ready in time (Louis)

- **War Machine:** it stood too far back. It is now drawn larger (`ws` 1.55 instead of 1.22) and counts as one person, so it stands near the front on the road between the frame's columns.
- **Backgrounds on time:** when the map opens, the next fights' pages and figures are fetched and decoded and kept ready (`warmArt(u,true)`, the 16 most recent); every other fight of the act downloads in idle time (`warmAct`), and with two acts the Workshop map too. The Act I map loads while the home screen shows. A page or map that is still loading fades in instead of popping.
- **Checks:** parity, runs and golden identical; two two-act runs through the screens matched their headless logs; War Machine at 360, 390 and 412 px.

## v4.6 · 1 Dec 2026 · Cleaner fights (Louis's notes on v4.5)

- **Placement before frame (Louis: "They should not float in the air"):** a Workshop stage is now placed by its own perspective. Each stage has a horizon (`hz`) and a nearest floor line (`fmax`); the stage is set so the figure's feet stand on the floor and a person's eyes sit on the horizon, and it grows when a figure would be too big for the room. The War Machine counts as 1.6 persons and the Bonfire as 2.2 (`hgt`), so they stand further back. Pairs no longer push the page in: for the width only a third of the frame's margin stays free (Acts I and II), so two figures keep the size the room gives them. The insular page now sets names light.
- **Idles:** people breathe with their feet planted (`idle-stand`, no lift, no sway); the War Machine stands still; the Bonfire flickers (`idle-flame`); Act I's Plague no longer slides. Figures in one fight breathe out of step.
- **Hits:** a scratch cuts in harder and faster, holds a moment and fades; nothing stays on the figure. The growing cracks are gone on the painted pages.
- **Insight:** the traced gold line appears only when Insight is gained (and when an enemy is understood), then fades; the Mystery bar carries the state.
- **Fight brief (Louis: no "Tap a card..." every time):** the controls hint shows once, in the first fight ever (`wk-hint-done`). Every fight instead opens with a brief over the foot of the stage: each enemy's name and what it does, and in a run the contract. It folds away with the first action or a tap; the layout does not move. The trait line under the enemies is gone: tap an enemy's name for its trait.
- **Contracts:** no longer on screen all the time. Stated in the brief, then a wax seal under the menu button (tap: goal and how it stands, e.g. "Turn 3 of 5"); the seal greys with a short note when the contract breaks; the pause menu lists it. The pause menu header now names the act ("Chapter II · Act II · The Workshop").
- **Bar:** a lighter top bar over the painted pages, so the frame shows under it.
- **Checks:** parity, runs and golden identical; five two-act runs through the screens matched their headless logs; screenshots at 360, 390 and 412 px of both acts, a hit and an Insight gain, the brief with a contract and the name tip.

## v4.5 · 1 Dec 2026 · The Workshop's fights are painted (Louis: "Ja Bitter weiter")

- **Act II fights (test switch only):** the stone tondi give way to painted figures in the hand of the approved style frame (A8): the two Landsknechts as rigs (the frame's cut-outs: body, head, pike, fist; body, head), the Censor, the Poisoner, the Rival, the Prince, the War Machine and the Bonfire of the Vanities as single figures that breathe or sway. Each fight has its own stage behind the same carved frame and carpet: the ideal square (Landsknechts), a chancery library (Censor and the Censor with a Landsknecht), a banquet loggia at dusk (Poisoner), an unfinished frescoed hall (Rival), a palace courtyard at night (Prince), the siege camp in the hills (War Machine), the Piazza della Signoria at night (Bonfire).
- **Landsknecht pair:** the second Landsknecht is now FOES `landsknecht2`, the same enemy with the frame's second figure as skin, set on the left so the pair faces inward. Pattern offsets are keyed by art, so fights are unchanged.
- **Code:** `WS_PAGES`, `WS_PAGE_OF` and the Workshop `EART` entries in `art/art.js`; `marginsWall` picks the page table by act; `rasterAct()` and a new `pageAct()` cover the Workshop; daylight wash `.wsSun` instead of the candle; the next fights' stages and figures are warmed like Act I's. Names are set light on every stage (dark names read as grey on the mid-toned floors). A single enemy with a name over 20 letters keeps it on one line (`.fname.long`), so the Bonfire's Fire chip no longer runs into the trait line.
- **Assets:** 6 figures (640 px long side, WebP 74, 27 to 75 KB), 6 rig parts, 7 stages (900 x 1603, WebP 72, 74 to 204 KB), about 1.2 MB in all. 12 new images with Scenario (48 CU).
- **Checks:** parity, runs and golden identical (357, 14, 735 + 14); three two-act runs through the screens matched their headless logs (two won, one lost to the Bonfire); screenshots of all eight Workshop encounters at 390 px and four of them at 360 and 412 px.

## v4.4.1 · 1 Dec 2026 · No places in the Arno (Louis: "jetzt sind ja einige Dinge im Wasser")

- **Act II map:** every row now has its own height (`WSMAP.ys`): the start on the hillside road below the gate, the wall, two rows of gardens and palaces, one row on the Ponte Vecchio (at the height that clears its arches), two rows on the river banks, the city and the Signoria square. In the two river rows the places stand on the banks in lane order (`WSMAP.banks`, `bankSlots`: two left and two right at most, a third on the wider left bank); the wide water below the Ponte Vecchio stays free and the paths cross it. Checked on 200 generated Act II maps: no place centre on water (before: 543 of 4,958).

## v4.4 · 1 Dec 2026 · The Workshop's map: Florence after the Chain Map (Louis: "Ja bitte weiter")

- **Act II map (test switch only):** the placeholder city plan gives way to a painted sheet, a tall bird's-eye view of Florence as a hand-coloured woodcut after the Chain Map of the 1480s: the city gate in the southern hills at the bottom, a draughtsman sketching on the hillside, gardens and palaces, the Arno with four bridges (the nearest lined with shops), the city, and at the top the great square beside the palace tower with the dome behind it, where the Bonfire waits. A chain with a padlock runs round the sheet, as on the original. One image, 5 credits, first try.
- **Code:** `mappaMap` and `mappaCamera` take a sheet config (`MAPPA` for The Margins, new `WSMAP` for The Workshop, chosen by `mapCfg()` from `W.runAct()`), so both acts share the scrolling journey, the "Whole map" view and the camera. Contract seals now show on these painted maps too. `art/img/map-workshop.webp` (960 x 2667, about 660 KB).
- **Testing:** a new button "Start a journey in Act II (test)" in the Testing sheet starts a journey straight on the Florence map (no Act I first, no curiosity), so the Workshop can be checked in a minute. `grantCurio` now ignores an empty id.
- **Checks:** parity and golden unchanged; two two-act runs through the screens matched their headless logs; screenshots at 390 px (journey, middle, top, whole map).

## v4.3 · 29 Nov 2026 · Act II, The Workshop, as rules and enemies with a placeholder look (Louis: "Ja, bitte entsprechend fortfahren")

- **For players nothing changes:** a journey is still Act I only (`RUN_ACTS: 1`). Testers switch Act II on in Testing ("Act II, The Workshop, after Act I: on"; store key `wk-runacts` = 2, read by `W.runActs()`); the next journey then continues after the Plague into The Workshop (Chapter II, Act II, Florence). No credits spent: enemies show a stone tondo with a coloured Roman initial on a pietra serena arcade, the map is a sepia city plan on parchment, the events have no picture yet. Painted art waits for a style frame Louis approves.
- **Enemies (eight encounters, appended to `ENC` so the old fight cases keep their seeds):** Landsknechts (two mercenaries, 30 / 13, Pike 7 and a heal; can be paid off), The Censor (50 / 20, Redact deals damage and Numbs, Strike Out), The Poisoner (50 / 22, the Poisoned Cup puts Poison in your hand: lose 2 Vitality at the end of each turn until you ink it), The Rival (55 / 24, Imitate copies your last card of the turn, its damage at you and its Guard for itself), The Censor and a Landsknecht; elites The Prince (100 / 38, a liar: every second shown move is false until Revealed) and the War Machine (112 / 36, Stone 4, Advance and Cannonade); Guardian The Bonfire of the Vanities (125 / 48, Blaze 3 per fire level, the fire rises every turn until you bring it to half its Mystery; Burn throws your strongest Work into the discard pile).
- **Contracts:** three fight places per Workshop map carry a patron's seal with a goal (understand every enemy, win within five turns, win without inking a Strike, finish a Masterpiece). The map's place card and the fight show the goal; fulfilled, the reward screen offers an upgrade or 40 Ducats (taken as Ducats if you move on). The Florin doubles contracts.
- **Mercenaries:** during your turn a Landsknecht shows "Pay 30" when your purse allows: he leaves the fight. A fight won only by paying gives no card and no Ducats (Fragments still count); the summary lists enemies paid off.
- **Events:** Loved or Feared (heal 15 and a 20% cheaper next Market, or three fights that start with Doubt, or both and then lose 12 Vitality), The Dignity of Man (transform two cards into uncommons of a discipline you choose, or into commons for 60 Ducats, or upgrade one), The Patron's Offer (a rare Artists card and 80 Ducats with the curse Obligation, or a double contract on the next fight, or nothing); Plato's Cave stays in the pool. Codex entries for all eight enemies and three events (verified facts only).
- **Curiosities:** Florin (doubles contracts), Camera Obscura (see the next move too, like the Wedjat Eye), Leonardo's Notebook (the first When inked effect each fight triggers twice), Movable Type (copy a deck card instead of taking a reward card), Gilded Frame (Guardian's: each Work acts once when played, draw one card less on turn 1).
- **Fixes on the way:** Poison now arrives in the hand as a card that can be inked (the UI-driven run found it missing from the hand); the place card's contract line wraps cleanly at 360 px.
- **Code:** `engine/combat.js` (`trueIntent`, liar and imitate intents, fire level, `heal`, `cup`, `burn`, attack with Guard, `contractResult`, `canBribe`, `bribe`), `engine/run.js` (contracts on the map, `contractTake`, `takeCopy`, `loved`, `dignity`, `patron`, `shopPrice`, `removePrice`, `runActs`, `runAct`), `content/enemies.js`, `content/run.js` (`MAP_RULES[2]`, `RUN_ACT_KEYS`, `CONTRACT_PAY`), `content/cards.js` (Poison, Obligation), `ui/app.js` (map, chips, intents, reward, events, Testing toggle), `art/art.js` (placeholder look). The bots and the UI driver know the three events.
- **Numbers:** bot v2, 40 two-act runs per deck: Act I won 76%, run won 36% (starter 5%, phil6 40%, art6 18%, mix6 15%, budget-12 decks 50 to 68%); 31% of enemies understood. The Bonfire is the Artists' wall (Guardian beaten in 58 to 67% of the Artist runs that reach it). Parity identical; the old 567 golden fights identical when the Workshop cases are left out; golden rewritten on purpose (735 fights). Seven two-act runs through the screens (Patron, Loved or Feared, Dignity of Man, Poisoner, both elites and the Bonfire among them) and four one-act runs matched their headless logs.

## v4.2 · 29 Nov 2026 · A run is Act I only: Egypt leaves the run (Louis, decision D9)

- **Why:** Egypt belongs before the Middle Ages (Chapter I, with the Cave); after The Margins it broke the journey through the epochs. It was only standing in for Act II until The Workshop exists.
- **The run ends after the Plague** (`RUN_ACTS: 1` in `content/run.js`; `runAfterFight` in `engine/run.js` ends the run at the last act's Guardian). The end screen is "The last page", with the finished Masterpiece page (the initial D) and a line that the next book, a workshop in Florence, is not yet bound. The Wunderkammer's journey button says "Act I: The Margins". Egypt, its enemies, events and curiosities stay in the code for Chapter I, like the Cave; content without `RUN_ACTS` (the v1.6 copy) still plays two acts, so the parity check is untouched. The Golden Bull (offered at the act transition) is out of reach until Act II exists.
- **Fragments:** a won run now adds 40 (`FRAG_GAIN.won`), so the pace per journey stays where v4.0 put it although a journey is about half as long: bot v2 over 20 journeys, two or three commons after the first, the first uncommon on journey 3 to 5, the first rare on journey 9 to 11 (without the bonus: 5 to 6 and 13 to 14).
- **Numbers:** bot v2, 60 runs per deck: runs won = Act I won, 75% over all decks (starter 28%, phil6 68%, art6 82%, mix6 57%, budget-12 decks 97%); 28% of enemies ended by understanding. Golden file rewritten on purpose (fights identical; 11 of 14 runs ended in Act II before); parity identical. `tools/bot2.js` counts a run that ends at the Act I Guardian as Act I won. Four runs played through the screens matched their headless logs.

## v4.1 · 29 Nov 2026 · The Act I places, painted (Louis, decision A7)

- **Five miniatures** from the same Book of Hours for the places of The Margins, which still showed the Cave's or Egypt's drawings: Palimpsest (a monk scraping an old page, an older painting showing through), Refuge (a pilgrim at the fire in an abbey guest house, a brother bringing soup and bread), Find (an open book chest in an empty scriptorium at night, one red volume inside), Market (a fair stall at the abbey gate: vellum, pigments, quills), Restoration (an illuminator laying gold on a faded border, one page bright, one still pale). GPT Image 2.5 Flare, 1536 x 784, the style frame's page as reference, each on the first try: 20 credits (Scenario total 435, 1,065 left).
- **Act I texts:** Palimpsest "A monk scrapes an old page clean to write on it again", Refuge "The guest house of an abbey", Find "In an empty scriptorium a book chest stands open", the Market becomes "Fair at the abbey gate", Restoration "An illuminator lays fresh gold on a faded page"; the defeat screen says "The candle goes out" in Act I and "The lamp goes out" in Egypt (it said the Cave's line everywhere); Egypt's Find no longer speaks of a cave. Egypt keeps its drawings and its Market.
- **Codex:** visiting the Palimpsest in Act I adds the entry Palimpsest (the Archimedes Palimpsest: overwritten as a prayer book in 1229, seen by Heiberg in 1906, read with X-ray imaging since), quietly, with a toast.
- **Code:** the paintings sit in `EV_IMG` under the place types (`pal`, `refuge`, `find`, `shop`, `resto`; files `art/img/pl-<type>.webp`, 1056 x 539, 110 to 130 KB). `actOne()` in `ui/app.js` picks painting and text; the map now warms the paintings of reachable places as well as events. No rule changed: parity and golden identical; nine runs through the screens (five seeds that visit Palimpsest, Market, Restoration and Find in Act I among them) matched their headless logs.

## v4.0 · 29 Nov 2026 · Ducats, and a deck builder that shows what Fragments buy (backlog 1.3, decisions D5, M1, M2; Louis's request)

- **Two currencies.** Ducats are the run purse (D5): a won fight pays 10, 25 or 40 by tier, doubled unless every enemy fell to understanding, exactly what the run's Fragments paid before. They buy at the Market (same prices: common 35, uncommon 60, rare 100, curiosity 90, removal 75 +25) and pay in events (The Razor +40, The Dance of Death -50, the Weighing +60). What is left at the end of the run is lost. Fragments are now the Wunderkammer currency only (M1): 10 per Regular fight, 25 per elite, 40 per Guardian, the same for force and understanding, banked when the run ends, also after a defeat or when it is abandoned (`FRAG_GAIN`, a won-run bonus `won` set to 0). A new save starts with 40 Fragments (`START_FRAG`), one common's worth.
- **Wunderkammer prices** (M1): common 40 (unchanged), uncommon 150 (was 80), rare 400 (was 150); uncommons and rares still go on sale only once taken on a journey. New `tools/meta.mjs` lets bot v2 play 15 journeys in a row per style, banking Fragments, unlocking in its wish order and rebuilding its deck: two or three commons after the first journey, the first uncommon on journey 3 to 5, the first rare on journey 9 to 11 (12 players per style). A new human will be slower.
- **Deck builder** (M2): the Wunderkammer screen keeps the cabinet and the journey buttons; the two tabs (Starter deck, Collection) give way to one panel, "Your starter deck", with the ten cards fanned out, cards and budget, and a pulsing line "Enough Fragments for N new cards" (or the next card and its price). It opens the deck builder: the ten cards on top with the meters; "Your cards" with − and +; "For sale" with prices, the ones you can pay for first and glowing; "Still to find" folded away. The deck now always holds ten cards: + puts a card in for a starter card, − gives its place back to one, a starter's − and + swap it for another starter, and a card the budget does not allow says why. Unlocking a card puts it straight into the deck when the budget allows ("Thesis unlocked and in your deck (for a Rebuttal)"). A tapped card offers Put in deck (for which starter), Take one out, Swap for, or Unlock with what is missing. Old saves with fewer than ten cards are filled with starter cards.
- **Pointers to the builder:** the reward screen says when a found uncommon or rare is now on sale; the end of a journey shows Fragments banked, Ducats left behind and what the purse buys, with a button "Unlock cards for your deck" straight into the builder; the tester guide explains Ducats and Fragments; the playtest log adds Ducats left.
- **In the run:** the map header shows Ducats with a coin; the reward screen lists Ducats (doubled by force) and Fragments separately; the Market and the three events say Ducats; abandoning a journey says the Fragments are banked and the Ducats lost.
- **Code:** `engine/meta.js` gains `deckPut`, `deckTake`, `deckSwap`, `deckFill`, `addWhy`, `wouldReplace`, `affordable`, `affordCount`, `priceOf`, `owns` (the starter mix `STARTER_MIX` decides which starter goes out or comes back). `engine/combat.js`: `fightDucats` (the old formula) and `fightFragments` (by tier). `RUN.duc` holds the purse; a run saved before v4.0 moves its purse into `duc` and keeps it as the Fragments it would have banked. The bots read the purse through `purse(R)` in `tools/bot.js`; the log label stays "frag" so the v1.6 reference still compares. `ui/app.js`: `wkScreen` rewritten, new `deckScreen`, `deckIn`, `deckOut`, `deckBuy`, `deckZoom`, `deckNudge`, `endDeckBtn`, `ducIc`; coin icon in `art/art.js`.
- **Numbers:** in-run economy unchanged, so parity, golden fights and golden runs are identical (golden file not rewritten). Bot v2, 40 runs per deck: Act I won 76% over all decks, runs won 38% (as v3.8 and v3.9). Four whole runs played through the screens (`tools/uidrive.js`) matched their headless logs.

## v3.9 · 29 Nov 2026 · Act I sound (proposal S1, Louis approved up to 150 credits)

- **Music:** three original instrumental pieces in a medieval idiom (Minimax Music 3.0, generated 29 Nov): the map (recorder and lute over a hurdy-gurdy drone, 162 s loop), fights (frame drum, vielle, shawm, 106 s loop) and the Plague (low drone, bell tolls, 71 s, the whole piece). The map piece also plays on the Wunderkammer screen; Egypt and the Cave stay without music. Every piece was cut on beats (`tools/audio/s1-audio.py.txt`, librosa beat tracking plus a chroma match) so that the loop point and the start fall on the same beat; two `<audio>` elements take turns and crossfade there in time (measured offset in the browser: under 5 ms), so the loop never depends on gapless decoding.
- **Ambience:** a scriptorium loop (candle crackle, a creaking bench, distant birds; ElevenLabs Sound Effects v3, 30 s) under the map, events and the Wunderkammer screen.
- **Effects in the Act I voice** (ElevenLabs Sound Effects v3): page turn (drawing a card, map travel, Codex and reward flips), quill scratch (inking), parchment tear (a hit, pitched lower for heavier hits), gold shimmer (Insight, louder with the tier; Revealed), wax seal (a Work is placed), small bell (victory), deep toll (the Plague appears and on Pestilence), chain (Raid and Pilfer). Every other sound stays synthesized. When a file is missing or does not decode, the synthesized sound plays instead (checked by blocking files in the browser).
- **Screens and fades:** `SND.scene()` picks music and ambience per screen: Wunderkammer and Act I map (map piece and scriptorium), an Act I fight (fight piece), the Plague (its piece and a toll), after a victory back to the map piece, after a defeat silence. Fades 1.2 to 2.5 s. The map warms the fight piece and, when the Guardian is reachable, the Plague's.
- **Settings:** the Sound switch in both menus now has Music and Effects sliders below it (stored as `wk-vol-music`, `wk-vol-sfx`; default 70% and 100%). Sound off stops music and ambience. Everything pauses when the phone locks or the tab hides.
- **Loading:** effects (8 files, 100 kB) load at the first tap; a piece of music only when its screen needs it. Music is AAC in MP4 at 80 kbps (map 1.7 MB, fight 1.1 MB, Plague 0.7 MB), ambience 0.25 MB. Loudness: music -16 LUFS (map -19.5, a quiet piece), ambience -26 LUFS, effects levelled to each other and set against the synthesized sounds, which keep their old levels.
- **Code:** new `ui/sound.js` (classic script before `ui/app.js`): audio context, buses for music and effects, the synthesized voice (`noise`, `tone`, moved from `app.js`), samples (`SND.fx`), tracks and scenes. `sfx` gained `draw`, `quill`, `tear`, `shimmer`, `seal`, `victory`, `toll`, `chain`, each falling back to the old sound. `setMuted()` replaces the four mute toggles. Engine untouched: parity, golden file and bot numbers unchanged.
- **Credits:** 111 of the approved 150 (music 3 x 30, ambience 12, effects 9). One fight-music job failed at the provider and was refunded. Before release: check the licence terms of MiniMax and ElevenLabs for commercial use (S1).

## v3.8 · 29 Nov 2026 · Act I curiosities (backlog 2.2, designs from the Chapter II tab)

- **Five curiosities of The Margins** replace the Cave's in Act I: Ultramarine (the first Study card each fight costs 0), Hourglass (draw 2 more cards on the first turn of each fight), Pilgrim Badge (events on the map are no longer hidden: the map names them), Book Chain (enemies can no longer return your inked cards; the Raid's bubble says so) and the Plague's Golden Bull (+1 ink per turn; Requires conditions need one more card in your inkwell).
- **Where they come from:** Act I elites drop one from the act's pool (`ELITE_CURIO`, falls back to the Cave's when it is empty); the Market sells one from the current act's pool (`ACT_CURIO`); after the Plague you choose between the Golden Bull (`BOSS_CURIO`, marked "the Guardian's") and one from the pool. Boss curiosities never drop elsewhere. The transition shows each curiosity with its icon and its real object. Five new icons.
- **Numbers:** bot v2, 200 runs per deck: Act I won 77% over all decks (unchanged); runs won 38% (v3.7: 43%). The Cave's curiosities the bot used to carry into Act II were stronger in its hands than these: Pilgrim Badge gives the bot nothing (it does not read the map), Book Chain only matters against Raid and Pilfer, and the Golden Bull's ink often stays unspent because cards, not ink, run out first. Taking the pool curiosity instead of the Golden Bull gives the bot 35%. Kept: the run should feel like a grind, and a human reads the map. Golden file rewritten on purpose; parity identical.

## v3.7 · 29 Nov 2026 · Everything explained in place (backlog 2.4, Louis's playtest)

- **Tap to read:** an enemy's move, every status chip (Revealed, Guard, Doubt, Roused, Enraged, Halves damage, Reflects, Water, Risen, Stone, Hour, and the new chips Gaze and Legible), both enemy bars (Vitality, Mystery), and your own Vitality, Guard, Faith, Numb and humours now open a small bubble: what it is, what it does, and what it means if you end your turn now (for example "your 5 Guard blocks 5, you lose 4 Vitality from this attack", "Its next attack: 9 instead of 12", "7 more Insight to understand it"). With several attackers the move bubble adds the total.
- **No accidental openings:** only these small markers open a bubble; tapping the figure still just picks the target. The bubble never takes taps, so playing goes on; the next tap anywhere closes it, a second tap on the same marker too. The enemy move toast is gone.
- **Cards:** holding a card shows its full face as before; its glossary now also explains Guard, Insight, Revealed and Requires where the card uses them.
- The first-turn hint mentions the new taps. No rule changed: parity and golden identical.

## v3.6 · 29 Nov 2026 · The Act I Masterpiece, painted (backlog 2.3)

- In The Margins the Masterpiece is now an illuminated initial D in the style of the fight pages: a tonsured scribe writing inside the gold letter, blue and rose acanthus, and a border with a trumpeting monkey, a snail, a bird and a hare. Its five stages follow the Chapter II design: ruling and sketch, ink contour, burnished gold, colour, border with drolleries. Each new stage fades in over the one before; the caption reads "Initial D · <stage> · n / 5", and the finished page opens the Masterpiece moment as before.
- One painted image (GPT Image 2.5 Flare, 1536 x 1024, the style frame's page as reference, first try, 4 credits; Scenario total 304, 1,196 left). The four earlier stages are derived from it locally, so all five sit exactly on top of each other: the border is separated by its connection to the frame line; the bare vellum is the page's own tone; the ink is the thin dark lines; the gold is the gold hues; ruling lines are drawn in. Script: `tools/art/mpstages.py.txt` (Python, like tools/trace.py.txt).
- `MP.margins` in `art/art.js`, `art/img/mp-margins-1..5.webp` (13 to 105 KB); the map fetches them when the run deck holds a Masterpiece. Egypt keeps its drawn falcon; other acts keep their SVG stages.
- No rule changed: parity and golden identical.

## v3.5 · 29 Nov 2026 · Every card can be upgraded (Louis, decision R1)

- **29 new upgrades:** Strike, Guard and Study cards with a number keep the general rule (+2 damage, +2 Guard, +1 Insight); every other launch card now has one upgrade of its own, one clear job worth about a third of an ink: +1 to its main number (Fresco 6, Relief 3, Underdrawing 5 Guard, Frieze 3 to all, Altarpiece 5 to all, Gates of Paradise 7 Guard, Mosaic 4 per Work, The Academy 3, The Lyceum 4, Aporia 2 Doubt, Epoché 3 Doubt to all, Commission 3 ink, Masterpiece starts at 2), cost -1 (Recollection, Votive Figure, Patron, Peripatetic School, Socratic Irony, Apprentice, Final Touch 0; Wax Tablet, Guild, Grand Workshop 1), or one more card drawn (Second Draft 3, Dialogue 3 or 4, Pigments 2; Blot, Fresh Ink and Workshop draw 1). Full list in the Card pool tab. Synthesis is made in the fight and needs none.
- **How it works:** the upgrades live in `UPGRADES` in `content/cards.js` (`text`, `tag`, `cost`, `play`, `tick`, `endTick`, `per`, `start`); an upgraded card reads its definition with those fields laid over it (`D` in `engine/combat.js`), so cost, text, summary and effect change together. `canUpgrade` and `upgradedText` are shared by the engine, the screens and the bot; content without upgrades (the v1.6 reference) falls back to the old rule. Refuge, Restoration, Plato's Cave and the Scribe offer every card that has an upgrade; selected cards show their upgrade in the picker.
- **Numbers:** single-fight screen (bot v2, two copies in the starter shell and in the card's own shell, every Cave, Egypt and Margins encounter, 3 seeds): each upgrade saves 0.5 to 6 HP per fight, the most on weak cards (Wax Tablet, Grand Workshop). Whole runs (300 per deck, the bot upgrading its newest card): Act I 76% and runs 44% over all decks, the same as without the new upgrades (77 / 44%), because a run holds only a few upgrades. Parity, golden fights and golden runs identical.

## v3.4.1 · 29 Nov 2026 · Event paintings (Louis, decision A6)

- The three Act I events open with painted miniatures from the same Book of Hours instead of placeholder drawings: the donkey between two haystacks under a gold sky, the friar holding out his razor before a vermilion diaper window, and the Dance of Death leading pope, king and peasant across a churchyard. GPT Image 2.5 Flare, 1536 x 784, the style frame's page as reference, each on the first try: 12 credits (Scenario total 300, 1,200 left).
- `art/img/ev-<key>.webp` (1056 x 539, 100 to 140 KB), listed in `EV_IMG` (`art/art.js`); the map fetches the paintings of reachable events in the background, like the fight pages.
- No rule changed: parity and golden identical.

## v3.4 · 29 Nov 2026 · The three Act I events, an Insight line for every figure (roadmap; Louis's playtest)

- **Three events in The Margins** (designs from the Chapter II tab; `bales`, `razor`, `dance` in `engine/run.js`, screens in `ui/app.js`, Codex entries in `content/codex.js`). The reference is never named on the screen; the Codex reveals it afterwards.
  - *Two Bales of Hay:* choose by chance (one of two hidden rare cards at random), reason it through (lose 6 Vitality, see both, take one), or lead the donkey away (heal 8). The two rares are drawn once per place and kept, so both screens show the same pair.
  - *The Razor:* shave (remove 1 card), shave to the bone (remove 2, lose 12 Vitality), or keep your beard (40 Fragments).
  - *The Dance of Death:* join (lose 4 maximum Vitality, gain Memento), pay the piper (50 Fragments, remove a curse), or watch (nothing).
  - Ducats are not built yet: the money choices pay and cost Fragments, at the designed numbers.
- **Act I map:** events are drawn from the three new ones and Plato's Cave (until P6 moves it to Act II); one or two per map (was exactly one). On 2,000 maps: 1 event on 49%, 2 on 51%, each of the four on 36 to 40% of maps.
- **Insight line:** the gold line that draws itself as you study an enemy was one arch, cut for the cave bear, around every figure. Figures without a hand-drawn line now get their own, traced from the figure's outline when the fight opens (alpha read into a 150 px grid, widened 2 px, largest shape followed and smoothed). It sits in the image's own coordinates, so it follows twin and wide scaling and the rabbit's rig; a steady 2.6 px line. Applies to all Margins figures and the Egypt figures that used the arch; the bear, the ice ridge and the stele keep theirs.
- **Bot and tools:** event choices for bot v1/v2 (`tools/bot.js`), the engine adapter and the UI driver; `tools/ink.mjs` gains two variants for the ink question (Starters give no ink; Starters cannot be inked).
- **Numbers:** no enemy or card changed; fights parity and golden fights identical (357, 567). Golden runs rewritten on purpose (the map draws differently). Bot v2, 150 runs, careful route, Act I won / run won: starter 39 / 9%, phil6 75 / 43%, art6 86 / 41%, mix6 61 / 21%, phil12 88 / 53%, art12 95 / 63%, mix12 95 / 73%, all 77 / 43% (v3.3: 76 / 44%). At 400 runs, Act I is unchanged and weak decks win 3 to 5 points fewer runs: the new events give less than Plato's Cave (two free upgrades), which now appears on fewer maps. Kept on purpose (the run should feel like a grind). Three UI-driven runs through Bales, Razor and Dance equal their headless logs.

## v3.3 · 28 Nov 2026 · A page per enemy, two different Vikings (Louis, decisions A5 and A4)

- **Fight pages:** every Act I fight is another page of the same Book of Hours, chosen by the first enemy's family: the Warrior Rabbit keeps the style frame's page; Giant Snail a garden page (ivy and strawberries, green ground with gold tendrils); Bookworm a library page (chained books, inkhorns, a shelf of books under the panel, vermilion ground); Vikings an Insular page in the manner of Lindisfarne (knotwork and bird border on blue); The Dragon a landscape miniature with a castle under a gold sky and a small knight in the lower border; The Basilisk a bestiary page (griffin, unicorn, pelican, red ground); The Plague the Office of the Dead (grisaille border with skulls and hourglasses, near-black ground). No script on any new page. Scenario, GPT Image 2.5 Flare, 1024 x 1824, medium, the style frame's page as layout reference: 4 credits each, all on the first try, 24 credits. Files `art/img/mg-page-<key>.webp` (900 px wide, about 200 KB each); the style frame's page is now `mg-page-rabbit.webp` (was `margins-page.webp`, 473 KB).
- Each page carries its panel box (`MG_PAGES` in `art/art.js`); `marginsWall` fits that panel around the enemies. On coloured or dark grounds the enemy names are set light.
- **Pairs are two different figures:** a second Viking Raider (older, grey braided beard, leather cap, green tunic, sword, blue and white shield; his attack reads Sword) and a second Giant Snail (squat, dark striped shell, peering). New enemy field `skin` picks the drawing; family (`art`) stays the same for the Codex and the no-repeat rule. Enemies of one family now alternate their opening move by family, not by key (unchanged for every existing encounter). 8 credits.
- The pages and drawings of the fights in reach are fetched in the background while the map is open.
- Credits this version: 32 (Scenario total 288, 1,212 left). No rule changed: parity and golden identical; a UI-driven run equals its headless log.

## v3.2 · 28 Nov 2026 · The Act I enemies drawn

- **Six figures in the style frame's hand** (Louis approved up to 60 credits): Giant Snail, Bookworm (rearing out of a worm-eaten book), Viking Raider (no horns), The Dragon, The Basilisk (crowned cockerel with a serpent's tail, as in the bestiaries) and The Plague (Death from a Dance of Death with bow and arrows). Scenario, GPT Image 2.5 Flare, 1536 x 1024 or 1024 x 1536, medium, transparent background, the approved Warrior Rabbit as style reference: 4 credits each, every figure on the first try, 24 credits in all (Scenario total 256, 1,244 left). Files `art/img/mg-<id>.webp`, trimmed to their turf, 640 px on the long side (520 KB together).
- In the fight they replace the illuminated initials: single painted figures that breathe (the Plague sways); a second enemy with the same drawing is tinted and a little smaller; wide figures stand larger when they fight alone. The Warrior Rabbit stays the four-part rig.
- No rule changed: parity and golden identical.

## v3.1 · 28 Nov 2026 · A different Act I every run (Louis's playtest)

Louis (28 Nov): too many rabbits, and the map should feel new every run. Agreed plan, built:
- **Encounters from bags:** each Act I map draws its fights from one bag per tier (easy, standard, elite), so every encounter comes up before any repeats, and no enemy can appear in two fights in a row on any path (1% of links still share an enemy when no fight fits; before: 17% of consecutive fights were the same encounter).
- **The rabbit in one encounter only:** Bookworm and Rabbit is gone; new are Viking and Bookworm (standard), Two Giant Snails (standard: 38 / 14 each, 12 starting Guard) and the Bookworm alone (easy: 44 / 22, Gnaw, Bite 11, Bite 11). Rabbits now appear in 11% of Act I fights (was 39%); no bot run met three or more (was 15% of runs).
- **A rule-based map for Act I** (`MAP_RULES[1]` in `content/run.js`, `genMapRules` in `engine/run.js`): each choice row has 2 to 4 places, their kinds drawn from weights per row; row 1 is always fights; elites and the Market from row 3; at most 2 elites, 1 Market, 1 mid-act Refuge (guaranteed in row 3 or 4, so never next to the last Refuge), 1 Palimpsest, 1 Restoration, 2 Finds; one event guaranteed (Plato's Cave until the Margins events exist). The last Refuge and the Plague stay fixed. 2,000 seeds gave 2,000 different maps. Egypt keeps its fixed template; the Cave's is `CAVE_ROWS`.
- **Numbers:** small Giant Snail 38 / 14, Crawl 8 (was 42, 9); The Plague 116 Vitality (was 124). Bot v2, 150 runs, careful route, Act I won / run won: starter 35 / 11%, phil6 74 / 39%, art6 84 / 35%, mix6 64 / 29%, phil12 88 / 49%, art12 96 / 68%, mix12 95 / 76%; all 76 / 44% (v3.0: 77 / 43%); 29% of enemies ended by understanding.
- Map pictograms for the new encounters. Golden file rewritten on purpose (567 fights, 14 runs); parity identical; three UI-driven runs equal their headless logs.

## v3.0 · 28 Nov 2026 · Act I is The Margins (backlog: the seven Act I enemies; Louis's decision of 28 Nov)

Louis (28 Nov): The Margins replaces the Cave as Act I in the tester build once its enemies pass the bot round. They passed; the Cave leaves the run and stays in the code for Chapter I (`CAVE_ROWS` in `content/run.js`, its enemies and encounters in `content/enemies.js`).

**Seven enemies, eight encounters** (`content/enemies.js`, act `margins`):
- Warrior Rabbit 44 / 30: Stab 10, Stab 10, Leap (next attack +6). Falls to force, hard to understand.
- Giant Snail 56 / 16, starts with 14 Guard: Crawl 11, Crawl 11, Withdraw (12 Guard). Guard never blocks Insight, so understanding is the clean path (56% of snails end that way).
- Bookworm 34 / 18: Gnaw (a random card in your discard pile is eaten for this fight), Bite 9. Only in pairs.
- Viking Raiders, two of 30 / 16: Axe 9, Raid (your most recently inked card returns to your discard pile), Axe 9.
- The Dragon, elite, 96 / 34: Fire Breath 14, Coil (14 Guard), Fire Breath 14, Roar (attacks +4 for the rest of the fight).
- The Basilisk, elite, 88 / 36: Gaze (Numb 2), Fang 14, Fang 14. Whenever it gains Insight, you lose 1 HP: force or study to Revealed, then strike.
- The Plague, Act Guardian, 124 / 42: Miasma (2 Miasma into your draw pile), Pestilence (10 plus 2 for each curse outside your inkwell), Fever (10 and Numb 1). From half Mystery you see its next move.
- Encounters: easy Warrior Rabbit or Giant Snail; standard Bookworm and Rabbit, Viking Raiders, Snail and Bookworm (smaller pair versions); elite The Dragon or The Basilisk; Guardian The Plague.

**New card Miasma** (status card, like Sand): unplayable, can be inked to clear it (adds no ink). Curses cannot be inked since v1.9, so the concept's "ink your Decay" becomes "ink the Miasma"; inking one costs the turn's ink action, which is the choice.

**Engine** (`engine/combat.js`): intent kinds `pest` (attack that grows with the curses outside the inkwell) and `gnaw`; `bury` takes a card id (Sand by default); enemy flag `gaze` (HP lost per Insight gain) and `legible` (next intent shown from half Mystery, as the Wedjat Eye does); elite curiosities come from the act's own pool first (`ELITE_CURIO`). None of it touches v1.6 content: parity identical.

**Act I map** (`MAP_ROWS[1]`): seven rows as the Cave's; row 4 offers the elite (the Dragon or the Basilisk, by map seed), row 5 a Market (Chapter II: Market from Act I, never before row 3). Plato's Cave stays the Act I event until the three Margins events are built. Act I elites drop a curiosity from the Cave's pool for now (Act I has none of its own yet).

**Bot round** (bot v2, `tools/report.mjs`, 150 runs per deck, careful route), Act I won / run won, against the Cave as it was in v2.9 (60 runs):
starter 40 / 11% (Cave 37 / 7%), phil6 76 / 43% (73 / 42%), art6 81 / 30% (83 / 25%), mix6 65 / 26% (70 / 20%), phil12 86 / 51% (95 / 58%), art12 95 / 68% (98 / 63%), mix12 94 / 69% (97 / 67%); all 77 / 43% (79 / 40%). 28% of enemies ended by understanding. Greedy route (elites above 50% Vitality): Act I 65%, up to 1.3 elites per run. Per encounter (`tools/encounters.mjs`, new), HP lost at full Vitality, starter / budget 6 / budget 12: Rabbit 7 / 6 / 5 (Cave Bear 8 / 7 / 5), Snail 8 / 7 / 4, the three pairs 14 to 20 / 9 to 15 / 5 to 10 (Two Cave Bears 17 / 12 / 8), Dragon 26 / 18 / 8, Basilisk 32 / 15 / 12, Plague 38 / 33 / 23 (Great Aurochs 49 / 32 / 14). Watch: Philosopher decks lose more to the Plague (36 to 42 HP) than Artist decks (13 to 20); phil12 wins Act I 86% (was 95% in the Cave).

**Screens:** Act I fights stand on the illuminated page of the approved style frame (`art/img/margins-page.webp`): the page is fitted so its gold panel holds the intents, figures, names and bars, candlelight flickers over it, the header sits on dark oak. The Warrior Rabbit is the style frame's rig (body, ears, head, spear arm; `art/img/rabbit-rig-1..4.webp`). The other six stand as illuminated initials until their drawings exist. The Act I map has small drolleries for the new places; the act transition and the start button speak of the Margins. Version label v3.0.

Golden file rewritten on purpose (new content, new Act I): 525 fights, 14 runs.

## v2.9 · 28 Nov 2026 · The world map of Act I (decision A3)

- **Mappa mundi:** Act I now travels on the tall Hereford sheet Louis chose (art/img/map-margins.webp, 1,152 x 3,200 px, Scenario GPT Image 2.5 after the Hereford Mappa Mundi): Christ in the gable, the world as an upright oval, the emperor and the horseman at the foot. No labels. The sheet is as wide as the screen and scrolls only up and down.
- **Camera:** when an act begins, the map shows its top once, then glides down to the first places; after each place it starts where you were and glides to where you are now. A touch hands the camera back. "Whole map" (top right) fits the sheet to the screen; "Journey" returns.
- **Route and places in red ink:** the roads are dashed vermilion, the walked road dark red and drawn as you travel; places are vellum medallions with the act's pictograms, danger seals on the rim, the reward shown on the places in reach (on tap for the rest), a soft vellum patch under each so the drawing never fights the route. Rows run evenly from the foot of the oval to just below Paradise, lanes use the width; Jerusalem stays free.
- Gold halos sit on their own HTML layer, not inside the SVG (performance rule). Egypt keeps its own map. Act I's fights are still the Cave test bench until the Act I enemies are built.
- No rule changed: parity and golden identical.

## v2.8.1 · 28 Nov 2026 · Reading tolerance 1 cm

- While a card is held up for reading, the finger may now move about 1 cm (60 px) before the card is picked up (was 6 mm). Louis: still too sensitive at 6 mm.

## v2.8 · 28 Nov 2026 · Steadier reading, bigger cards, swipe through rewards (Louis's playtest)

- **Reading holds steady:** while a card is held up for reading, the finger may move about 6 mm (36 px) before the card is put away and picked up; small shifts no longer close it. Picking a card up still takes only a short swipe when you do not wait to read.
- **Bigger cards:** every card view uses nearly the full width (the hold view up to 374 of 390 px), and the hold view may reach down to just above the finger. Small print (the keyword notes, quotes, When inked) is larger and darker.
- **Swipe through cards:** in a card view opened from a reward, swipe left or right (or tap the arrows) to see the other cards; "Take this card" takes the one shown. Piles, the deck view and the deck builder work the same way. A tap on the dark background closes the view; a swipe never does.
- No rule changed: parity and golden identical.

## v2.7 · 28 Nov 2026 · Ink you can read, nothing under the finger, a clearer Vitality and Guard (Louis's playtest)

- **Hold view:** the information panel now sits at the top of the screen and the card ends above the hand, so no text lies under the holding finger. Long card text shrinks a little instead of being clipped.
- **What inking gives, in plain sight:** the hold view and a panel that appears while a card is held over the inkwell both say "Ink it: +1 ink every turn · ink per turn 3 → 4" and, for cards with an inking effect, "✦ When inked: apply 1 Doubt to all enemies", with "Release to ink". The ink badge on every card is larger, carries an ink drop, and turns gold with a ✦ when inking also does something.
- **Your Vitality and Guard:** a heart medallion and a thick bar with the numbers inside; Guard is a green shield with its number on the end of the bar, and the bar takes a green rim while you hold Guard. The heart pulses below 30% Vitality. Works on the dark Cave header and the light Egypt header.
- No rule changed: parity and golden identical.

## v2.6 · 28 Nov 2026 · Tap, hold, swipe (Louis's playtest)

Hand controls, as Louis asked after v2.5 (the sideways slider felt like a fader):
- **Tap** a card: it slides to the front of the fan and stays open. No card view, no buttons.
- **Hold** a card (0.32 s): the full card pops up while the finger stays down, with what inking it gives and its target; let go and it flies back. Moving the finger more than 18 px while reading puts the card away and picks the card up.
- **Swipe** to act: up to play (onto an enemy to target it), onto the inkwell to ink. These are now the only ways to play or ink from the hand.
- The sideways flip-through of v2.5 is gone. Long presses no longer open the phone's image or text menu. Hint line, rules sheet and tester guide describe the new controls.
- No rule changed: parity and golden identical.

## v2.5 · 28 Nov 2026 · What inking gives, a hand to flip through, no empty card frames (Louis's playtest)

- **What inking gives:** every inkable card shows its ink value as a small pill under the quill coin (+½, +1, +2); a star (✦) and a light rim mark cards that also do something when inked. While a card is dragged, the text beside the inkwell says what inking it gives: "Ink it: +1 ink every turn" and "✦ When inked: apply 1 Doubt to all enemies" (or why it cannot be inked). Over the inkwell the dragged card shrinks into it, so that text stays readable, and the "Release to play" line hides. The card view says the same: "Drag it onto the inkwell to ink it: +1 ink every turn, and draw 1 card at once."
- **A hand to flip through:** the card last looked at stays open in the fan (whole, slightly raised, a soft gold edge); its neighbours make room. Sliding a finger sideways over the hand flips through the cards; an upward drag still plays or inks; a tap reads the card and makes it the open one.
- **No empty card frames:** the full drawing of every card shown small (hand, deck builder, rewards) is fetched in the background, and the small drawing sits under the full one as a placeholder, so a card view never opens on a dark frame.
- No rule changed: parity and golden identical.

## v2.4 · 28 Nov 2026 · Ink only by drag, Works with their drawing (Louis's playtest)

- **Inking only by dragging a card onto the inkwell.** Reading a card could ink it by accident: the card view had an Ink button right under the finger. The card view now offers Play and Close only, with a line on how to ink ("To ink it (+½), drag it onto the inkwell."). Also: the inkwell's drop margin no longer reaches into the hand (the leftmost card sat inside it), a drag starts after 12 px instead of 8, and every card view ignores taps for 0.38 s after it opens, so the tap that opened it cannot press a button that appears under the finger (this also protects reward and shop buttons).
- **Works on the table** show the card's drawing, its name (two lines, hyphenated) and what it does each turn (damage, Guard, Insight in light colours, or the card's short tag). Tap opens the full card with "In play (2 of 3 Works). Acts at the start of each of your turns." instead of a one-line toast. The Masterpiece chip keeps its stage picture.
- No rule changed: parity and golden identical.

## v2.3 · 28 Nov 2026 · Card drawings and Chapter II names (backlog 1.8, decisions A1, A2)

- **Card drawings:** all 59 launch cards (the Neutral, Philosophers and Artists pools plus Synthesis, Comfortable Illusion, Memento, Decay, Guilt) show their pen and ink drawing from the polymath's sketchbook (decision A1) in the hand, the full card, Find and the deck builder. Files: `art/cards/<id>.webp` (720 x 368, full card) and `art/cards/m/<id>.webp` (300 x 153, hand). Drawings take a lighter type tint (20% instead of 28%) and, on the full card, a soft vignette. The small drawings are fetched in the background after start (about 250 KB) so drawn cards never show empty. Clergy, Physicians and Sand keep their SVG art.
- **Chapter II names (1.8):** Cave Painting is now Fresco, Wall Relief is Relief, Stele of Victory is Altarpiece, and Ishtar Gate is Gates of Paradise (proposal A2: Ghiberti's Baptistery doors). The old names stay in the data as `ch1` for Chapter I. Card ids are unchanged, so saves, run logs and the bot are unaffected. The Codex entry Cave and Light now speaks of a Fresco.
- No rule or number changed: parity and golden identical (357 fights, 14 runs each).

## v2.2 · 22 Nov 2026 · Playtest kit (backlog 1.5)

Louis can now send one link to testers. They need no Claude account (the build must be shared as "Anyone with the link").

- **Tester guide** on the first visit, and later from "Playtest: guide and your runs" in the Wunderkammer: what the game is, how to play in five sentences, what we ask (three runs, three questions), a name field, the list of their runs.
- **Three questions** on every run end screen (victory or defeat): want another run right now (1 to 5), best moment or card, what felt unfair, unclear or boring. "Save and send to Louis" or "Skip, keep the log only".
- **Run log** kept on the tester's phone (last 40 runs): version, seed, start deck, result, Vitality, Fragments, every fight (encounter, won or lost, turns, Vitality lost, how each enemy ended: F force, U understanding), route, curiosities, cards gained, upgraded and scraped, the answers.
- **Sending**: share sheet (WhatsApp, mail) where the phone offers it, copy text, or save as a file (platform downloads capability, declared on the artifact). The text is built to be pasted into the chat for analysis (1.7).
- Nothing is collected automatically: the platform's shared database only lets people inside the organisation write, so outside testers send their log themselves.

Engine: runs record `startDeck` and one entry per fight in `RUN.fights` (no effect on rules or randomness; parity and golden unchanged).

## v2.1 · 22 Nov 2026 · Archetype balance (backlog 1.4, decision B2)

Question of 1.4: do the Philosophers dominate? **No.** Well-built Artist and mixed decks at budget 12 match or beat them (bot v2: 97 / 69% and 93 / 59% against Philosophers 93 / 55%, Act I / whole run). The old budget-12 test decks looked weak because they were built around weak cards.

Cards:
- **Scaffold**: Gain 4 Guard, plus 2 per Work (was 5 plus 2). It sat in every top budget-6 deck, even decks without Works; now it pays off only with Works, its job.
- **The Lyceum** fixed: it acts at the end of your turn (was the start). Doubt wears off after each enemy turn, so at the start of your turn there was almost never Doubt to read; the card did nothing. New timing for Works: `endTick` in the engine.
- **Stele of Victory** costs 2 (was 3). **Mosaic** deals 3 per Work (was 2). Both were dead weight for their budget.

Test decks: "Artists, budget 12" is now Works and Masterpiece with Perspective; "mixed, budget 12" is Doubt and Reductio behind Artist Guard. The old builds held the weak cards and made the disciplines look uneven.

Bot v2: Works are now valued by their measured effect per turn (each Work's tick played on a copy), not a flat amount.

Bot v2, 150 runs per deck, Act I / whole run: starter 38 / 7%, phil6 76 / 45%, art6 83 / 33%, mix6 68 / 21%, phil12 93 / 55%, art12 97 / 60%, mix12 96 / 69%. 27% of enemies ended by understanding.

Known: optimised budget-6 builds (two Scaffolds or Doubt with Scaffold) reach 85 to 92% in Act I. The Great Aurochs is a cliff: 10% more Vitality and damage drops the starter deck from 42% to 20%, so Act I stays as is until human playtests (1.6) say otherwise. Single rares (Stele, Lyceum) barely move a 10-card deck's results; whether they feel worth it is a playtest question.

## v2.0 · 22 Nov 2026 · Bot v2 and balance pass (backlog 1.1, decisions L2, B1)

Louis (22 Nov): balance changes are Claude's call (L2). This version tunes the test bench with a stronger bot.

**Bot v2** (`tools/bot2.js`): looks one action ahead. For every legal action (each card on each target, each ink, ending the turn) it plays the action on a copy of the fight and scores the result: Vitality after the enemies' attacks, the work left to end every enemy (force, understanding, or study to Revealed then strike), ink up to what a hand can spend, Works, Doubt, Faith, and inking toward Requires cards. Bot v1 stays the regression driver. New tools: `tools/report.mjs` (per start deck and act), `tools/cards.mjs` (card strength screen).

**Enemies** (`content/enemies.js`, now one clean table): Cave Vitality x1.25, damage x1.15, Mystery about x1.06; Egypt Vitality x1.2, damage x1.15, Mystery about x1.08; the Serpent of the Night unchanged (it was already the wall for Works decks). Examples: Cave Bear 48 Vitality / 26 Mystery / Maul 10; Great Aurochs 113 / 45, Charge 14, Dust 12; The Mummy 84 / 38, rises with 34.

**Cards**:
- Maieutics: Gain 3 Insight, next Study +2 (was 4 and +3). The strongest card in the screen by far.
- Counterargument: Gain 5 Guard (was 6), keeps the Doubt.
- The Academy: costs 3 (was 2). Tames the Philosopher engine without shrinking its 2 Insight per Doubt.
- Socratic Irony: now applies 1 Doubt, then doubles it (was a dead card without Doubt).

**Fix**: Sand (Sandstorm) could not be inked in v1.9, though inking it is its counterplay. Sand is inkable again; other Curses stay uninkable.

**Bot v2, 100 runs per deck, careful route**:

| | Act I won | run won | enemies ended by understanding |
|---|---|---|---|
| Before (v1.9 numbers) | 98% | 61% | 20% |
| v2.0 | 74% | 31% | 23% |

Per deck (Act I / whole run): starter 44 / 12%, phil6 74 / 36%, art6 83 / 35%, mix6 70 / 25%, phil12 96 / 58%, art12 85 / 32%, mix12 63 / 17%. Act I fights last 5 to 7 turns (concept: 5 to 8) and cost 10 to 16 HP.

Open: art6 is above the 75% Act I target (83%); a Scaffold trim brought it to 75% but cut its whole-run rate from 31% to 19%, so it stays for now. Philosophers at budget 12 still lead (58% runs against 32% and 17%); next lever in 1.4. Mixed decks at budget 12 trail.

Tools: parity against v1.6 now runs on a frozen copy of the v1.6 content (`tools/v16/`), so card and enemy changes no longer touch it; the golden reference holds today's content.

## v1.9 · 22 Nov 2026 · Ink economy (backlog 1.2, decision I1)

Louis's playtest: weak cards could be inked away too easily, leaving only the good ones. The bot confirms it: a 10-card deck that inks one card per turn draws the same 5 cards every turn from turn 5 (in runs, with about 15 cards, 10 stay in the cycle). The roadmap's hypothesis, unspent ink piling up, did not hold for careful play (0.6 ink per turn).

New rules (`content/rules.js`):
- **Starter cards give ½ ink.** Two inked Starters make 1 ink per turn. Inking a weak card still thins the deck, but ink grows slowly; inking a strong card costs its power for a faster lead. This is the three-way choice the concept describes, which equal ink values had erased.
- **Curses cannot be inked.** An enemy's curse is a real cost again instead of a free card to bury.
- **Base ink 3** instead of 2, so careful play keeps its early tempo.

Screen: Starters show a half drop on the quill and "Ink · +½"; the inkwell shows a waiting half next to the income (+3½ per turn); the rules page, the inkwell sheet and the card zoom explain it.

Bot, same seeds (`node tools/ink.mjs`), v1.8 > v1.9:

| | careful inking | inks every weak card |
|---|---|---|
| Act I won | 87% > 90% | 77% > 74% |
| Runs cleared, starter / phil6 / mix6 / mix12 | 38 / 70 / 53 / 18% > 43 / 83 / 40 / 30% | 43 / 50 / 38 / 13% > 25 / 43 / 20 / 8% |
| Unspent ink per turn from turn 3 | 0.6 > 0.7 | 2.2 > 1.8 |

Tested and dropped: Uncommon and Rare cards +1 cost (runs cleared fall to 5 to 30%, thinning unchanged); Starters not inkable (a first run with the standard deck would have nothing to ink); inkwell cap of 3 or 4 cards (little effect); Starters ½ with base 2 (punishes the intuitive play too hard: 51% in Act I). The switches stay in `content/rules.js` for later tests.

Tools: `tools/v16rules.js` holds the values that restore v1.6 (parity still 357/357 and 14/14); golden reference rewritten for v1.9; the bot has a second inking style (`greedy`, strips the deck) and turn hooks for measurements; new `tools/ink.mjs`.

Still open: Act I is too easy for the bot (Act I won 90% with careful play; G1 target at most 75% per deck). Next: bot v2 (1.1), then Act I numbers.

## v1.8 · 22 Nov 2026 · Revealed (backlog 1.10, decision P1)

New rule from the concept: **from half Mystery an enemy is Revealed and takes double damage.** Insight and force now work together instead of being two separate roads.

- Engine: `content/rules.js` holds the rule numbers (`revealAt` 0.5, `revealMult` 2); `createGame({ rules })` can override them per game. Revealed is read from state, never stored: Obscure-type intents that push Mystery back below the mark end it again, and later cards (Telescope) can move the mark.
- Order of damage: Revealed doubles first, then Half (Ice Age), Stone and Guard apply. A revealed Ice Age therefore takes full damage, and Stone breaks earlier. Reflect (Law of Hammurabi) returns 25% of the doubled damage.
- Screen: a gold tick marks half on every Mystery bar; once revealed the bar gets a gold rim, a "Revealed ×2" chip, a short sound and, once per session, a toast that explains the rule. The rules page mentions it.
- Tools: the v1.6 parity check now runs with Revealed switched off (`revealMult` 1) and stays identical (357/357 fights, 14/14 runs). New `tools/golden.mjs` holds the same fights and runs under today's rules (`tools/reference/golden.json`, 173 of 357 fights differ from v1.6); `npm test` runs all three. New `tools/balance.mjs` plays the same seeds with Revealed off and on.

Balance, bot v1 (it does not aim for Revealed yet, so the effect for a player is larger):

| | Revealed off | on |
|---|---|---|
| Fights won (1190) | 98% | 98% |
| Turns per fight | 6.4 | 6.2 |
| Enemies ended by understanding | 32% | 22% |
| Runs cleared, starter / phil6 / art6 / mix6 | 23 / 60 / 30 / 33% | 38 / 70 / 43 / 53% |
| Runs cleared, phil12 / art12 / mix12 | 80 / 35 / 8% | 85 / 33 / 18% |

Watch in 1.1 (bot v2): the understanding share is close to the G1 floor of 20% per victory path; Act I is already above the 75% G1 ceiling for four decks with bot v1; Hammurabi's reflect costs about 3 HP more per fight.

## v1.7.1 · 22 Nov 2026 · Smoother book and Nile map (backlog 0.6)

Bugs from Louis's playtest of v1.7:

- **Codex book after a fight lagged and looked unclean.** The overlay blurred the whole screen while the fight scene kept animating behind it, and two lines of the page (subtitle, hint) were visible at once and blinked when their turn came. Now the hidden scene stands still (light, parallax and loops pause while the book, map or an event page is open), the book has no blur, its pages are drawn on their own layers, and every line waits for its turn.
- **Act II map flickered.** The river sparkle, palms and cloud shadows were animated inside the one big map image, so the phone redrew the whole map every frame (headless Chrome: 435 ms of drawing per second while idle; Act I: 8 ms). The map is now three layers: a static background (palms painted in), the river sparkle as two cross-fading layers, soft cloud shadows that drift on the GPU, routes and nodes on top. Idle drawing: 0.5 ms per second.

Rules unchanged: fight and run regression still identical to v1.6; a whole run through the browser screens still identical to the engine.

## v1.7 · 22 Nov 2026 · Modular rebuild (backlog 0.4)

No change to rules, numbers or look. The single 586 KB file of v1.6 is split into:

- `content/` (cards, enemies, Codex, curiosities, run data), `engine/` (combat, run, meta, RNG), `ui/`, `art/` (9 images now real files), `css/`.
- The engine runs headless in Node. All gameplay randomness goes through one seeded RNG, so a seed reproduces a fight or a run exactly.
- New: `#seed-N` at the end of the address for reproducible sessions.
- New tools: bot v1, seeded regression against v1.6 for 357 fights and 14 runs, a browser driver that plays a run through the real screens.
- Removed: the unused old Wunderkammer screen; the in-page test hook is reduced to `window.__wk`.

Verified: 357/357 fights and the whole-run set identical to v1.6 on the same seeds; 3 whole runs through the real screens in a browser identical to the headless engine; screenshots at 360, 390, 412 px.

## v1.6 · 21 Nov 2026

Last single-file prototype (artifact "Wunderkammer combat prototype"), kept unchanged as the regression reference (saved locally as `tools/reference/v1.6.html` when the reference is regenerated).
