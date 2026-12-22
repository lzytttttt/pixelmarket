// Pixel characters: cached directional sprites for residents, visitors, the hero and cats.
import { cedar, cream, fabrics, gold, hairPal, ink, light, mah, navy, red, sea, skins, teal, wood } from './palette.js';
import { flower } from './props.js';
import { min } from '../core/math.js';
import { inSheet } from '../engine/canvas.js';
import { at, box, chain, ln, oval, poly, px, r, sheet, stamp } from '../render/primitives.js';
export function spec(c=0,hat=0,hair=0,skin=0,style=0,extra=0){return {c,hat,hair,skin,style,extra}}
export const hero={...spec(0,7,0,2,1),hero:true}, sailor=spec(1,1,2,1,0), sprites=new Map();

export function figure(m,dir='d',step=0,blink=false){
let id=[m.c,m.hat,m.hair,m.skin,m.style,m.extra,m.hero,dir,step,+blink].join('_');
if(sprites.has(id))return sprites.get(id);
let s=sheet(42,44);inSheet(s,()=>at(21,42,()=>{
let side=dir==='l'||dir==='r',back=dir==='u',B=m.hero,p=fabrics[m.c],q=hairPal[m.hair],f=skins[m.skin],hat=m.hat,dress=m.style===1||m.style===3,bob=step%2?-1:0;
let stride=step===1?1:step===3?-1:0,h=side?2:0;
for(let a of [-1,1]){
let X=(side?1:3)*a+(side?stride*a*3:0),Y=-2+(side?min(0,a*stride):min(0,a*stride*2));
ln(a*2-1,-7,X-1,Y,ink,4);ln(a*2,-6,X,Y,f[1],2);r(X-1,Y,side?5:4,3,ink);r(X,Y,3,1,B?red:wood)
}
at(0,bob,()=>{
if(dress){poly(ink,-5,-12,5,-12,7,-3,-7,-3);r(-5,-10,10,6,B?sea:p[0]);r(-5,-6,10,1,B?teal:p[2]);r(-4,-9,2,4,B?'#41c8a6':p[1])}
else{box(-5,-10,11,7,ink);r(-4,-9,8,4,navy);r(-4,-7,3,2,'#44506a');r(1,-7,3,2,'#353a57')}
if(m.style===3||B){box(-7,-23,14,13,q[0],2);r(-6,-16,2,5,q[1]);r(4,-14,2,4,q[1])}
box(-6,-17,13,10,ink,2);box(-5,-16,11,8,p[0]);r(-4,-15,8,6,p[1]);r(-4,-14,2,5,p[2]);r(-4,-10,9,1,gold);
if(!back){r(h-2,-16,4,3,f[1]);ln(-3+h,-14,h,-11,B?light:p[2]);ln(h,-11,h+3,-14,light)}
if(m.style===2&&!back){r(-3,-13,7,7,'#fff1cc');r(-2,-8,5,1,'#da9061')}
if(B){r(-6,-16,14,4,ink);r(-5,-16,12,3,sea);r(-5,-16,12,1,'#65ffcd');r(-3,-15,6,2,teal);r(-8,-14,4,2,sea);r(-10,-13+bob,4,2,teal);px(4,-15,cream,2)}
for(let a of [-1,1]){
if(side&&a===1)continue;
let X=side?-1:a*6,dx=side?-stride*4:0,dy=a*stride-1;
ln(X-1,-14,X-1+dx,-9+dy,ink,4);ln(X,-14,X+dx,-10+dy,p[0],2);px(X,-13,p[2],2);px(X+dx,-9+dy,f[2],2)
}
if((B||m.extra===1)&&(back||side)){let X=back?-4:-6;box(X,-15,9,9,ink,1);box(X+1,-14,7,7,cedar);r(X+1,-13,6,2,gold);px(X+3,-11,cream,2)}
if(hat===2||hat===5){oval(-2,-29,5,4,ink);oval(-2,-29,4,3,q[1]);r(-5,-30,4,1,q[2]);r(-6,-27,8,2,red)}
box(-7,-28,15,13,ink,3);box(-6,-29,13,12,q[0],3);box(-6,-27,13,9,q[1],3);
if(!back){
box(-5+h,-24,11-(side?1:0),10,f[0],2);box(-4+h,-23,10-(side?1:0),8,f[1],2);r(-3+h,-20,8,4,f[2]);r(-4+h,-21,9,2,f[1]);px(-6+h,-20,f[1],2);px(-5+h,-18,gold);
for(let a of [-1,1]){if(side&&a===1)continue;let X=side?4:a*3; r(X,-20,2,blink?1:3,ink);if(!blink)px(X,-20,light);r(X-1,-21,3,1,q[0]);r(X-1,-17,2,1,'#f87d62')}
px(h+1,-16,'#b5563b');r(-6,-25,13,3,q[1]);r(-6,-23,3+h,3,q[0]);r(-3+h,-23,2,2,q[1]);r(2+h,-23,4,1,q[1]);if(!side)r(5,-22,2,3,q[0]);else{r(-5,-23,4,6,q[1]);px(-2,-20,f[2],2)}
if(m.hair===3&&m.style===0){r(h-2,-17,6,2,q[2]);r(h,-18,2,1,q[2])}
}else{box(-6,-24,13,9,q[1],2);r(-5,-17,11,2,q[0]);r(-5,-23,1,5,q[2])}
r(-4,-27,6,1,q[2]);r(-5,-26,3,1,q[2]);
if(hat===1||hat===7){
let w=B?11:10;oval(0,-25,w,3,ink);oval(0,-25,w-1,2,'#e79136');r(-w+2,-25,2*w-3,1,cream);
if(B){box(-7,-33,15,9,ink,2);box(-6,-32,13,7,gold,2);r(-4,-32,8,1,light);r(-5,-31,10,2,'#ffe480');r(-6,-28,13,3,'#b52324');r(-6,-28,11,1,'#ff4a2b');r(-9,-25,18,1,'#ffe389');r(-9,-24,18,1,'#ffbb36');flower(-6,-28,'#fff3bb');px(-5,-28,gold,2)}
else{poly(ink,-11,-25,0,-33,12,-25);poly(gold,-9,-25,0,-32,10,-25);poly(cream,-8,-25,0,-32,3,-25);ln(-2,-30,-6,-25,'#d78237');ln(1,-30,5,-26,cedar);r(-10,-25,21,1,'#ffe78c');px(0,-32,mah,2)}
}
if(hat===3||hat===6){
let col=hat===6?['#b38164','#fff1be','#fffbe9']:p;
box(-7,-30,15,7,ink,2);box(-6,-30,13,6,col[0],2);r(-5,-29,10,4,col[1]);r(-6,-26,13,2,col[2]);r(-4,-29,3,1,col[2]);r(-8,-25,3,4,col[0]);px(-8,-25,col[1],2)
}
if(hat===2)flower(-5,-26,'#ff6746');
if(hat===4){r(-7,-26,15,3,p[1]);r(-6,-26,13,1,cream);r(-9,-25,4,2,p[0]);px(-8,-23,p[1],2)}
if(m.extra===2){ln(-15,-15,15,-17,ink,2);ln(-15,-15,15,-17,gold);for(let a of [-1,1]){ln(a*13,-15,a*13,-7,mah);oval(a*13,-7,5,3,ink);oval(a*13,-7,4,2,cedar);oval(a*13,-8,4,1,gold);px(a*13-1,-11,a===1?'#86b534':red,3)}}
})
},dir==='l'?-1:1));sprites.set(id,s);return s
}
export function person(x,y,m,dir='d',step=0,blink=false,shade=true){
if(shade){oval(x+3,y,9,3,'#37162752');oval(x,y,6,2,'#38182755')}
stamp(figure(m,dir,step,blink),x-21,y-42)
}
export function cat(x,y,j=0){at(x,y,()=>{
let c=j?'#e38933':'#ffedc1';chain(ink,3,-5,-3,-9,-4,-11,-8,-10,-10);chain(c,1,-5,-2,-9,-3,-10,-7,-9,-9);box(-6,-8,12,9,ink,2);box(-5,-7,10,7,c);r(-3,-6,2,3,cedar);box(-2,-12,11,9,ink,2);for(let k of [-2,6]){r(k,-14,3,6,ink);r(k+1,-13,1,4,red)}box(-1,-11,9,7,c,1);r(2,-11,3,3,cedar);px(1,-8,ink,1);px(6,-8,ink);px(4,-6,red);r(0,-4,7,1,red);px(3,-3,gold,2)
})}
