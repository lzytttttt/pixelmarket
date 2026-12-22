
// Live bindings: every renderer reads the current animation time without threading it through calls.
import { clamp, min, mix } from './math.js';
export let t = 0;
export let dt = 0;
export let frameTime = 16;

export function advanceClock(now, previous) {
  if (previous) frameTime = mix(frameTime, min(118, now - previous), 0.085);
  dt = previous ? clamp((now - previous) / 1000, 0, 0.099) : 0.016;
  t += dt;
  return dt;
}
