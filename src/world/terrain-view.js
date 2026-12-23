// 地形表现层：把潮间营造的地块缓存成像素图层，并叠加可落笔提示、悬停框与落笔涟漪。
import { cream, gold, ink, light, mah, wood } from '../art/palette.js';
import { t } from '../core/clock.js';
import { WW, clamp, floor, max, min, round, sin } from '../core/math.js';
import { g, inSheet } from '../engine/canvas.js';
import { viewport } from '../engine/viewport.js';
import { runtime, session } from '../game/session.js';
import { terrain } from '../game/terrain.js';
import { alpha, oval, px, r, sheet } from '../render/primitives.js';

let cache = null;
let cacheVersion = -1;
let guides = null;
let guideVersion = -1;
let guideTool = '';

const PLANK_ROWS = [
  ['#d78a50', '#b96a3d'],
  ['#d08149', '#b16139'],
  ['#d88c53', '#bd6f42'],
  ['#cc7c45', '#ad5c36'],
];

function drawPlankTile(cx, cy, x, y) {
  const up = terrain.at(cx, cy - 1) === 'plank';
  const down = terrain.at(cx, cy + 1) === 'plank';
  const left = terrain.at(cx - 1, cy) === 'plank';
  const right = terrain.at(cx + 1, cy) === 'plank';

  if (!down) {
    r(x + 3, y + 24, 18, 2, '#0b334966');
    r(x, y + 23, 24, 1, '#3d2330');
  }

  for (let j = 0; j < 4; j += 1) {
    const yy = y + j * 6;
    r(x, yy, 24, 6, PLANK_ROWS[j][0]);
    r(x, yy, 24, 1, '#ffc27c');
    r(x, yy + 4, 24, 1, PLANK_ROWS[j][1]);
    r(x, yy + 5, 24, 1, '#8d4933');
    const joint = x + 4 + ((cx * 13 + cy * 7 + j * 9) % 15);
    r(joint, yy + 1, 1, 3, '#8b4632');
    px(x + 2 + ((cx * 7 + j * 11) % 18), yy + 2, '#ffe4a5');
    px(x + 3 + ((cx * 3 + j * 5) % 17), yy + 3, '#9f5336');
  }

  if (!up) {
    r(x, y, 24, 2, ink);
    r(x, y + 2, 24, 1, '#ffd086');
    for (let i = 3; i < 24; i += 7) px(x + i, y + 1, gold);
  }
  if (!down) {
    r(x, y + 21, 24, 2, mah);
    r(x, y + 23, 24, 1, '#3b222e');
  }
  if (!left) {
    r(x, y, 2, 24, ink);
    r(x + 2, y, 1, 24, '#f5a75e');
  }
  if (!right) {
    r(x + 22, y, 2, 24, ink);
    r(x + 21, y, 1, 24, '#8b4532');
  }

  if (!left) {
    r(x, y + 7, 4, 11, ink);
    r(x + 1, y + 8, 2, 9, wood);
    r(x + 1, y + 8, 1, 9, gold);
    px(x + 1, y + 6, cream, 2);
    r(x, y + 17, 4, 2, ink);
  }
  if (!right) {
    r(x + 20, y + 7, 4, 11, ink);
    r(x + 21, y + 8, 2, 9, wood);
    r(x + 22, y + 8, 1, 9, gold);
    px(x + 22, y + 6, cream, 2);
    r(x + 20, y + 17, 4, 2, ink);
  }
  if (!up && !left) {
    r(x, y, 4, 4, ink);
    px(x + 1, y + 1, gold, 2);
  }
  if (!up && !right) {
    r(x + 20, y, 4, 4, ink);
    px(x + 21, y + 1, gold, 2);
  }
  if (!down && !left) {
    r(x, y + 20, 4, 4, ink);
    px(x + 1, y + 21, cream);
  }
  if (!down && !right) {
    r(x + 20, y + 20, 4, 4, ink);
    px(x + 21, y + 21, cream);
  }
}

function drawPad(x, y, rx, ry, darker = false) {
  oval(x + 1, y + 1, rx + 1, ry + 1, '#0d3d46aa');
  oval(x, y, rx, ry, '#1a6a4d');
  oval(x, y - 1, rx - 1, ry - 1, darker ? '#347f47' : '#2e8d58');
  oval(x - 1, y - 1, max(1, rx - 3), max(1, ry - 2), darker ? '#75a84b' : '#6ab158');
  r(x - floor(rx / 2), y - 2, max(2, floor(rx * 0.7)), 1, '#c3dd6d');
  px(x + rx - 2, y, '#155542');
  px(x - rx + 2, y + 1, '#145245');
}

function drawBloom(x, y, kind = 0) {
  if (kind === 1) {
    r(x, y - 4, 2, 5, '#ee7896');
    r(x - 1, y - 2, 4, 3, '#f9a4b0');
    px(x, y - 5, '#ffd4c7');
    px(x + 1, y - 4, '#ffe5d4');
    px(x - 1, y - 1, '#d65f83');
    r(x, y + 1, 2, 2, '#4e9f56');
    return;
  }
  const outer = kind === 2 ? '#fff0d2' : '#f385a0';
  const middle = kind === 2 ? '#ffd7ca' : '#ffb1ba';
  const edge = kind === 2 ? '#d8cba5' : '#d96588';
  oval(x, y - 2, 2, 4, outer);
  oval(x - 3, y, 2, 3, outer);
  oval(x + 3, y, 2, 3, outer);
  oval(x - 4, y + 2, 2, 2, edge);
  oval(x + 4, y + 2, 2, 2, edge);
  oval(x, y + 2, 2, 3, middle);
  oval(x - 2, y + 2, 2, 2, middle);
  oval(x + 2, y + 2, 2, 2, middle);
  r(x - 1, y - 1, 2, 3, '#ffe88b');
  px(x, y - 1, '#fff9d7');
  px(x - 1, y + 3, '#c25276');
  px(x + 1, y + 3, '#c25276');
}

function drawLotusTile(cx, cy, x, y) {
  const variant = (cx * 7 + cy * 11 + cx * cy) % 5;
  r(x + 2, y + 19, 12, 1, '#a8f1d24f');
  r(x + 14, y + 4, 7, 1, '#a8f1d23a');
  if (variant === 0) {
    drawPad(x + 7, y + 15, 8, 4);
    drawPad(x + 17, y + 9, 5, 3, true);
    drawBloom(x + 7, y + 12, 0);
    px(x + 19, y + 17, '#ffe8a2');
  } else if (variant === 1) {
    drawPad(x + 6, y + 11, 7, 4, true);
    drawPad(x + 16, y + 17, 7, 3);
    drawBloom(x + 16, y + 14, 1);
    px(x + 4, y + 18, '#ffd6dc');
  } else if (variant === 2) {
    drawPad(x + 8, y + 16, 8, 4);
    drawPad(x + 18, y + 8, 4, 2);
    drawBloom(x + 8, y + 13, 2);
    px(x + 3, y + 8, '#c6f6da');
  } else if (variant === 3) {
    drawPad(x + 6, y + 9, 6, 3);
    drawPad(x + 17, y + 14, 7, 4);
    drawBloom(x + 17, y + 11, 1);
    px(x + 12, y + 19, '#f6efc0');
  } else {
    drawPad(x + 8, y + 16, 7, 4);
    drawPad(x + 18, y + 11, 5, 3, true);
    drawBloom(x + 18, y + 8, 0);
    px(x + 5, y + 9, '#ffe4b3');
    px(x + 12, y + 13, '#ffd6e0');
  }
}

function buildCache() {
  if (!cache) cache = sheet(WW, terrain.height);
  if (cache && cacheVersion === terrain.version) return cache;
  const context = cache.getContext('2d');
  context.clearRect(0, 0, cache.width, cache.height);
  inSheet(cache, () => {
    for (const entry of terrain.entries()) {
      const x = terrain.originX + entry.cx * terrain.tile;
      const y = entry.cy * terrain.tile;
      if (entry.type === 'plank') drawPlankTile(entry.cx, entry.cy, x, y);
      else if (entry.type === 'lotus') drawLotusTile(entry.cx, entry.cy, x, y);
    }
  });
  cacheVersion = terrain.version;
  return cache;
}

export function drawTerrainLayer() {
  const layer = buildCache();
  const left = max(0, round(viewport.CX));
  const right = min(WW, round(viewport.CX) + viewport.W);
  const top = max(terrain.originY, round(viewport.CY));
  const bottom = min(terrain.originY + terrain.height, round(viewport.CY) + viewport.H);
  if (right <= left || bottom <= top) return;
  g.drawImage(
    layer,
    left,
    top - terrain.originY,
    right - left,
    bottom - top,
    left,
    top,
    right - left,
    bottom - top,
  );
}

export function drawTerrainLife() {
  for (const pulse of terrain.effects()) {
    const k = clamp(pulse.age / pulse.life, 0, 1);
    const x = terrain.originX + pulse.cx * terrain.tile + 12;
    const y = terrain.originY + pulse.cy * terrain.tile + 12;
    const color = pulse.kind === 'lotus' ? '#ffc7d1' : pulse.kind === 'erase' ? '#a5eee3' : '#ffe49a';
    alpha(1 - k, () => {
      oval(x, y + 2, 6 + k * 12, 2 + k * 4, color + '66');
      for (let i = 0; i < 3; i += 1) {
        const angle = i * 2.1 + pulse.cx;
        px(x + sin(angle) * (5 + k * 8), y - 4 - k * 10 - i * 2, color, k < 0.4 ? 2 : 1);
      }
    });
  }

  if (viewport.CY > terrain.originY + terrain.height || viewport.CY + viewport.H < terrain.originY) return;
  for (const entry of terrain.entries()) {
    if (entry.type !== 'lotus') continue;
    const x = terrain.originX + entry.cx * terrain.tile;
    const y = terrain.originY + entry.cy * terrain.tile;
    if (x + 24 < viewport.CX || x > viewport.CX + viewport.W) continue;
    const phase = entry.cx * 1.7 + entry.cy * 2.3;
    const shimmer = 0.35 + 0.35 * sin(t * 2 + phase);
    alpha(shimmer, () => {
      px(x + 4 + ((entry.cx * 7 + entry.cy * 3) % 14), y + 5 + ((entry.cx + entry.cy * 5) % 11), '#fff8d2');
      if (runtime.night > 0.4) px(x + 15, y + 9, '#ffd77d', 2);
    });
  }
}

function guideFor(tool) {
  if (guides && guideVersion === terrain.version && guideTool === tool) return guides;
  guides = new Map();
  for (let cy = 0; cy < terrain.rows; cy += 1) {
    for (let cx = 0; cx < terrain.cols; cx += 1) {
      const preview = terrain.previewAt(cx, cy, tool);
      if (preview.ok && preview.changed) guides.set(terrain.keyOf(cx, cy), preview);
    }
  }
  guideVersion = terrain.version;
  guideTool = tool;
  return guides;
}

export function drawTerrainCursor() {
  if (session.mode !== 'terrain') return;
  const tool = session.terrainTool || 'plank';
  const marks = guideFor(tool);
  const cx0 = clamp(floor((viewport.CX - terrain.originX) / terrain.tile), 0, terrain.cols - 1);
  const cx1 = clamp(floor((viewport.CX + viewport.W - terrain.originX) / terrain.tile), 0, terrain.cols - 1);
  const cy0 = clamp(floor((viewport.CY - terrain.originY) / terrain.tile), 0, terrain.rows - 1);
  const cy1 = clamp(floor((viewport.CY + viewport.H - terrain.originY) / terrain.tile), 0, terrain.rows - 1);

  for (let cy = cy0; cy <= cy1; cy += 1) {
    for (let cx = cx0; cx <= cx1; cx += 1) {
      if (!marks.has(terrain.keyOf(cx, cy))) continue;
      const x = terrain.originX + cx * terrain.tile;
      const y = terrain.originY + cy * terrain.tile;
      r(x + 2, y + 2, 6, 2, '#ffe9a0bb');
      r(x + 2, y + 2, 2, 6, '#ffe9a0bb');
      r(x + 16, y + 2, 6, 2, '#ffe9a0bb');
      r(x + 20, y + 2, 2, 6, '#ffe9a0bb');
      r(x + 2, y + 20, 6, 2, '#ffe9a0bb');
      r(x + 2, y + 16, 2, 6, '#ffe9a0bb');
      r(x + 16, y + 20, 6, 2, '#ffe9a0bb');
      r(x + 20, y + 16, 2, 6, '#ffe9a0bb');
    }
  }

  const hover = session.terrainHover;
  if (!hover || !terrain.inBounds(hover.cx, hover.cy)) return;
  const preview = terrain.previewAt(hover.cx, hover.cy, tool);
  const x = terrain.originX + hover.cx * terrain.tile;
  const y = terrain.originY + hover.cy * terrain.tile;
  const color = !preview.ok ? '#ff776b' : preview.changed ? (tool === 'erase' ? '#ffd27a' : '#fff4b0') : '#b9e8df';
  r(x, y, 24, 24, color + '2e');
  r(x, y, 24, 2, color);
  r(x, y + 22, 24, 2, color);
  r(x, y, 2, 24, color);
  r(x + 22, y, 2, 24, color);
  px(x + 5, y + 5, light, 2);
  px(x + 17, y + 5, light, 2);
  px(x + 5, y + 17, light, 2);
  px(x + 17, y + 17, light, 2);
}
