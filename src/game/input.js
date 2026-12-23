// Keyboard, pointer, touch-stick and UI button wiring. The bootstrap passes only start-screen hooks.

import { ac, audioOn, toggleSound } from '../audio/audio.js';
import { clamp, hypot, max, round } from '../core/math.js';
import { main } from '../engine/canvas.js';
import { resize, viewport } from '../engine/viewport.js';
import { finishNight } from './finale.js';
import { drumHit, flipCake } from './minigames.js';
import { P, session } from './session.js';
import { save } from './state.js';
import { openBook } from '../ui/book.js';
import { dismiss, panel, release, veil } from '../ui/dialog.js';
import { $ } from '../ui/dom.js';
import { toggleTime } from '../ui/hud.js';
import {
  closeTerrain,
  initTerrainUI,
  openTerrain,
  setTerrainTool,
  terrainHoverClear,
  terrainPointerDown,
  terrainPointerMove,
  terrainPointerUp,
  undoBuildAction,
} from '../ui/terrain.js';
import { notice } from '../ui/toast.js';
import { camera } from '../world/camera.js';
import { act, nearestAction, pickAt, stopPath, targetAt, toggleCruise } from '../world/controller.js';
export function initInput(hooks) {
  initTerrainUI();
  function mapPos(e) {
    const b = main.getBoundingClientRect();
    return {
      x: round(viewport.CX) + ((e.clientX - b.left) * viewport.W) / b.width,
      y: round(viewport.CY) + ((e.clientY - b.top) * viewport.H) / b.height,
    };
  }

  main.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || session.cut >= 0) return;
    if (session.mode === 'terrain') {
      if (terrainPointerDown(e, mapPos(e))) {
        main.setPointerCapture(e.pointerId);
        $('tip').hidden = true;
      }
      return;
    }
    if (session.mode) return;
    session.pointer = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      at: performance.now(),
      pos: mapPos(e),
      drag: false,
    };
    main.setPointerCapture(e.pointerId);
    $('tip').hidden = true;
  });

  main.addEventListener('pointermove', (e) => {
    if (session.mode === 'terrain') {
      terrainPointerMove(e, mapPos(e));
      main.style.cursor = 'crosshair';
      $('tip').hidden = true;
      return;
    }
    if (session.mode || session.cut >= 0) return;
    const pointer = session.pointer;
    if (!pointer) {
      if (e.pointerType !== 'mouse') return;
      const p = mapPos(e);
      session.hover = pickAt(p.x, p.y);
      main.style.cursor = session.hover ? 'pointer' : 'crosshair';
      $('tip').hidden = !session.hover;
      if (session.hover) {
        const tip = $('tip');
        tip.textContent = session.hover.n
          ? session.hover.n + (P.aboard ? ' · 靠岸' : ' · 登船')
          : session.hover.name + ' · ' + session.hover.job;
        tip.style.left = clamp(e.clientX, 77, innerWidth - 77) + 'px';
        tip.style.top = max(40, e.clientY - 16) + 'px';
      }
      return;
    }
    if (pointer.id !== e.pointerId) return;
    const dx = e.clientX - pointer.x;
    const dy = e.clientY - pointer.y;
    const L = hypot(dx, dy);
    if (!pointer.drag && L < 9) return;
    pointer.drag = true;
    const v = max(34, L);
    session.joyX = dx / v;
    session.joyY = dy / v;
    const joy = $('joy');
    joy.style.display = 'block';
    joy.style.left = pointer.x + 'px';
    joy.style.top = pointer.y + 'px';
    joy.firstElementChild.style.transform = 'translate(' + (session.joyX * 26) + 'px,' + (session.joyY * 26) + 'px)';
  });

  main.addEventListener('pointerup', (e) => {
    if (session.mode === 'terrain') {
      terrainPointerUp(e);
      return;
    }
    const pointer = session.pointer;
    if (!pointer || pointer.id !== e.pointerId) return;
    const { drag, pos } = pointer;
    session.pointer = null;
    session.joyX = 0;
    session.joyY = 0;
    $('joy').style.display = 'none';
    session.hover = null;
    if (!drag) targetAt(pos.x, pos.y);
  });
  main.addEventListener('pointercancel', (e) => {
    if (session.mode === 'terrain') {
      terrainPointerUp(e);
      terrainHoverClear();
    } else release();
  });
  main.addEventListener('pointerleave', () => {
    $('tip').hidden = true;
    session.hover = null;
    if (session.mode === 'terrain') terrainHoverClear();
  });

  function fullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return;
    }
    try {
      document.documentElement.requestFullscreen().catch(() => notice('浏览器未允许全屏，可以用 F11 切换。'));
    } catch (_) {
      notice('当前浏览器不支持全屏。');
    }
  }

  $('action').onclick = () => act(nearestAction());
  $('location').onclick = toggleTime;
  $('full').onclick = fullscreen;
  $('sail').onclick = toggleCruise;
  $('sound').onclick = toggleSound;
  $('south').onclick = () => openBook(4);
  $('goal').onclick = () => openBook(0);
  $('book').onclick = () => openBook(1);
  $('guide').onclick = () => openBook(3);
  $('money').onclick = () => openBook(2);
  veil.addEventListener('click', (e) => {
    if (e.target === veil) dismiss();
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (!hooks.isStarted()) {
      if (hooks.isStartReady() && (k === 'enter' || k === ' ')) {
        e.preventDefault();
        if (!e.repeat) hooks.beginGame();
      }
      return;
    }
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'enter'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    if (k === 'escape') {
      if (session.cut >= 0) finishNight();
      else if (session.mode === 'terrain') closeTerrain();
      else if (session.mode) dismiss();
      else stopPath();
      return;
    }
    if (session.cut >= 0) {
      if (k === ' ' || k === 'e') finishNight();
      return;
    }
    if (k === 'v') {
      toggleSound();
      return;
    }
    if (k === 'n') {
      if (session.mode === 'book' && session.bookPage === 4) dismiss();
      else if (!session.mode || session.mode === 'book') openBook(4);
      return;
    }
    if (k === 'm') {
      if (session.mode === 'book') dismiss();
      else if (!session.mode) openBook(0);
      return;
    }
    if (k === 'b') {
      if (session.mode === 'terrain') closeTerrain();
      else if (!session.mode) openTerrain();
      return;
    }
    if (session.mode === 'terrain') {
      if (k === '1') setTerrainTool('plank');
      else if (k === '2') setTerrainTool('lotus');
      else if (k === '3') setTerrainTool('erase');
      else if (k === 'z') undoBuildAction();
      else if (k === 'a' || k === 'arrowleft' || k === 'd' || k === 'arrowright') session.keys[k] = true;
      return;
    }
    if (session.mode) {
      if (session.mode === 'drum' && ['1', '2', '3'].includes(k)) {
        drumHit(+k - 1);
        return;
      }
      if (k === 'enter' && panel.contains(document.activeElement)) {
        document.activeElement.click();
        return;
      }
      if (['e', ' ', 'enter'].includes(k)) {
        if (session.mode === 'cake') flipCake();
        else if (session.mode === 'dialog' && session.activeDialog) session.activeDialog();
      }
      return;
    }
    if (k === 't') toggleTime();
    else if (k === 'f') fullscreen();
    else if (k === 'c') toggleCruise();
    else if ([' ', 'e', 'enter'].includes(k)) act(nearestAction());
    else {
      session.keys[k] = true;
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright'].includes(k)) {
        $('tip').hidden = true;
        session.hover = null;
      }
    }
  });
  window.addEventListener('keyup', (e) => {
    session.keys[e.key.toLowerCase()] = false;
  });
  window.addEventListener('blur', () => {
    if (session.mode === 'terrain') {
      terrainPointerUp(null);
      terrainHoverClear();
    }
    release();
  });
  window.addEventListener('resize', () => {
    resize();
    camera(true);
  });
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => {
    if (session.mode === 'terrain') {
      terrainPointerUp(null);
      terrainHoverClear();
    }
    release();
    if (ac && audioOn) {
      if (document.hidden) ac.suspend();
      else ac.resume();
    }
  });
}
