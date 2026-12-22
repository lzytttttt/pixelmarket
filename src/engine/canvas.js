
import { $ } from '../ui/dom.js';
export const main = $('game');
export const ctx = main.getContext('2d', { alpha: false });

// `g` is a live graphics target. inSheet temporarily redirects all pixel helpers to a sprite canvas.
export let g = ctx;
export function useMainGraphics() {
  g = ctx;
}
export function inSheet(s, draw) {
  const previous = g;
  g = s.getContext('2d');
  g.imageSmoothingEnabled = false;
  draw();
  g = previous;
  return s;
}
