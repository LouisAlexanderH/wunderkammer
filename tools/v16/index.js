// FROZEN v1.6 content for the parity check: the engine must still play these exactly as prototype v1.6. Do not edit.
import * as cards from './cards.js';
import * as enemies from './enemies.js';
import * as codex from './codex.js';
import * as run from './run.js';
import { RULES } from '../../content/rules.js';
import { V16_RULES } from '../v16rules.js';
export const CONTENT16 = { ...cards, ...enemies, ...codex, ...run, RULES: { ...RULES, ...V16_RULES } };
