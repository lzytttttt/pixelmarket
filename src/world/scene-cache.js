// Deterministic one-off sprite frames and shared marsh-bird drawing.
import { curved, ring } from '../art/foliage.js';
import { gold, ink, mah, white } from '../art/palette.js';
import { t } from '../core/clock.js';
import { mod, sin } from '../core/math.js';
import { rng } from '../core/rng.js';
import { inSheet } from '../engine/canvas.js';
import { alpha, at, chain, ln, oval, poly, px, r, sheet } from '../render/primitives.js';
import { stages } from './registries.js';
export function sceneryFrame(id,w,h,f){
let s=stages.get(id);if(!s){let prev=rng.seed;rng.seed=75674;s=sheet(w,h);inSheet(s,f);stages.set(id,s);rng.seed=prev}return s
}
export function heron(x,y,f=1,flight=false,v=0){
at(x,y,()=>{
if(!flight){let drop=mod(t*.46+v,1);
alpha(.59*(1-drop),()=>ring(2,1,7+drop*13,2+drop*4,'#bdead9'));
chain('#43263b',1,-1,-12,-2,-6,-1,0);chain(mah,1,2,-10,3,-6,3,0);px(2,-6,gold)}
else{ln(-6,-8,-18,-7,mah);ln(-6,-9,-17,-9,mah)}
let y0=flight?-8:-11;
oval(-1,y0,8,4,'#afcace');oval(0,y0-1,7,3,'#ffffdf');
let l=flight?2:sin(t*1.4+v)*3,fX=flight?12:6,fY=y0-8+l;
curved(white,3,4,y0-2,flight?5:0,fY+5,fX,fY);oval(fX+2,fY,3,2,white);
r(fX+4,fY,8,1,gold);px(fX+3,fY-1,ink);ln(fX+3,fY-2,fX-5,fY-1,white);
if(!flight){poly('#f6f1d5',-11,-9,-5,-15,3,-13,-3,-10);ln(-9,-10,-1,-12,'#d1d6ce')}
else{let a=sin(t*8+v);for(let j=0;j<6;j++){let z=(16-j)*a;poly(j%2?'#fafff1':'#b7d3db',-6,-11,3,-8,-7+j,-8-z,-17+j*3,-8-z*1.32)}}
},f)
}
