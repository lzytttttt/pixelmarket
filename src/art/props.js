// Festival props: beams, plants, lanterns, baskets, stoves, crates and parasols.
import { cedar, cream, dark, fabrics, gold, greens, ink, mah, navy, red, shadow, white, wood } from './palette.js';
import { PI, abs, clamp, cos, max, round, sin } from '../core/math.js';
import { chance, pick, rand, ri } from '../core/rng.js';
import { at, chain, ln, oval, poly, px, r, tint } from '../render/primitives.js';
import { lamps, puffs } from '../world/registries.js';
export function beam(x,y,w,h,c=wood){r(x,y,w,h,ink);r(x+1,y,w-2,h,mah);r(x+1,y,w-3,h,c);r(x+1,y,1,h,tint(c,46));for(let i=0;i<h/7;i++){r(x+ri(1,w-3),y+ri(0,h-6),1,ri(2,6),'#51202b61')}}
export function rail(x,y,w,h=6){r(x,y,w,h,ink);r(x,y+1,w,h-2,wood);r(x,y+1,w,1,'#faab57');r(x+1,y+h-2,w-2,1,mah);for(let i=0;i<w/12;i++)r(x+ri(0,w-8),y+ri(2,max(2,h-3)),ri(2,6),1,'#55202c64')}
export function pot(x,y,w=8,c='#bd5439'){
oval(x,y,w,2,shadow);poly(ink,x-w,y-10,x+w,y-10,x+w-2,y-1,x+3,y+1,x-4,y+1,x-w+1,y-2);poly(c,x-w+1,y-9,x+w-1,y-9,x+w-3,y-2,x+2,y,x-3,y,x-w+2,y-3);r(x-w,y-10,w*2,3,tint(c,35));r(x-w+2,y-7,2,4,tint(c,53));r(x-w+3,y-8,w+2,1,gold);r(x+w-3,y-8,2,5,tint(c,-45));oval(x,y-10,w-1,1,dark)
}

export function sprig(x,y,n=13,s=1,style=0,flowers=false){
let p=greens[style];
for(let i=0;i<n;i++){let a=rand()*PI,dx=round(cos(a)*ri(6,18)*s),dy=round(sin(a)*ri(6,16)*s)-1,q=ri(1,3);let X=x+dx,Y=y-dy;
poly(p[0],x-2,y+1,x+dx*.52-3,y-dy*.7-1,X,Y-1,x+dx*.55+3,y-dy*.5,x+2,y+1);
poly(p[q],x,y,x+dx*.45-2,y-dy*.75,X,Y,x+dx*.62+2,y-dy*.6);
ln(x,y,X,Y,p[q+1]);ln(X,Y,X-dx*.36,Y+dy*.26,p[q+2]);
if(flowers&&chance(.46))flower(X,Y,pick(['#ff6354','#ed4380','#ffac37','#fff5ca']))
}}
export function flower(x,y,c){px(x-1,y-2,c,2);px(x-2,y,c,2);px(x+1,y,c,2);px(x,y+1,c,2);px(x-1,y,cream);px(x,y,'#fc9b23')}
export function plant(x,y,s=1,f=false){pot(x,y,round(7*s),pick(['#b4482e','#177574','#ad663c']));sprig(x,y-10,ri(9,14),s,ri(0,1),f)}
export function cluster(x,y,w,h,p=greens[0]){
oval(x,y,w,h,p[0]);let a=[];
for(let i=0;i<w*h/12;i++){let dx=ri(-w,w),dy=ri(-h,h);if((dx/w)**2+(dy/h)**2<1.11)a.push([dx,dy])}
a.sort((a,b)=>b[1]-a[1]);for(let [dx,dy] of a){let k=clamp(round(2-dy/h*1.7-dx/w*.55+ri(-1,1)),0,4);let X=x+dx,Y=y+dy;oval(X,Y,ri(2,5),ri(2,4),p[k]);r(X-2,Y-2,ri(2,4),1,p[k+1]);px(X-3,Y-1,p[k+1]);if(chance(.3))r(X+2,Y+1,2,2,p[max(k-1,0)])}
}
export function palm(x,y,h=92,lean=12,w=61){
let tx=x+lean,ty=y-h;
for(let k=0;k<h;k++){let u=k/h,dx=x+lean*u*u,q=round(5-2*u);r(dx-q,y-k,q*2+1,1,ink);r(dx-q+1,y-k,q*2-2,1,k%6?mah:dark);r(dx-q+1,y-k,q,1,k%6?wood:mah);if(k%6>2)r(dx-q+1,y-k,2,1,cedar)}
for(let i=0;i<12;i++){
let a=(i%2?1:-1),u=rand(),dx=a*w*(.38+.78*u),dy=ri(-33,27),bend=ri(14,28),p=greens[i<6?1:0],d=i<4?0:i<8?1:2;
if(i<2){dx*=.45;dy=-34}if(i>9){dx*=.5;dy=34}
for(let k=1;k<abs(dx);k++){
let l=k/abs(dx),X=tx+a*k,Y=ty+l*dy-4*bend*l*(1-l),sz=sin(PI*l)**.6*(i<4?9:13)*(.55+rand()*.65),sx=a*(3+sz*.27);
if(k%7===1)sz*=.48;
ln(X,Y,X+sx,Y+sz,p[0],2);ln(X,Y,X+sx,Y+sz-2,p[d+(k%4?1:0)],2);if(k%3)ln(X,Y,X+sx-1,Y+sz*.6,p[d+2]);ln(X,Y,X+sx*.6,Y-sz*.28,p[d+2],2)
}
for(let k=0;k<abs(dx);k++){let l=k/abs(dx);px(tx+a*k,ty+l*dy-4*bend*l*(1-l),p[d+3])}
}
for(let k=0;k<6;k++){let dx=tx+ri(-6,6),dy=ty+ri(2,8);oval(dx,dy,3,4,ink);oval(dx,dy,2,3,'#98732c');px(dx-2,dy-2,'#edb433',2)}
}
export function lantern(x,y,c=0,save=true,small=false){
let p=fabrics[c],s=small?3:5,h=small?4:6;
r(x-2,y-h-2,5,2,ink);ln(x,y+3,x,y+h+6,p[0]);r(x-1,y+h+3,3,4,p[1]);r(x-2,y+h,5,2,ink);oval(x,y,s,h,ink);oval(x,y,s-1,h-1,p[0]);oval(x-1,y,s-2,h-1,p[1]);r(x-2,y-h+2,2,h*2-4,p[2]);r(x-s+1,y-h+2,s*2-1,1,gold);r(x-s+1,y+h-2,s*2-1,1,gold);px(x-2,y-1,cream,2);
if(save)lamps.push({x,y,c})
}
export function cord(x,y,x1,y1,bow,spacing,mode=0){
let w=x1-x,F=i=>round(y+i*(y1-y)/w+bow*sin(i/w*PI));
for(let i=0;i<w;i++)ln(x+i,F(i),x+i+1,F(i+1),dark);
let n=0;for(let i=9;i<w-6;i+=spacing){let X=x+i,Y=F(i),c=[0,2,1,0,4,2,3][n++%7];
if(mode===1||mode===2&&n%4===0){ln(X,Y,X,Y+6,ink);lantern(X,Y+11,mode===1&&n%3?0:c,true,true)}
else{let h=ri(6,11);poly(fabrics[c][0],X-5,Y,X+5,Y,X+1,Y+h+2);poly(fabrics[c][1],X-5,Y,X+4,Y,X,Y+h);r(X-4,Y+1,7,1,fabrics[c][2]);px(X-1,Y+3,cream,2)}
}}

export function fruit(x,y,k=0){
let p=[['#ba4c22','#ff9821','#ffe355'],['#ad2441','#f94c46','#ffaf63'],['#426524','#8eb631','#d6df42'],['#582239','#a64476','#e47cb1'],['#957354','#f2d598','#fff6ca'],['#146348','#28a969','#8bdb55']][k%6];
oval(x,y,3,3,dark);oval(x,y,2,2,p[0]);oval(x-1,y-1,2,1,p[1]);px(x-1,y-2,p[2]);if(k===5){r(x-1,y-2,1,4,'#225638');r(x+1,y-2,1,4,'#225638')}if(k!==4&&k!==0){px(x,y-3,'#3e6526');r(x+1,y-4,2,1,'#9eba32')}
}
export function basket(x,y,k=0,w=10){
oval(x+2,y,w+1,3,shadow);oval(x,y-3,w,4,ink);oval(x,y-4,w-1,4,'#b4612f');for(let i=-w+2;i<w-2;i+=3)r(x+i,y-5,1,4,'#ec9742');oval(x,y-6,w,4,dark);oval(x,y-6,w-1,3,'#f0a44a');oval(x,y-6,w-2,2,mah);
if(k<6){for(let j=0;j<2;j++)for(let i=-w+3+j*2;i<w-2;i+=5)fruit(x+i,y-7+j*2+ri(-1,0),k);for(let i=-w+6;i<w-4;i+=5)fruit(x+i,y-ri(9,11),k)}
if(k===6){for(let i=0;i<w*2;i++)flower(x+ri(-w+3,w-3),y-ri(5,11),pick(['#ec3a5d','#ff7b47','#ffca41','#ffefe6']))}
if(k===7){for(let i=-w+4;i<w-3;i+=4){let X=x+i;ln(X,y-5,X+4,y-12,navy,3);ln(X,y-5,X+4,y-12,'#8fc2bd',2);ln(X,y-6,X+3,y-10,white);px(X+4,y-11,ink)}}
if(k===8)sprig(x,y-6,14,.8,0);
if(k===9){for(let i=-w+4;i<w-3;i+=4){let X=x+i;ln(X,y-4,X+1,y-14,cream);ln(X,y-7,X+1,y-12,red,3);px(X+1,y-11,'#ffb543',2);px(X,y-8,'#ffb543',2)}}
r(x-w+4,y-3,w*2-8,1,'#ffb85e')
}
export function stove(x,y,type=0,hot=false){
oval(x,y,10,3,ink);r(x-9,y-9,18,9,'#494455');r(x-7,y-8,2,8,'#838477');r(x-3,y-4,8,3,dark);r(x-2,y-3,5,2,'#fd542b');px(x,y-4,gold,2);oval(x,y-10,11,5,'#88877e');oval(x,y-10,10,4,'#211f2a');r(x-13,y-10,3,2,ink);r(x+10,y-10,3,2,ink);
if(type===0)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){let X=x+i*5,Y=y+j*2-11;oval(X,Y,2,1,gold);r(X-1,Y-1,3,1,cream);px(X-1,Y-1,white)}
else for(let i=-6;i<7;i+=4){ln(x+i-1,y-7,x+i+1,y-15,cream);ln(x+i-1,y-9,x+i+1,y-14,red,3);px(x+i+1,y-14,gold,2);px(x+i,y-11,'#ffa448',2);px(x+i,y-9,white)}
if(hot)puffs.push({x,y:y-14})
}
export function crate(x,y,w=20){
r(x,y-14,w,14,ink);r(x+1,y-12,w-2,11,'#93472f');for(let j=0;j<3;j++){r(x+1,y-12+j*4,w-2,3,cedar);r(x+1,y-12+j*4,w-2,1,gold)}
for(let i of [x+1,x+w-4]){r(i,y-13,3,12,wood);px(i+1,y-11,ink);px(i+1,y-4,ink)}
}
export function parasol(x,y,w=31,c=0,pole=32,shadowed=true){
let p=fabrics[c];if(shadowed)oval(x+6,y,w-1,7,shadow);beam(x-2,y-pole,4,pole,'#ac592d');
at(x,y-pole,()=>{
let h=round(w*.57);oval(0,1,w+1,round(w*.31),ink);oval(0,1,w,round(w*.31),p[0]);
for(let j=0;j<10;j++){
let a=PI*j/10,b=PI*(j+1)/10,X=-cos(a)*w,Y=sin(a)*w*.29,U=-cos(b)*w,V=sin(b)*w*.29;
let c1=j%2===0?(j<6?'#fff1be':'#ffcf84'):p[j>6?1:2];
poly(c1,0,-h,X*0.69,Y*.59-h*.51,X,Y,(X+U)/2,(Y+V)/2+2,U,V,U*.69,V*.59-h*.51);
chain(j<6?'#9f492f':'#87302a',1,X,Y,(X+U)/2,(Y+V)/2+2,U,V)
}
for(let j=0;j<11;j++){let a=PI*j/10,X=-cos(a)*w,Y=sin(a)*w*.29;chain(j<6?'#bf5630':'#a53528',1,0,-h,X*.69,Y*.59-h*.51,X,Y);px(X,Y+1,cream,1)}
oval(0,-h+1,4,2,p[0]);r(-2,-h-3,4,4,ink);r(-1,-h-3,2,3,gold);px(-1,-h-3,cream)
})
}
