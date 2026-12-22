
// Mutable scene registries. Scenes write decorative anchors here while drawing; update/render/gameplay read them.
import { HH, WW } from '../core/math.js';
import { sheet } from '../render/primitives.js';
export const lamps = [];
export const puffs = [];
export const garlands = [];
export const flags = [];
export const fixed = [];
export const chairs = [];
export const counters = [];
export const seats = [];
export const stands = [];
export const lanterns = [];
export const boats = [];
export const bridgeLamps = [];
export const lotusLamps = [];

export const people = [];
export const locals = [];
export const vendors = [];
export const treasures = [];
export const drift = [];
export const pollen = [];
export const special = [];
export const flotsam = [];

export const shows = {};
export const stages = new Map();
export const kiteData = new Map();
export const dancerState = { frame: [], nextThump: 0 };

// Offline-cached pixel layers (and the single-frame overlays composited into them).
export const BG = sheet(WW, HH);
export const FG = sheet(WW, HH);
export const Docks = sheet(WW, HH);
export const span = sheet(WW, HH);
export const surface = sheet(WW, HH);
export const treePos = { x: 1860, y: 166 };

export const get = (id) => [...locals, ...vendors].find((o) => o.id === id);
