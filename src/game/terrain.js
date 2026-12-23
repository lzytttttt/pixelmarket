// 潮间营造：把通用地形层接到萤湾水市的规则、存档、历史记录与逐帧效果上。
import { bridges, clamp } from '../core/math.js';
import { landings } from '../data/world.js';
import { createTerrainLayer } from '../engine/terrain.js';
import { boats } from '../world/registries.js';
import { P, runtime } from './session.js';
import { save, store } from './state.js';

export const TERRAIN_TILE = 24;
export const TERRAIN_ORIGIN_X = 36;
export const TERRAIN_ORIGIN_Y = 216;
export const TERRAIN_COLS = 87;
export const TERRAIN_ROWS = 7;
export const TERRAIN_HEIGHT = TERRAIN_ROWS * TERRAIN_TILE;
export const TERRAIN_SAVE_VERSION = 1;
export const BUILD_ROWS = Object.freeze([0, 1, 5, 6]);

export const TERRAIN_TYPES = Object.freeze({
  plank: Object.freeze({
    id: 'plank',
    name: '木栈',
    walkable: true,
    blocksBoats: true,
    hint: '可以走上去的浮木栈道',
  }),
  lotus: Object.freeze({
    id: 'lotus',
    name: '莲田',
    walkable: false,
    blocksBoats: true,
    hint: '会开花的莲田，船只绕行',
  }),
});

const layer = createTerrainLayer({
  cols: TERRAIN_COLS,
  rows: TERRAIN_ROWS,
  originX: TERRAIN_ORIGIN_X,
  originY: TERRAIN_ORIGIN_Y,
  tile: TERRAIN_TILE,
  types: TERRAIN_TYPES,
});

const history = [];
let stroke = null;
let pulses = [];
let engineRef = null;
const MAX_HISTORY = 60;
const MAX_PULSES = 48;

export function cellOfWorld(x, y) {
  return layer.cellOf(x, y);
}

export function cellOfWalk(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  if (y < TERRAIN_ORIGIN_Y || y > TERRAIN_ORIGIN_Y + layer.height + 4) return null;
  let cy = Math.floor((y - TERRAIN_ORIGIN_Y) / TERRAIN_TILE);
  if (cy >= TERRAIN_ROWS) cy = TERRAIN_ROWS - 1; // 最后一排贴着南岸，留 4px 落脚容差
  const cx = Math.floor((x - TERRAIN_ORIGIN_X) / TERRAIN_TILE);
  if (cx < 0 || cx >= TERRAIN_COLS || cy < 0) return null;
  return { cx, cy, key: layer.keyOf(cx, cy) };
}

function playerCell() {
  if (P.aboard) return null;
  return cellOfWalk(P.x, P.y);
}

function overlapsBoat(x0, x1, y0, y1, boat) {
  const half = boat.w / 2 + 16;
  return x0 < boat.x + half && x1 > boat.x - half && y1 > boat.y - 24 && y0 < boat.y + 24;
}

function protectedReason(cx, cy) {
  if (!BUILD_ROWS.includes(cy)) return '河心是主航道，只能在两岸浅水带营造。';
  const x0 = TERRAIN_ORIGIN_X + cx * TERRAIN_TILE;
  const x1 = x0 + TERRAIN_TILE;
  const y0 = TERRAIN_ORIGIN_Y + cy * TERRAIN_TILE;
  const y1 = y0 + TERRAIN_TILE;
  if (landings.some((l) => x0 < l.x + 38 && x1 > l.x - 38)) return '渡口要留出靠岸的水面。';
  if (bridges.some((b) => x0 < b + 42 && x1 > b - 42)) return '桥旁的水面要留给来往的船。';
  if (boats.some((b) => overlapsBoat(x0, x1, y0, y1, b))) return '船边要留出回转的水面。';
  const empty = runtime.emptySkiff;
  if (empty && !P.aboard && overlapsBoat(x0, x1, y0, y1, empty)) return '小船停在这里，先让出船位。';
  return '';
}

export function previewTerrainAt(cx, cy, tool) {
  if (!layer.inBounds(cx, cy)) {
    return { ok: false, changed: false, action: 'none', current: null, target: null, reason: '只能在河面的浅水带营造。' };
  }
  const current = layer.at(cx, cy);
  if (tool !== 'erase' && !Object.hasOwn(TERRAIN_TYPES, tool)) {
    return { ok: false, changed: false, action: 'none', current, target: null, reason: '没有这种营造工具。' };
  }
  const target = tool === 'erase' ? null : tool;
  if (target === null && current === null) {
    return { ok: true, changed: false, action: 'none', current, target, reason: '这里还是水面，没有可拆的地形。' };
  }
  if (target !== null) {
    const blocked = protectedReason(cx, cy);
    if (blocked) return { ok: false, changed: false, action: 'place', current, target, reason: blocked };
    if (current === target) {
      return {
        ok: true,
        changed: false,
        action: 'none',
        current,
        target,
        reason: '这里已经是' + TERRAIN_TYPES[target].name + '。',
      };
    }
  }
  const occupied = playerCell();
  const currentDef = current ? layer.typeDef(current) : null;
  const targetDef = target ? layer.typeDef(target) : null;
  if (occupied && occupied.cx === cx && occupied.cy === cy && currentDef?.walkable && !targetDef?.walkable) {
    return {
      ok: false,
      changed: false,
      action: target ? 'place' : 'remove',
      current,
      target,
      reason: '你正站在这里，先走回岸上再改。',
    };
  }
  if (target === null) {
    return {
      ok: true,
      changed: true,
      action: 'remove',
      current,
      target,
      reason: '可拆除这段' + currentDef.name + ' · 点按或拖动拆除',
    };
  }
  return {
    ok: true,
    changed: true,
    action: 'place',
    current,
    target,
    reason: (current ? '改为' : '可营造') + targetDef.name + ' · ' + targetDef.hint,
  };
}

function addPulse(cx, cy, kind) {
  pulses.push({ cx, cy, kind, age: 0, life: 0.68 });
  if (pulses.length > MAX_PULSES) pulses.splice(0, pulses.length - MAX_PULSES);
}

function emitChange() {
  engineRef?.emit('terrain:change', stats());
}

function syncState() {
  store.state.terrain = { version: TERRAIN_SAVE_VERSION, cells: layer.serialize() };
}

function commit() {
  syncState();
  save();
  emitChange();
}

export function stats() {
  return { total: layer.size, plank: layer.count('plank'), lotus: layer.count('lotus') };
}

export function beginStroke() {
  if (stroke) endStroke();
  stroke = { cells: new Map(), changed: false };
}

export function endStroke() {
  if (!stroke) return false;
  const finished = stroke;
  stroke = null;
  if (!finished.changed) return false;
  history.push([...finished.cells.values()]);
  if (history.length > MAX_HISTORY) history.shift();
  commit();
  return true;
}

export function paintTerrain(cx, cy, tool) {
  const auto = !stroke;
  if (auto) beginStroke();
  const result = previewTerrainAt(cx, cy, tool);
  if (result.changed) {
    const key = layer.keyOf(cx, cy);
    if (!stroke.cells.has(key)) stroke.cells.set(key, { cx, cy, previous: result.current });
    layer.set(cx, cy, result.target);
    addPulse(cx, cy, result.target ?? 'erase');
    stroke.changed = true;
  }
  if (auto) endStroke();
  return result;
}

export function undoTerrain() {
  if (stroke) endStroke();
  const batch = history[history.length - 1];
  if (!batch) return { ok: false, reason: '还没有可以撤销的营造。' };
  const occupied = playerCell();
  if (occupied) {
    for (const item of batch) {
      const next = item.previous;
      const nextDef = next ? layer.typeDef(next) : null;
      if (item.cx === occupied.cx && item.cy === occupied.cy && !nextDef?.walkable) {
        return { ok: false, reason: '你正站在这里，先走回岸上再撤销。' };
      }
    }
  }
  history.pop();
  for (const item of batch) {
    layer.set(item.cx, item.cy, item.previous);
    addPulse(item.cx, item.cy, item.previous ?? 'erase');
  }
  commit();
  return { ok: true, restored: batch.length };
}

export function clearTerrain() {
  if (stroke) endStroke();
  if (!layer.size) return { ok: false, reason: '河面还是原来的样子，没有可清空的地形。' };
  if (playerCell()) return { ok: false, reason: '先走回岸上，再清空地形。' };
  const batch = layer.entries().map((entry) => ({ cx: entry.cx, cy: entry.cy, previous: entry.type }));
  layer.clear();
  for (const item of batch) addPulse(item.cx, item.cy, 'erase');
  history.push(batch);
  if (history.length > MAX_HISTORY) history.shift();
  commit();
  return { ok: true, cleared: batch.length };
}

export function resetTerrain() {
  stroke = null;
  history.length = 0;
  pulses = [];
  layer.clear();
  syncState();
  emitChange();
}

export function hydrateTerrain() {
  const raw = store.state?.terrain;
  const cells = raw && typeof raw === 'object' && raw.cells && typeof raw.cells === 'object' ? raw.cells : {};
  const result = layer.restore(cells);
  stroke = null;
  history.length = 0;
  pulses = [];
  syncState();
  emitChange();
  return result.loaded;
}

function walkableAt(x, y) {
  const cell = cellOfWalk(x, y);
  if (!cell) return false;
  const def = layer.typeDef(layer.at(cell.cx, cell.cy));
  return !!def?.walkable;
}

function blocksArea(x, y, halfW, halfH) {
  if (![x, y, halfW, halfH].every(Number.isFinite)) return false;
  const x0 = x - halfW;
  const x1 = x + halfW;
  const y0 = y - halfH;
  const y1 = y + halfH;
  const endX = TERRAIN_ORIGIN_X + layer.width;
  const endY = TERRAIN_ORIGIN_Y + layer.height;
  if (x1 < TERRAIN_ORIGIN_X || x0 >= endX || y1 < TERRAIN_ORIGIN_Y || y0 >= endY) return false;
  const cx0 = clamp(Math.floor((x0 - TERRAIN_ORIGIN_X) / TERRAIN_TILE), 0, TERRAIN_COLS - 1);
  const cx1 = clamp(Math.floor((x1 - 0.001 - TERRAIN_ORIGIN_X) / TERRAIN_TILE), 0, TERRAIN_COLS - 1);
  const cy0 = clamp(Math.floor((y0 - TERRAIN_ORIGIN_Y) / TERRAIN_TILE), 0, TERRAIN_ROWS - 1);
  const cy1 = clamp(Math.floor((y1 - 0.001 - TERRAIN_ORIGIN_Y) / TERRAIN_TILE), 0, TERRAIN_ROWS - 1);
  for (let cy = cy0; cy <= cy1; cy += 1) {
    for (let cx = cx0; cx <= cx1; cx += 1) {
      const type = layer.at(cx, cy);
      if (type && layer.typeDef(type)?.blocksBoats) return true;
    }
  }
  return false;
}

function update(dt) {
  if (!pulses.length) return;
  for (const pulse of pulses) pulse.age += dt;
  pulses = pulses.filter((pulse) => pulse.age < pulse.life);
}

export const terrain = {
  name: 'terrain',
  originX: TERRAIN_ORIGIN_X,
  originY: TERRAIN_ORIGIN_Y,
  tile: TERRAIN_TILE,
  cols: TERRAIN_COLS,
  rows: TERRAIN_ROWS,
  width: layer.width,
  height: layer.height,
  types: TERRAIN_TYPES,
  buildRows: BUILD_ROWS,
  init(engine) { engineRef = engine; },
  update,
  get version() { return layer.version; },
  inBounds: layer.inBounds,
  keyOf: layer.keyOf,
  at: layer.at,
  entries: layer.entries,
  typeDef: layer.typeDef,
  count: layer.count,
  atWorld(x, y) {
    const cell = cellOfWorld(x, y);
    return cell ? layer.at(cell.cx, cell.cy) : null;
  },
  cellOfWorld,
  cellOfWalk,
  walkableAt,
  blocksArea,
  previewAt: previewTerrainAt,
  stats,
  effects() { return pulses; },
  historySize() { return history.length; },
  hasStroke() { return !!stroke; },
};
