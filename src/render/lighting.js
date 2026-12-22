// Day/night lighting: warm lamp pools, twilight mask, dusk cache, fireflies and river glow.
import { hero, person } from '../art/characters.js';
import { cream, gold, white } from '../art/palette.js';
import { t } from '../core/clock.js';
import { HH, WW, abs, clamp, cos, floor, hypot, mod, round, sin } from '../core/math.js';
import { g, inSheet } from '../engine/canvas.js';
import { viewport } from '../engine/viewport.js';
import { P, player, runtime, session } from '../game/session.js';
import { store } from '../game/state.js';
import { alpha, glow, oval, poly, px, r, sheet } from './primitives.js';
import { viewLayer } from './view-layer.js';
import { boats, lamps, pollen } from '../world/registries.js';
import { byBridge } from '../world/spatial.js';
import { visible } from '../world/visibility.js';
export let evening=null,warmLight=null,streetLight=null;
export function ambientLight(){
if(!warmLight){
warmLight=sheet(WW,HH);streetLight=sheet(WW,HH);
for(let k=0;k<=1;k++)inSheet(k?streetLight:warmLight,()=>{
for(let {x,y,c} of lamps){
let dense=(y>400&&x>940&&x<1247)||(x>945&&x<1107&&y<114)||(x>1715&&x<1984&&y<151)||(y>384&&y<430&&x<1190&&x>1000);
glow(x,y,dense?17:16+17*k,'#ff8525',.11+k*(dense?.24:.36));glow(x,y,8,'#ffac45',.18+k*.33)
}
})
}
g.save();g.globalCompositeOperation='lighter';
if(runtime.night<.995)alpha(1-runtime.night,()=>viewLayer(warmLight));
if(runtime.night>.005)alpha(runtime.night,()=>viewLayer(streetLight));
g.restore()
}

export function dusk(){
if(evening)return evening;
evening=sheet(WW,HH);
inSheet(evening,()=>{
r(0,0,WW,HH,'#101137');r(0,230,WW,150,'#081943');
for(let [x,y,rad,z] of [[186,524,178,.62],[673,562,229,.7],[1102,578,218,.84],[1034,577,83,.48],[1177,577,86,.5],[1484,466,174,.76],[1484,573,132,.59],[1958,564,175,.44],[1810,563,130,.36],[1946,653,99,.55],[299,637,156,.52],[1327,388,130,.43]]){
glow(x,y,rad,'#ffffff',z,'destination-out')}
for(let l of lamps)glow(l.x,l.y,l.y<137?41:50,'#ffffff',l.y<129?.30:.38,'destination-out');
for(let x=50;x<WW;x+=92){glow(x,166,93,'#ffffff',.46,'destination-out');glow(x,434,56,'#ffffff',.29,'destination-out')}
});
return evening
}
export function lightScene(){
g.save();g.translate(-round(viewport.CX),-round(viewport.CY));
let sunset=clamp(1-abs(store.state.day-1076)/68,0,1)*(1-runtime.night*.4);
if(runtime.night<.98){
for(let x=floor((viewport.CX-400)/412)*412;x<viewport.CX+viewport.W+350;x+=412){
let u=x+sin(t*.16)*18;glow(u,115,155,'#ff9132',.115*(1-runtime.night));glow(u+165,302,124,'#ffc549',.095*(1-runtime.night));
alpha(.044*(1-runtime.night),()=>{poly('#ffe379',u-74,0,u+16,0,u+391,HH,u+253,HH);poly('#fff8b6',u-116,0,u-84,0,u+247,HH,u+211,HH)})
}
}
if(sunset>.01)alpha(sunset*.24,()=>r(viewport.CX,viewport.CY,viewport.W,viewport.H,'#f95c35'));
if(runtime.night>.005){
let layer=dusk();alpha(runtime.night*.611,()=>viewLayer(layer));g.globalCompositeOperation='multiply';alpha(runtime.night*.2,()=>r(viewport.CX,viewport.CY,viewport.W,viewport.H,'#484d9c'));g.globalCompositeOperation='source-over'
}
ambientLight();
if(runtime.night>.01)for(let l of lamps){let {x,y,c}=l;
if(!visible(x,45)||y<viewport.CY-(y<225?83:44)||y>viewport.CY+viewport.H+42)continue;
let a=runtime.night*(.87+.09*sin(t*3+x));
if(runtime.night>.02){alpha(a,()=>{oval(x,y,2,3,c===0?'#ff6a2a':'#ffaf39');r(x-1,y-2,2,5,'#ffec87');px(x,y,white)})}
if(a>.04&&y>118&&y<225){
for(let i=0;i<13;i++){let dx=sin(i*1.13+x+t*1.8)*5;alpha(a*(1-i/15)*.68,()=>r(x+dx-4,235+i*4,8+sin(t+x+i)*4,1+i%2,i%3===0?'#ffcf64':'#ff8c33'))}
glow(x,250,26,'#ff7026',.24*a)
}
}
if(runtime.night>.01){
for(let i=0;i<WW;i+=86){if(!visible(i))continue;glow(i,160,77,'#ff8635',runtime.night*.15);if(i%3===0)glow(i,426,54,'#fda544',runtime.night*.38)}
for(let b of boats)if(visible(b.x)){glow(b.x,b.y-16,44,'#ff9538',.25*runtime.night);glow(b.x+21*b.face,b.y-15,18,'#ffae43',.30*runtime.night)}
glow(player.x,player.y-16,32,'#ffa636',.36*runtime.night);
if(!P.aboard||!byBridge(P.x)){
alpha(runtime.night*.72,()=>person(P.x+(P.aboard?5*P.face:0),P.y-(P.aboard?6:0),hero,P.aboard?'d':P.dir,P.step,mod(t,4)<.12,false));
if(P.aboard){let x=P.x-45*P.face;glow(x,P.y-30,32,'#ff902e',.8*runtime.night);px(x,P.y-31,'#ffdc6f',3)}
}
}
for(let [x,y,v] of pollen){
if(!visible(x,37)||y<viewport.CY-26||y>viewport.CY+viewport.H+26)continue;let X=x+sin(t*.9+v*5)*14,Y=y+cos(t*.73+v*8)*10,k=(.5+.5*sin(t*2.6+v))*(.14+.85*runtime.night);
if(k>.15){glow(X,Y,10,'#c2fc40',k*.93);alpha(k,()=>px(X,Y,'#fbff9d',k>.6?2:1))}
}
for(let k=0;k<41;k++){
let X=viewport.CX+mod(k*76-t*6-viewport.CX,viewport.W),Y=viewport.CY+mod(k*43+sin(k+t*.8)*12+t*2-viewport.CY,viewport.H);alpha(.38+.28*sin(k*4+t*2),()=>px(X,Y,cream,k%13?1:2))
}
if(store.state.end||session.cut>=0)for(let i=0;i<42;i++){
let rnd=mod(sin(i*75.672+135.53)*8737.23,1),dx=mod(sin(i*13.51+63.5)*4387.67,1);
let u=mod(dx+session.celebrate*(.009+rnd*.005),1),x=1964-u*1390,y=253+rnd*96+sin(i+t*1.2)*2;
if(!visible(x,29)||session.cut>=0&&i>session.cut*8||byBridge(x)||boats.some(b=>abs(b.x-x)<b.w/2&&abs(b.y-10-y)<19)||P.aboard&&hypot(x-P.x,y-P.y)<41)continue;
alpha(runtime.night,()=>{glow(x,y-3,15,'#ff8a29',.76);r(x-1,y-6,3,5,'#ffe66b');px(x,y-7,white);r(x-2,y+5,5,1,gold)})
}
g.restore()
}
