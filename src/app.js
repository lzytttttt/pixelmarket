// Application bootstrap and frame orchestrator. All feature modules are composed here.

import { music } from './audio/audio.js';
import { advanceClock, t } from './core/clock.js';
import { HH, WW, clamp, mix } from './core/math.js';
import { createRuntime } from './engine/runtime.js';
import { resize, viewport } from './engine/viewport.js';
import { installCommands } from './game/commands.js';
import { endFrame, finishNight, floatWish } from './game/finale.js';
import { initInput } from './game/input.js';
import { talk } from './game/interactions.js';
import { drawPan, drumTick } from './game/minigames.js';
import { runtime, session } from './game/session.js';
import { save, store } from './game/state.js';
import { hydrateTerrain, terrain } from './game/terrain.js';
import { lightScene } from './render/lighting.js';
import { dismiss, release } from './ui/dialog.js';
import { $ } from './ui/dom.js';
import { hud } from './ui/hud.js';
import { icons, paintIcon } from './ui/icons.js';
import { sparkles } from './world/animated.js';
import { camera, panTerrainCamera } from './world/camera.js';
import { life, move, nearestAction } from './world/controller.js';
import { drawMarkers } from './world/markers.js';
import { world } from './world/renderer.js';
import { loadLayers, prepare } from './world/scenery.js';
export async function bootstrap() {
  const stage = $('stage');
  const startScreen = $('startScreen');
  const startBtn = $('startBtn');
  const startBtnLabel = $('startBtnLabel');
  let previous = 0;
  let hudAt = 0;
  const engine = createRuntime();
  engine.provide('terrain', terrain);
  engine.use(terrain);
  engine.on('terrain:change', (info) => {
    const count = $('buildCount');
    if (count) count.textContent = info.total;
  });

  installCommands({ talk, finishNight, dismiss });

  function setSceneInert(on) {
    for (const el of stage.children) {
      if (el !== startScreen) el.inert = on;
    }
  }

  function setStartReady() {
    if (runtime.startReady) return;
    runtime.startReady = true;
    startBtnLabel.textContent = '开始游市';
    startBtn.disabled = false;
    startScreen.setAttribute('aria-busy', 'false');
  }

  function beginGame() {
    if (runtime.started || !runtime.startReady) return;
    runtime.started = true;
    release();
    setSceneInert(false);
    stage.classList.remove('starting');
    $('tip').hidden = true;
    startScreen.classList.add('leaving');
    setTimeout(() => {
      if (runtime.started) {
        startScreen.hidden = true;
        startScreen.classList.remove('leaving');
      }
    }, 620);
  }

  function tick(now) {
    const delta = advanceClock(now, previous);
    previous = now;
    engine.update(delta);
    runtime.frame += 1;
    if (!session.mode) {
      if (session.cut < 0) {
        move(delta);
        if (runtime.started && !session.dayLocked && store.state.day < 1215) store.state.day += delta * 0.73;
      } else {
        session.cut += delta;
        if (session.cut > 8.8) finishNight();
      }
      life(delta);
    } else if (session.mode === 'cake') {
      session.mini.u += delta * session.mini.speed;
      drawPan();
    } else if (session.mode === 'drum') {
      drumTick(delta);
    }
    if (store.state.end || session.cut >= 0) session.celebrate += delta;
    runtime.night = mix(runtime.night, clamp((store.state.day - 1060) / 65, 0, 1), 1 - Math.exp(-delta * 1.8));
    if (session.cut >= 0) {
      viewport.CX = mix(viewport.CX, clamp(1890 - session.cut * 11.5 - viewport.W / 2, 0, WW - viewport.W), delta * 2.3);
      viewport.CY = mix(viewport.CY, clamp(196 + session.cut * 3 - viewport.H / 2, 0, HH - viewport.H), delta * 2.5);
    } else if (session.mode === 'terrain') {
      panTerrainCamera(delta);
    } else {
      camera();
    }
    endFrame();
    music();
    world();
    lightScene();
    sparkles();
    floatWish();
    drawMarkers();
    if (now > session.toastEnd) $('toast').classList.remove('visible');
    const f = nearestAction();
    if (f !== session.focus || t > hudAt) {
      session.focus = f;
      hud();
      hudAt = t + 0.12;
    }
    requestAnimationFrame(tick);
  }

  function start() {
    resize();
    icons();
    paintIcon($('speaker'), 'off');
    prepare();
    hydrateTerrain();
    runtime.night = clamp((store.state.day - 1060) / 65, 0, 1);
    camera(true);
    save();
    session.focus = nearestAction();
    hud();
    setStartReady();
    tick(performance.now());
  }

  setSceneInert(true);
  initInput({
    isStarted: () => runtime.started,
    isStartReady: () => runtime.startReady,
    beginGame,
  });
  startBtn.addEventListener('click', beginGame);

  await loadLayers();
  start();
}
