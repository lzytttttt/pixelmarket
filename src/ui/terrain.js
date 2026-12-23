// 潮间营造界面：工具栏、视野平移、悬停提示与画布落笔的输入适配。
import { clickNote, note } from '../audio/audio.js';
import { clamp, HH, WW } from '../core/math.js';
import { viewport } from '../engine/viewport.js';
import {
  beginStroke,
  cellOfWorld,
  clearTerrain,
  endStroke,
  paintTerrain,
  stats,
  terrain,
  undoTerrain,
} from '../game/terrain.js';
import { P, session } from '../game/session.js';
import { dismiss } from './dialog.js';
import { $ } from './dom.js';
import { hud } from './hud.js';
import { icons } from './icons.js';
import { notice } from './toast.js';
import { camera, panTerrainBy } from '../world/camera.js';
import { stopPath } from '../world/controller.js';

const TOOLS = ['plank', 'lotus', 'erase'];
const DEFAULT_HINT = '在两岸浅水带点按或拖动落笔；河心主航道留给来往的船。';
let bound = false;

function currentHint() {
  const hover = session.terrainHover;
  if (!hover) return DEFAULT_HINT;
  return terrain.previewAt(hover.cx, hover.cy, session.terrainTool).reason;
}

function refreshHint() {
  $('buildHint').textContent = currentHint();
}

export function refreshBuildUI() {
  const info = stats();
  $('buildStatus').textContent = info.total ? '河面新景 ' + info.total + ' 格' : '等待落笔';
  $('buildStats').textContent = '木栈 ' + info.plank + ' · 莲田 ' + info.lotus;
  $('buildCount').textContent = info.total;
  $('buildUndo').disabled = terrain.historySize() === 0;
  $('buildClear').disabled = info.total === 0;
  for (const button of document.querySelectorAll('.build-tool')) {
    const active = button.dataset.tool === session.terrainTool;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
  refreshHint();
}

export function setTerrainTool(tool) {
  if (!TOOLS.includes(tool)) return;
  if (session.terrainTool === tool) return;
  session.terrainTool = tool;
  clickNote();
  refreshBuildUI();
}

export function openTerrain() {
  if (session.cut >= 0) return false;
  if (P.aboard) {
    notice('先靠岸，再展开营造图。', 2.4);
    return false;
  }
  dismiss();
  stopPath();
  session.mode = 'terrain';
  session.terrainTool = 'plank';
  session.terrainHover = null;
  session.terrainPointer = null;
  session.terrainCamX = clamp(viewport.CX, 0, Math.max(0, WW - viewport.W));
  viewport.CY = clamp(terrain.originY - 32, 0, Math.max(0, HH - viewport.H));
  $('stage').classList.add('building');
  $('buildBar').hidden = false;
  $('build').setAttribute('aria-expanded', 'true');
  icons();
  refreshBuildUI();
  return true;
}

export function closeTerrain() {
  if (session.mode !== 'terrain') return;
  if (session.terrainPointer) {
    endStroke();
    session.terrainPointer = null;
  }
  session.mode = '';
  session.terrainHover = null;
  session.terrainPointer = null;
  session.keys = {};
  $('stage').classList.remove('building');
  $('buildBar').hidden = true;
  $('build').setAttribute('aria-expanded', 'false');
  camera();
  hud();
  clickNote();
}

export function undoBuildAction() {
  const result = undoTerrain();
  if (!result.ok) {
    notice(result.reason, 2.2);
    return;
  }
  clickNote();
  refreshBuildUI();
}

export function clearBuildAction() {
  const result = clearTerrain();
  if (!result.ok) {
    notice(result.reason, 2.2);
    return;
  }
  clickNote();
  refreshBuildUI();
}

export function terrainHoverAt(pos) {
  if (session.mode !== 'terrain') return;
  const cell = cellOfWorld(pos.x, pos.y);
  const previous = session.terrainHover;
  if (!cell && !previous) return;
  if (cell && previous && cell.cx === previous.cx && cell.cy === previous.cy) return;
  session.terrainHover = cell ? { cx: cell.cx, cy: cell.cy } : null;
  refreshHint();
}

export function terrainHoverClear() {
  if (session.mode !== 'terrain') return;
  session.terrainHover = null;
  refreshHint();
}

export function terrainPointerDown(e, pos) {
  if (session.mode !== 'terrain' || e.button !== 0) return false;
  terrainHoverAt(pos);
  beginStroke();
  const cell = cellOfWorld(pos.x, pos.y);
  session.terrainPointer = { id: e.pointerId, lastKey: cell?.key ?? '' };
  if (cell) {
    const result = paintTerrain(cell.cx, cell.cy, session.terrainTool);
    if (result.changed) {
      note(520, 0.06, 0.025, 'triangle');
      refreshBuildUI();
    } else if (!result.ok) notice(result.reason, 2.2);
  }
  return true;
}

export function terrainPointerMove(e, pos) {
  if (session.mode !== 'terrain') return false;
  terrainHoverAt(pos);
  const pointer = session.terrainPointer;
  if (!pointer || pointer.id !== e.pointerId) return true;
  const cell = cellOfWorld(pos.x, pos.y);
  if (!cell || pointer.lastKey === cell.key) return true;
  pointer.lastKey = cell.key;
  const result = paintTerrain(cell.cx, cell.cy, session.terrainTool);
  if (result.changed) {
    note(560, 0.045, 0.02, 'triangle');
    refreshBuildUI();
  }
  refreshHint();
  return true;
}

export function terrainPointerUp(e) {
  if (session.mode !== 'terrain' || !session.terrainPointer) return;
  if (e && e.pointerId !== session.terrainPointer.id) return;
  endStroke();
  session.terrainPointer = null;
  refreshBuildUI();
}

export function initTerrainUI() {
  if (bound) return;
  bound = true;
  $('build').onclick = () => {
    if (session.mode === 'terrain') closeTerrain();
    else openTerrain();
  };
  for (const button of document.querySelectorAll('.build-tool')) {
    button.onclick = () => setTerrainTool(button.dataset.tool);
  }
  $('buildUndo').onclick = undoBuildAction;
  $('buildClear').onclick = clearBuildAction;
  $('buildDone').onclick = closeTerrain;
  $('buildWest').onclick = () => {
    panTerrainBy(-viewport.W * 0.58);
    session.terrainHover = null;
    refreshHint();
  };
  $('buildEast').onclick = () => {
    panTerrainBy(viewport.W * 0.58);
    session.terrainHover = null;
    refreshHint();
  };
  window.addEventListener('resize', () => {
    if (session.mode !== 'terrain') return;
    session.terrainCamX = clamp(session.terrainCamX, 0, Math.max(0, WW - viewport.W));
  });
  refreshBuildUI();
}
