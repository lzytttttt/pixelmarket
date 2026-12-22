// Ambient animated layers: wind-blown fish kites, moving shade, water sparkles and herons.
import { spangle } from '../art/foliage.js';
import { cream, gold, ink, light, red, white } from '../art/palette.js';
import { t } from '../core/clock.js';
import { HH, PI, TAU, WW, abs, cos, mod, round, sin } from '../core/math.js';
import { ri } from '../core/rng.js';
import { g } from '../engine/canvas.js';
import { viewport } from '../engine/viewport.js';
import { runtime } from '../game/session.js';
import { alpha, at, chain, glow, ln, oval, poly, px, r, stamp } from '../render/primitives.js';
import { kiteData } from './registries.js';
import { heron, sceneryFrame } from './scene-cache.js';
import { visible } from './visibility.js';
export function clothFrame(fish,c,frame){
let src=kiteData.get(c);
if(!src){src=new Uint32Array(fish.getContext('2d').getImageData(0,0,91,44).data.buffer);kiteData.set(c,src)}
return sceneryFrame('cloth.'+c+'.'+frame,91,72,()=>{
let data=g.createImageData(91,72),dst=new Uint32Array(data.data.buffer);
for(let x=0;x<91;x++){let i=x-x%2,k=round(sin(TAU*frame/24-i*.072)*(3+i*.05)-i*.107)+21;
for(let j=0;j<44;j++)dst[(j+k)*91+x]=src[j*91+x]}
g.putImageData(data,0,0)
})
}
export function kite(c,x,y,phase,size=1,flip=1){
let p=[['#4a1e32','#af263c','#f33a31','#ff8145','#ffce50'],['#203148','#135166','#128d94','#36c8b2','#b7f6c0'],['#3b2452','#6b3687','#ad438b','#f9768a','#ffce77']][c];
let fish=sceneryFrame('kite'+c,91,44,()=>at(3,22,()=>{
for(let j of [-1,1]){poly(p[0],23,j*7,43,j*19,54,j*19,49,j*13,63,j*6);poly(p[2],26,j*8,43,j*17,51,j*18,47,j*13,58,j*5);ln(28,j*9,50,j*18,cream)}
for(let i=0;i<72;i++){
let q=i/72,z=round(5+8*sin((.22+q*.85)*PI)+.88*cos(i*.1));
r(i,-z,1,2*z+1,p[0]);r(i,-z+1,1,2*z-1,p[1]);r(i,-z+2,1,z*1.43,p[2]);r(i,-z+2,1,3,p[3]);r(i,z*.36,1,z*.58,cream);r(i,z*.64,1,z*.28,gold)
}
for(let j=-1;j<=1;j++){
for(let i=0;i<5;i++){let X=i*9+23+abs(j)*4,Y=j*5;
if(X>57&&j)continue;chain(j===1?p[1]:p[4],1,X,Y-4,X+5,Y-1,X+5,Y+1,X,Y+4);px(X,Y-2,p[3],2)
}}
oval(1,0,3,10,p[0]);oval(1,0,2,8,cream);r(1,-6,1,12,red);
oval(12,-3,7,7,p[0]);oval(12,-3,6,6,cream);oval(12,-3,4,4,ink);px(10,-6,white,3);
poly(p[0],17,4,32,7,39,16,27,15);poly(gold,19,5,31,8,36,14,27,13);ln(22,6,32,13,p[2],2);
poly(p[0],61,-4,72,-8,85,-14,77,-1,86,14,73,9,61,4);
poly(p[2],63,-3,72,-6,82,-11,75,0,83,11,73,7,63,3);ln(65,-2,80,-10,cream);ln(65,1,80,9,cream);
}));
at(x,y,()=>{
g.scale(size,size);
let z=t*2.17+phase,b=sin(z)*3;
chain(ink,1,-14,0,0,-10+b,0,9+b,-14,0);
stamp(clothFrame(fish,c,mod(round(z*24/TAU),24)),-3,-43)
},flip)
}
export function windKites(){
for(let [x,y,sz,k,side] of [[851,67,1.02,0,1],[851,81,.56,1,1],[1137,80,.96,1,1],[1135,56,.55,2,1],[585,61,1,2,1],[130,82,1.14,0,-1]])if(visible(x,130))kite(k,x,y,x,sz,side);
}
export function movingShade(){
let shadows=sceneryFrame('shadows',WW,HH,()=>{
for(let [x,y,w] of [[34,135,67],[316,142,58],[496,149,50],[791,138,53],[1149,148,40],[1518,121,64],[1712,131,72],[1875,156,111],[2110,132,66],[73,382,65],[342,393,38],[563,401,49],[1234,396,52],[1666,407,64],[2014,389,85],[895,508,53],[1232,499,51],[1334,516,34],[1459,485,46],[1592,526,52],[456,612,79],[1380,646,53]]){
for(let j=0;j<36;j++){
let u=ri(-w,w),v=ri(0,63),X=x+u+round(v*.67),Y=y+v,n=ri(8,27);
poly('#182341',X,Y,X+n*.58,Y-3,X+n+3,Y+3,X+n*.46,Y+3);
if(j%2===0)oval(X+13,Y+4,ri(3,14),ri(2,6),'#182341')
}
}
});
alpha(.137*(1-runtime.night),()=>stamp(shadows,sin(t*.78)*2,cos(t*.6)));
}
export function airAndWater(){
if(viewport.CY>381)return;
for(let [x,y] of [[141,302],[447,322],[730,293],[1163,288],[1746,299],[1967,308]]){
if(!visible(x,129))continue;
glow(x,y,94,'#fee775',(1-runtime.night)*.122);
for(let j=0;j<39;j++){
let u=mod(j*77.1,1),d=sin(j*51)*60,v=sin(t*2.3+j*76),X=x+d+v*3,Y=y+sin(j*24.1)*34;
if(v<.25)continue;alpha((v-.24)*.93,()=>{
let c=runtime.night>.65?'#6fcabf':j%2?'#fef9b6':'#8bf4e4';r(X,Y,2+6*u,1,c);px(X-2,Y+1,c);
if(v>.95)spangle(X+4,Y,1,light)
})
}}
for(let j=0;j<12;j++){
let xx=mod(j*113.8+t*3,WW),yy=297+sin(j*4.1+t*.38)*42;
if(!visible(xx,38))continue;
for(let k=0;k<4;k++){
let x=xx+cos(k*4.2+t*.25)*k*7,y=yy+sin(k*2.3)*k*3;
oval(x-5,y,9,3,'#05405d3f');poly('#0f595f81',x-12,y,x-16,y-3,x-15,y+3);r(x-5,y-1,5,1,'#c9f5b747')
}}
}
export function riverBirds(){
let u=mod(t,39);if(u>15||runtime.night>.56)return;
for(let j=0;j<4;j++){
let x=u*180-j*24-90,y=286+sin(x*.009)*37-abs(2-j)*14;
if(x<0||x>WW||!visible(x,25))continue;
oval(x+9,y+37,7,2,'#173d523e');heron(x,y,1,true,j*.7)
}
}
