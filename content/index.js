// All game content in one object for the engine.
import * as cards from './cards.js';
import * as enemies from './enemies.js';
import * as codex from './codex.js';
import * as run from './run.js';
import * as rules from './rules.js';
import * as collection from './collection.js';
export const CONTENT = { ...cards, ...enemies, ...codex, ...run, ...rules, ...collection };
