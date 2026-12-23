
// Transient UI/control state (not persisted).
import { hero } from '../art/characters.js';
export const session = {
  mode: '',
  cut: -1,
  celebrate: 0,
  auto: false,
  nav: [],
  keys: {},
  pointer: null,
  joyX: 0,
  joyY: 0,
  focus: null,
  hover: null,
  toastEnd: 0,
  hintTimer: 0,
  autoText: '',
  mini: null,
  activeDialog: null,
  speaker: null,
  bookPage: 0,
  dayLocked: false,
  terrainTool: 'plank',
  terrainHover: null,
  terrainCamX: 0,
  terrainPointer: null,
};

// Mutable render/loading runtime. Kept separate from save data for easy resets and tests.
export const runtime = {
  night: 0,
  frame: 0,
  skiff: null,
  emptySkiff: null,
  cached: false,
  started: false,
  startReady: false,
};

export const player = {
  x: 1040,
  y: 208,
  m: hero,
  dir: 'd',
  aboard: false,
  phase: 0,
  walk: 0,
  step: 0,
  face: 1,
  boatV: 0,
};
export const P = player;
