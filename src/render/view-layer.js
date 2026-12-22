// Blit a cached world layer through the current camera viewport.
import { HH, max, min, round } from '../core/math.js';
import { g } from '../engine/canvas.js';
import { viewport } from '../engine/viewport.js';
export function viewLayer(s,y0=0,y1=HH){
let left=round(viewport.CX),top=max(round(viewport.CY),y0),h=min(round(viewport.CY)+viewport.H,y1)-top;
if(h>0)g.drawImage(s,left,top,viewport.W,h,left,top,viewport.W,h)
}
