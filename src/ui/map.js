// Illustrated map: south-island stamps, procedural river map and click-to-travel hit testing.
import { cedar, cream, dark, fabrics, gold, greens, ink, mah, pink, roofPal, sea, white, wood } from '../art/palette.js';
import { WW, abs, bridges, clamp, hypot, min, nearest, round } from '../core/math.js';
import { pick, ri, rng } from '../core/rng.js';
import { tours } from '../data/content.js';
import { landings } from '../data/world.js';
import { inSheet } from '../engine/canvas.js';
import { P } from '../game/session.js';
import { questIDs, store } from '../game/state.js';
import { box, chain, ln, oval, poly, px, r } from '../render/primitives.js';
import { dismiss } from './dialog.js';
import { $ } from './dom.js';
import { pocketLandmark } from './pocket-landmarks.js';
import { afloat, onFoot, route } from '../world/controller.js';
import { boats, get } from '../world/registries.js';
export function southMap(){
r(0,66,320,46,'#174546');r(1,68,318,36,'#15696a');
r(66,67,75,38,'#c87743');r(141,67,49,38,'#f1c080');r(190,67,55,38,'#76a444');r(210,68,19,35,'#ffd287');
for(let i=68;i<=105;i+=4)r(67,i,73,1,'#864534');
for(let x of [53,260]){r(x,66,6,27,wood);r(x+1,66,4,26,gold);for(let i=67;i<92;i+=3)r(x,i,5,1,cedar)}
r(32,92,27,4,cedar);ln(261,89,284,96,gold,4);ln(284,96,308,93,cedar,4);
for(let x of [0,13,63,138,191,243,252,318])for(let y of [78,98]){
oval(x,y,6,9,'#08454a');oval(x-1,y-3,5,7,'#39814d');r(x-5,y-5,7,3,'#83bb58')}
for(let i=0;i<64;i++){let x=ri(0,320),y=ri(103,110);oval(x,y,ri(3,8),4,'#14433f');oval(x-2,y-2,3,2,'#478956')}
for(let i=0;i<5;i++){let [id]=tours[i],X=[33,102,164,218,285][i];
oval(X,86,14,12,'#43283b');oval(X,85,13,12,'#ffdf79');oval(X,85,12,11,'#2e4851');pocketLandmark(id,X,86);
if(store.state.visits.includes(id)){oval(X+12,77,4,4,sea);chain(white,1,X+10,77,X+12,79,X+14,75)}
}
}
export function drawMap(){
let el=$('map'),X=x=>round(5+x*310/WW);inSheet(el,()=>{
let cache=rng.seed;rng.seed=12;
r(0,0,320,86,'#145c62');r(0,24,320,37,'#309995');r(0,0,320,16,'#157058');r(0,67,320,19,'#115657');
for(let i=0;i<124;i++)r(ri(2,317),ri(26,59),ri(2,7),1,'#7dd8ab');
for(let i=-2;i<320;i+=ri(11,17)){
let c=pick(roofPal),h=ri(3,9),w=ri(12,20);box(i,12,w,7,mah);r(i+2,13,w-3,5,wood);
for(let k=i+2;k<i+w-2;k+=4){r(k,14,3,4,dark);r(k,14,2,2,cream)}
poly(c[0],i-2,14,i+1,h,i+w-3,h,i+w+2,14);poly(c[3],i-2,12,i+1,h,i+w-3,h,i+w+2,12);
for(let k=i+2;k<i+w-3;k+=3)r(k,h,1,12-h,c[4]);r(i-1,12,w+3,1,gold);
r(i+1,67,w,9,mah);let p=pick(fabrics);for(let j=0;j<w;j+=4)r(i+j,68,4,4,j%8?p[1]:cream);
r(i,72,w,10,c[2]);for(let k=i+1;k<i+w-1;k+=3)r(k,72,1,9,c[4]);r(i,72,w,1,gold)
}
for(let x of [4,61,83,120,195,249,268,305]){
for(let y of [9,78]){r(x,y,2,8,mah);for(let i=0;i<7;i++){let X=x+ri(-6,6),Y=y+ri(-4,3);oval(X,Y,4,3,'#195040');oval(X,Y-1,3,2,pick(['#388742','#7bac37','#52a35a']));px(X-2,Y-2,'#b6da5e')}}
}
southMap();r(0,19,320,5,'#df9354');r(0,61,320,5,'#edac63');
for(let b of bridges){let x=X(b)-4;r(x,20,8,45,mah);r(x+1,20,6,45,gold);for(let j=24;j<62;j+=4)r(x+1,j,6,1,cedar)}
for(let d of landings){let x=X(d.x),y=d.z?63:22;r(x-4,y-4,8,9,'#f5be76');r(x,y-9,1,10,dark);r(x,y-9,7,5,ink);r(x+1,y-8,5,3,'#3aeab6')}
for(let b of boats){let x=X(b.x),y=round(29+(b.y-245)*.25);oval(x,y,6,2,ink);r(x-4,y-1,8,2,cedar);px(x-2,y-2,pink,2)}
for(let i=0;i<6;i++)oval(X(1840)+ri(-12,12),9+ri(-2,2),6,7,pick(greens[0].slice(2)));
for(let k=0;k<4;k++){let id=questIDs[k],o=get(id);if(k===3?store.state.end:store.state[id])continue;let x=X(o.x),y=k===1?36:k===2?65:9;oval(x,y,6,6,ink);oval(x,y,5,5,'#ffcc44');r(x-1,y-4,2,5,mah);px(x-1,y+2,mah,2)}
let x=X(P.x),y=P.y<=215?21:P.y>=389?min(100,63+(P.y-389)*.12):25+(P.y-216)*.22;oval(x,y,5,5,dark);oval(x,y,4,4,'#fff6ca');oval(x,y,3,3,'#ff9c18');rng.seed=cache
});
el.onclick=e=>{let box=el.getBoundingClientRect(),x=clamp(((e.clientX-box.left)/box.width*320-5)/310*WW,32,WW-32),y=(e.clientY-box.top)/box.height*112;
dismiss();if(y>73){route(get(tours[x<421?0:x<921?1:x<1286?2:x<1684?3:4][0]));return}
let target=nearest(questIDs.map(get),o=>hypot((o.x-x)*.145,(o.kind==='vendor'?36:o.y<216?9:65)-y));
if(abs(x-target.x)<68&&abs(y-(target.kind==='vendor'?36:target.y<216?9:65))<10){route(target);return}
if(y>25&&y<60)afloat(x,300);else onFoot(x,y<=25?193:430)}
}
