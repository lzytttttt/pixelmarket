
// World camera in logical pixels. W/H are the internal canvas resolution, CX/CY the viewport origin.
import { clamp, max, min, round } from '../core/math.js';
import { ctx, main } from './canvas.js';
export const viewport = { W: 0, H: 0, CX: 700, CY: 48 };

export function resize() {
  const stage = document.getElementById('stage');
  const w = stage.clientWidth || innerWidth;
  const h = stage.clientHeight || innerHeight;
  let scale = clamp(h / 380, w / 785, w / 526);
  if (w < h) scale = max(w / 363, h / 602);
  viewport.W = clamp(round(w / scale), 240, 1050);
  viewport.H = clamp(round(h / scale), 256, 604);
  main.width = viewport.W;
  main.height = viewport.H;
  ctx.imageSmoothingEnabled = false;
  document.documentElement.style.setProperty('--k', clamp(min(w / 1200, h / 686), 0.76, 1.4));
}
