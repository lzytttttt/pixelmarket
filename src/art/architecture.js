// North-bank architecture: tiled roofs, gables, signs, awnings, stalls, piers and bridges.
import { cedar, cream, dark, fabrics, gold, ink, light, mah, red, roofPal, sea, shadow, wood } from './palette.js';
import { basket, beam, cord, crate, lantern, plant, pot, rail, stove } from './props.js';
import { NORTH, PI, SOUTH, WW, abs, ceil, clamp, floor, max, min, mix, round, sin } from '../core/math.js';
import { chance, pick, rand, ri } from '../core/rng.js';
import { at, box, chain, ln, oval, poly, px, r, textOn, tint } from '../render/primitives.js';
import { counters, stands } from '../world/registries.js';
export function spire(x,y,a=1){
at(x,y,()=>{poly(ink,-2,3,6,0,11,-11,11,-19,8,-11,1,-6,-5,-6);poly('#cc6926',-2,1,5,-1,10,-10,10,-15,7,-9,2,-6,-4,-5);chain(cream,1,-3,-5,3,-5,8,-10,10,-16);px(4,-4,light,2)},a)
}
export function tiles(x,y,w,h,id,carve=true,slant=9){
let p=roofPal[id],s=slant;
poly(ink,x+s-1,y-2,x+w-s+1,y-2,x+w+2,y+h+4,x-2,y+h+4);
poly(p[2],x+s,y,x+w-s,y,x+w,y+h,x,y+h);
let n=round((w-s)/6);
for(let i=0;i<n;i++){
let A=x+s+(w-s*2)*i/n,B=x+(w*i/n),step=ri(-1,1),phase=rand();
for(let j=0;j<h;j++){
let u=j/h,q=j%7,X=mix(A,B,u),ww=ceil(w/n)+1;
let d=clamp((j<4?1:j>h-5?2:3)+(phase<.20?-1:phase>.78?1:0),1,4);
r(X,y+j,ww,1,(q===6?p[1]:p[d]));px(X,y+j,p[1]);px(X+1,y+j,p[2]);r(X+2,y+j,2,1,q===6?p[2]:p[min(5,d+1)]);if(q===0||q===5)r(X+1,y+j,3,1,p[q===5?max(d-1,2):min(5,d+1)]);if(chance(.08))px(X+ri(1,4),y+j,p[ri(2,4)])
}
}
r(x-1,y+h,w+2,4,ink);r(x-1,y+h,w+1,1,p[1]);for(let i=x;i<x+w-3;i+=6){r(i,y+h-1,4,2,p[3]);px(i+1,y+h-1,p[5]);r(i+1,y+h+1,3,1,p[1])}
r(x,y+h+3,w,2,mah);r(x,y+h+3,w,1,carve?gold:cedar);
for(let a of [0,1]){let X=x+a*w,U=X+s*(1-2*a);ln(X-1,y+h,U-1,y-1,ink,4);ln(X,y+h,U,y,p[4],2);ln(X,y+h,U,y,carve?cream:p[5]);if(carve)spire(X+(a?0:1),y+h+1,a?1:-1)}
r(x+s-2,y-3,w-2*s+5,4,p[0]);r(x+s-1,y-2,w-2*s+3,2,p[4]);r(x+s-1,y-2,w-2*s+3,1,p[5])
}

export function gable(x,y,w,h,k){
let p=roofPal[k];at(x,y,()=>{
poly(ink,-w,1,0,-h-6,w,1);poly(mah,-w+4,0,0,-h+2,w-4,0);
for(let i=-w+8;i<w-6;i+=4)r(i,-(h-4)*(1-abs(i)/(w-4)),3,(h-4)*(1-abs(i)/(w-4)),i%3===0?wood:'#8d3e31');
for(let a of [-1,1]){ln(-2,-h-2,a*w-2,-2,ink,6);ln(-1,-h-1,a*w-1,-1,p[3],4);ln(0,-h,a*w,0,gold,2);ln(0,-h,a*w,0,cream);ln(0,-h+6,a*(w-7),0,cedar,2);spire(w*a,1,a)}
rail(-w-2,1,w*2+5);r(-w,3,2*w,1,gold);
for(let i=-w+3;i<w;i+=6){px(i,5,cream,2);px(i,7,wood,2)}
poly(ink,0,-h*.67,10,-h*.33,0,0,-10,-h*.33);poly(gold,0,-h*.67+3,7,-h*.33,0,-3,-7,-h*.33);poly(red,0,-h*.67+6,4,-h*.33,0,-6,-4,-h*.33);
r(-1,-h-12,3,13,dark);r(0,-h-11,1,12,gold);oval(0,-h-4,2,3,gold);px(-1,-h-5,light);px(0,-h-11,cream,2)
})
}
export function sign(x,y,name,c=0,v=false){
let w=v?17:9+name.length*11,h=v?name.length*12+6:18;
at(x-floor(w/2),y,()=>{r(2,3,w,h,'#231a28aa');box(0,0,w,h,ink,2);box(1,1,w-2,h-2,'#f2a54f',2);box(2,2,w-4,h-4,[dark,'#17645e','#a4332e','#283b52','#74333e'][c],1);
for(let a of [2,w-4])for(let b of [2,h-4])px(a,b,cream,2);
for(let i=0;i<name.length;i++)textOn(name[i],v?9:10+11*i,v?9+12*i:9.4,10,light)
})
}
export function awning(x,y,w,c,long=16){
let p=fabrics[c],n=round(w/9);r(x+2,y+5,w-1,long+5,'#231426a8');
for(let i=0;i<n;i++){
let X=x+round(i*w/n),W=round((i+1)*w/n)-round(i*w/n),u=(i/n-.5)*8,D=i%3===1;
let col=D?'#ffe1a3':p[1],high=D?'#fff3c8':p[2],low=D?'#e39555':p[0];
poly(col,X,y,X+W,y,X+W+u,long+y,X+u,long+y);ln(X,y,X+u,long+y,high,2);r(X,y, W,2,high);
r(X+u,y+long-1,W+1,5,ink);box(X+u,y+long,W+1,7,ink,2);box(X+u+1,y+long-1,W-1,7,low,2);r(X+u+1,y+long-1,W-1,2,high);r(X+u+2,y+long+3,W-3,1,col)
}
r(x-2,y-3,w+4,3,dark);r(x-1,y-2,w+2,1,gold)
}
export function merch(x,y,type,k){
if(type==='grill')return k%2?stove(x,y,1,true):basket(x,y,9);
if(type==='cake')return k%3?stove(x,y,0,true):basket(x,y,4);
if(type==='cloth'){for(let j=0;j<4;j++){let p=fabrics[(j+k)%6];r(x-10+j%2,y-4-j*4,20,4,ink);r(x-9+j%2,y-4-j*4,18,3,p[1]);r(x-7+j%2,y-4-j*4,2,3,p[2]);r(x+4,y-4-j*4,2,3,gold)}return}
if(type==='tea'||type==='drum'){pot(x-3,y,6,type==='tea'?'#307580':'#b54a2d');pot(x+6,y,4,'#cc7741');r(x-8,y-12,11,2,gold);px(x-4,y-14,cream,3);return}
basket(x,y,type==='fish'?7:type==='flower'?6:type==='leaf'?8:[2,0,1,5,3,4][k%6])
}
export function table(x,y,w,type,cloth=0,back=true){
let p=fabrics[cloth];oval(x+w/2+2,y,w/2,4,shadow);
for(let k of [x+1,x+w-6])beam(k,y-14,5,15);
r(x,y-17,w,12,ink);r(x+1,y-16,w-2,10,cedar);for(let i=x+2;i<x+w-3;i+=5)r(i,y-16,1,10,mah);
rail(x-1,y-10,w+2,4);rail(x-2,y-17,w+4,6);
r(x+3,y-14,w-6,10,p[0]);r(x+4,y-14,w-9,8,p[1]);r(x+4,y-9,w-9,1,p[2]);for(let i=x+7;i<x+w-6;i+=6){px(i,y-8,cream);px(i-1,y-7,gold);px(i+1,y-7,gold)}
r(x-1,y-16,w+2,2,'#f8a74e');
let n=max(1,floor(w/21));for(let k=0;k<n;k++)merch(x+round((k+.5)*w/n),y-15,type,k)
}
export function booth(x,y,w,h,k,name,c,type,roof=0){
let mid=x+floor(w/2),top=y-h,eave=top+43;
r(x,y-h+5,w,h-5,ink);r(x+2,eave,w-4,y-eave-1,'#542634');
for(let i=x+2;i<x+w-2;i+=6){let l=pick(['#733534','#823b31','#90412f','#693032']);r(i,eave,5,y-eave-2,l);r(i+1,eave,1,y-eave-2,tint(l,19))}
let ns=max(1,round(w/51));for(let j=0;j<ns;j++){
let X=x+round(w*j/ns)+6,sw=floor(w/ns)-11;
r(X,eave+7,sw,y-eave-7,mah);r(X+1,eave+7,sw-2,y-eave-8,ink);r(X+2,eave+9,sw-4,y-eave-16,'#462330');r(X+3,eave+11,sw-6,8,'#251d29');
for(let q=0;q<2;q++){
let yy=y-22-q*13;rail(X+1,yy,sw-2,4);
for(let i=X+4;i<X+sw-4;i+=ri(6,9)){let a=pick([sea,'#6b8754','#b34b2a','#af6630','#c68740','#cf9062',mah]);r(i,yy-5,5,5,a);r(i+1,yy-8,3,4,a);r(i+1,yy-5,1,4,tint(a,55));r(i+1,yy-7,3,1,gold)}
}
for(let a of [X-3,X+sw-1]){beam(a,eave,5,y-eave);r(a,eave+4,5,5,mah);r(a,y-9,5,2,gold);r(a,y-7,5,6,dark)}
if(type==='cloth'||type==='flower'){for(let u=X+5;u<X+sw-5;u+=7){let p=fabrics[ri(0,6)],h=ri(15,26);r(u,eave+7,6,h,p[0]);r(u,eave+7,4,h,p[1]);r(u,eave+h+4,5,1,gold);r(u,eave+h+2,4,1,cream)}}
}
r(x,eave,w,14,'#26162477');rail(x-2,y-5,w+4);rail(x-4,y,w+9);
for(let i of [x+1,x+w-7]){beam(i,eave,7,y-eave);r(i,y-14,7,1,cream);r(i,y-12,7,2,gold)}
tiles(x-5,top,w+10,43,k,roof!==2,roof===1?6:12);
if(roof===1){gable(mid,eave-3,floor(w*.34),41,k)}
if(roof===2){tiles(x-3,eave+4,w+6,12,k,false,5)}
else if(roof===0)awning(x+8,eave+5,w-16,c,13);
else{awning(x+7,eave+6,w-14,c,8)}
if(name)sign(mid,eave+(roof===1?-6:roof===2?-5:-10),name,[2,1,0,3,4,0,3][c]);
for(let i of [x+9,x+w-10]){let yy=eave+ri(19,25);r(i,eave+5,1,yy-eave,dark);lantern(i,yy,ri(0,1)?0:2)}
if(roof===2||w>115){let X=x+w-18;rail(X-5,eave+8,21,3);sign(X+3,eave+11,type==='grill'?'河虾':type==='tea'?'茶屋':type==='fruit'?'鲜果':'水市',2,true)}
let cy=y+ri(5,10);
counters.push({x:x+13,y:cy,w:w-26,type,c});
stands.push({x:mid+ri(-12,13),y:cy-9,type});
if(chance(.6))plant(x+4,y+6,1.15,true);else crate(x-1,y+8,15);
if(chance(.64))basket(x+w-7,y+10,pick([2,4,5,8]),9)
}
export function deck(y,h,top=true){
r(0,y,WW,h,'#6c3834');
for(let j=0;j<h;j+=6){
let X=-ri(0,59),Y=y+j;
while(X<WW){
let w=ri(30,85),c=pick(['#c67645','#d98951','#ce7e48','#d2834c','#c97642','#d48550','#cb7948']);
r(X,Y,w-1,5,c);r(X,Y,w-1,1,tint(c,29));r(X,Y+5,w,1,'#a15536');r(X,Y+4,w-1,1,tint(c,-9));
for(let i=0;i<w/10;i++)r(X+ri(1,w-10),Y+ri(1,4),ri(2,10),1,pick(['#a6523455','#ffcd754b','#87423636']));
px(X+2,Y+2,'#904c34');px(X+w-3,Y+2,'#914635');X+=w
}
}
if(top){
r(0,y,WW,33,'#45182c5e');r(0,y+33,WW,7,'#611f2f2b');
r(0,y+h,WW,12,ink);rail(0,y+h,WW,7);
for(let i=0;i<WW;i+=14){r(i,y+h+6,12,4,'#733831');r(i+1,y+h+6,12,1,wood)}
}
rail(0,top?y+h-3:y,WW,4);
}
export function bollard(x,y,h=16,roped=true){oval(x+3,y,6,2,shadow);beam(x-4,y-h,9,h);r(x-2,y-h+1,2,h-2,'#f59848');oval(x,y-h,4,2,ink);oval(x,y-h,3,1,'#ffbd6b');px(x-1,y-h,wood);if(roped){r(x-5,y-h+4,11,5,dark);for(let k=0;k<2;k++)r(x-4,y-h+4+k*2,9,1,'#f9c361')}}
export function rope(x,y,u,v,b){
for(let j=0;j<u-x;j++){let f=j/(u-x);let Y=mix(y,v,f)+b*(1-(2*f-1)**2);px(x+j,Y,ink,2);px(x+j,Y,'#f9bb61')}
}

export function pier(d){
let {x,z}=d,y=z?SOUTH-26:NORTH-3;
r(x-28,y+7,57,35,'#0c283777');r(x-24,y,48,35,ink);
for(let j=0;j<6;j++){let Y=y+j*5;r(x-23,Y,46,5,mah);r(x-22,Y,44,3,j%2?'#e38e56':'#d0793e');r(x-22,Y,44,1,'#ffbd6b');for(let k=0;k<4;k++)r(x+ri(-20,12),Y+ri(1,2),ri(3,8),1,'#91403269')}
for(let X of [x-27,x+26]){r(X-3,y+1,7,29,dark);r(X-2,y+1,4,28,wood);r(X-2,y,2,28,gold);bollard(X,y+2,13);bollard(X,y+31,17)}
let Y=z?y+2:y+31;beam(x-35,Y-32,4,34);r(x-36,Y-31,13,2,ink);lantern(x-27,Y-21,2);
r(x+23,Y-28,3,29,ink);r(x+23,Y-27,1,27,gold);poly(ink,x+25,Y-29,x+44,Y-25,x+25,Y-15);poly('#16b696',x+25,Y-28,x+41,Y-25,x+25,Y-17);r(x+27,Y-24,7,1,light);px(x+29,Y-26,light,2)
}
export function bridge(cx,j){
let y=NORTH-14,w=32,len=SOUTH-y+34;
r(cx-w+1,y+9,w*2+18,len-12,'#10263772');r(cx-w,y+2,2*w,len-2,ink);
for(let i=0;i<len;i+=5){let z=i/len;let c=sin(z*PI)>.57?pick(['#c87b4a','#df9350','#c97c46','#d88c51']):'#ab5030';r(cx-w,y+i,2*w,4,c);r(cx-w,y+i,2*w,1,'#ffbe72');for(let q=0;q<7;q++)r(cx+ri(-28,17),y+i+ri(1,3),ri(2,9),1,'#7a3e363c')}
for(let a of [-1,1]){
let X=cx+a*w;beam(X-4,y-5,8,len+7);beam(X-3,y-15,6,len,red);r(X-2,y-14,2,len,'#ffac4b');
for(let i=0;i<=6;i++){
let Y=y+round((len-4)*i/6);
bollard(X,Y,23);r(X-4,Y-20,9,2,red);r(X-3,Y-18,7,1,gold);if(i%2===0){r(X-2,Y-39,4,17,ink);lantern(X,Y-32,i%4===0?0:2)}
}
}
cord(cx-w,y-43,cx+w,y-43,8,12,0);cord(cx-w,y+len-47,cx+w,y+len-47,9,13,0);
}
