// Viewport visibility helper shared by render layers.
import { viewport } from '../engine/viewport.js';
export function visible(x,a=95){return x>viewport.CX-a&&x<viewport.CX+viewport.W+a}
