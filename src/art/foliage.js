// Garden and foliage helpers shared by all southern districts.
import { bollard } from './architecture.js';
import { cream, dark, fern, gold, ink, ivory, jade, laburnum, light, mah, pink, shadow, stone, white, wood } from './palette.js';
import { flower, sprig } from './props.js';
import { TAU, abs, ceil, clamp, cos, floor, hypot, mix, round, sin, sqrt } from '../core/math.js';
import { chance, pick, rand, ri } from '../core/rng.js';
import { g } from '../engine/canvas.js';
import { box, chain, ln, oval, poly, px, r, tint } from '../render/primitives.js';
export function ring(x,y,a,b,col,w=1){
let u=x+a,v=y,n=ceil(a*5);for(let i=1;i<=n;i++){let k=TAU*i/n,X=x+a*cos(k),Y=y+b*sin(k);ln(u,v,X,Y,col,w);u=X;v=Y}
}
export function dots(x,y,w,h,n,cs,sz=1){for(let k=0;k<n;k++)r(x+ri(0,w),y+ri(0,h),ri(1,sz),1,pick(cs))}
export function curved(c,z,x,y,bx,by,X,Y){
let v=x,u=y,n=ceil((abs(bx-x)+abs(by-y)+abs(X-bx)+abs(Y-by))*.6)+1;
for(let j=1;j<=n;j++){let q=j/n,a=1-q,X1=x*a*a+2*bx*a*q+X*q*q,Y1=y*a*a+2*by*a*q+Y*q*q;ln(v,u,X1,Y1,c,z);v=X1;u=Y1}
}
export function jewel(x,y,w,h,col,border=dark){
poly(border,x,y-h,x+w,y,x,y+h+1,x-w,y);poly(col,x,y-h+2,x+w-1,y,x,y+h-1,x-w+1,y);px(x-1,y-1,light,2)
}
export function spangle(x,y,h,c){r(x-h,y,2*h+1,1,c);r(x,y-h-1,1,2*h+3,c);if(h>2)box(x-1,y-1,3,3,light)}
export function leafball(x,y,w,h,p){
oval(x,y+1,w,h,p[0]);oval(x-1,y-2,w-1,h-1,p[1]);
for(let i=0;i<ceil(w*h/19)+5;i++){
let a=rand()*TAU,m=sqrt(rand()),u=round(w*cos(a)*m),v=round(h*sin(a)*m),k=clamp(round(2.35-u/w-v/h*1.4)+ri(-1,1),1,5);
let X=x+u,Y=y+v,l=ri(2,5);box(X-l,Y-2,l*2,5,p[k],2);
r(X+1,Y-3,l,2,p[k+1]);r(X-2,Y-2,3,1,p[k+1]);px(X-l,Y+1,p[k-1],2);px(X+2,Y,p[k-1]);if(chance(.24))px(X+2,Y-3,p[6])
}}
export function bough(x,y,w,h,p,trail=0){
let nodes=[];for(let i=0;i<ceil(w*h/60)+8;i++){
let a=rand()*TAU,d=sqrt(rand()),dx=w*cos(a)*d,dy=h*sin(a)*d-abs(dx*.1)*sin(dx*.15);nodes.push([x+dx,y+dy,ri(6,15),ri(6,10)])}
oval(x,y,w*.9,h*.8,p[1]);nodes.sort((a,b)=>b[1]-a[1]);
for(let [X,Y,u,v] of nodes){if(trail&&chance(.5))vine(X,Y,ri(8,trail),p);leafball(X,Y,u,v,p)}
}
export function vine(x,y,h,p=jade){
let phase=rand()*7;for(let i=0;i<h;i++){let X=x+sin(phase+i/6)*1.8;
px(X,y+i,p[1]);if(i%3===0){let f=chance(.5)?1:-1;ln(X,y+i,X+f*ri(1,3),y+i+3,p[ri(2,4)],2);px(X+1,y+i+2,p[5],1)}
}}
export function blossomTree(x,y,h,w,p,lean=0){
let tx=x+lean,ty=y-h;
oval(x+13,y-1,w*.77,13,shadow);oval(x+5,y,16,4,'#2d142d56');
for(let i=0;i<8;i++){
let X=x+ri(-24,24),Y=y+ri(-3,4);chain('#301e30',4,X,Y,x-1,y-9,tx-4,ty);chain('#894333',2,X+1,Y,x,y-8,tx-3,ty)
}
let B=[];
for(let j=0;j<7;j++){
let a=TAU*(j+.14)/7,u=tx+cos(a)*w*.68,v=ty+sin(a)*w*.31;
let q=x+(u-x)*ri(27,68)/100,V=y-h*ri(40,80)/100;
for(let off=0;off<3;off++){let n=off*.6;chain([ink,'#703138','#b85836'][off],8-off*3,x-4+n,y-4,x-5+lean*.48+n,y-h*.35,q-3+n,V,u+n,v)}
B.push([u,v])
}
for(let j=0;j<8;j++){let dx=ri(-6,5);ln(x+dx,y-5,x+dx+lean*.35,y-h*.25,pick(['#5c2e36','#994538','#321f32']))}
for(let [u,v] of B)leafball(u,v,w*.33,w*.21,p);
bough(tx,ty-6,w,w*.43,p,p===laburnum?39:12);
for(let i=0;i<13;i++){let u=tx+ri(-w*.81,w*.74),v=ty-4+ri(-w*.42,w*.23);leafball(u,v,ri(8,19),ri(5,14),p);
for(let j=0;j<7;j++)r(u+ri(-8,5),v+ri(-9,0),ri(2,5),2,p[ri(4,6)])}sprig(x-8,y+1,14,.87,1,true)
}
export function turf(x,y,w,h,lo='#317257',mid='#71a84d',hi='#b3cf50'){
r(x,y,w,h,mid);
for(let i=0;i<w*h/380;i++){
let X=x+ri(0,w),Y=y+ri(0,h),c=pick([lo+'32',hi+'36',hi+'4a']);oval(X,Y,ri(6,26),ri(5,19),c)
}
for(let i=0;i<w*h/21;i++){let X=x+ri(0,w),Y=y+ri(0,h),k=ri(1,4);r(X,Y,ri(2,6),1,pick([lo+'68',hi+'99',lo+'33']));if(chance(.43)){ln(X,Y,X-1,Y-k,lo);px(X+1,Y-2,hi,2);px(X+2,Y-3,hi)}if(chance(.014))flower(X,Y,pick([gold,cream,pink]))}
}
export function terrace(x,y,w,h,p=ivory,a=16,b=9){
g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
for(let j=0;j<h/b;j++){
let Y=y+j*b;for(let i=-1;i<w/a+1;i++){
let X=x+i*a+(j%2?floor(a/2):0),d=ri(0,9),c=pick([p[3],p[4],p[4],p[4],p[5]]);
r(X,Y,a,b,p[2]);r(X+1,Y,a-1,b-1,c);r(X+1,Y,a-2,1,p[5]);px(X,Y,p[1]);
if(d<3)r(X+2,Y+2,ri(1,5),1,p[5]);if(d===1)chain(p[3],1,X+3,Y+b-2,X+6,Y+b-4,X+5,Y+b-6);if(d===4)r(X+1,Y+b-2,6,1,p[3])
}}g.restore()
}
export function rock(x,y,w,h,p=stone){
let l=x-w,m=y-h;
poly(p[0],l,y-2,l+1,m+h*.48,x-w*.5,m,x+w*.45,m,x+w,m+h*.45,x+w+1,y,x+w*.26,y+3,l+4,y+2);
poly(p[1],l+2,y-2,l+2,m+h*.51,x-w*.5,m+1,x+w*.4,m+1,x+w-1,m+h*.5,x+w-1,y-2,x+w*.22,y+1,l+6,y);
poly(p[3],l+2,y-4,l+1,m+h*.53,x-w*.45,m+1,x+w*.37,m+1,x+w*.18,m+h*.51,x-1,y);
poly(p[4],l+1,m+h*.56,x-w*.44,m-1,x+w*.44,m,x+w*.78,m+h*.34,x+w*.12,m+h*.51,x-w*.35,m+h*.38);
r(x-w*.41,m,w*.78,1,p[5]);ln(x+w*.13,m+h*.55,x,y-2,p[2]);
for(let i=0;i<w/2;i++)r(x+ri(-w+4,w-4),ri(m+1,y-3),ri(1,4),1,pick([p[2],p[3],p[4]]))
}
export function grassBank(x,y,w,h,p=fern){
for(let i=0;i<w;i+=ri(8,16))rock(x+i,y+ri(-4,3),ri(6,15),ri(7,14));
for(let i=0;i<w;i+=ri(10,25)){let Y=y-ri(9,16);leafball(x+i,Y,ri(9,18),ri(6,h),p);if(chance(.42))sprig(x+i,Y,12,1.1,1,true)}
}
export function pool(x,y,w,h,lotus=false){
for(let i=0;i<h;i++){let n=round(13*sin(i*.018)+9*sin(i*.042));r(x,y+i,w,1,tint(lotus?'#13657a':'#148784',n))}
for(let j=0;j<w*h/270;j++){let X=ri(x,x+w),Y=ri(y,y+h);
oval(X,Y,ri(5,20),ri(4,13),pick(['#3bb99d19','#053a582e','#44dfba24','#14486a27']))}
for(let j=0;j<w*h/44;j++){let X=ri(x,x+w),Y=ri(y,y+h),l=ri(2,12);let c=pick(['#69e3c769','#9ce6be55','#07315555','#09345677']);
r(X,Y,l,1,c);if(chance(.3))r(X+l-1,Y-1,ri(1,6),1,c)}
}
export function pad(x,y,w,lot=0){
let h=w*.43,p=pick([jade,fern,['#142c3c','#11504f','#146953','#268053','#5c9c47','#92b951','#d7ed79']]);
oval(x+3,y+4,w+1,h,'#08284199');oval(x,y+1,w,h,p[0]);oval(x,y,w,h,p[2]);oval(x-1,y-1,w-1,h-1,p[4]);
poly(p[3],x,y,x-w*.6,y+h*.59,x-1,y+h,x+w*.75,y+h*.44,x+w-1,y-1);
for(let j=0;j<7;j++){let a=TAU*(j+.5)/7;ln(x,y,x+(w-2)*cos(a),y+(h-1)*sin(a),p[5])}
poly('#0e525a',x,y,x+w,y-3,x+w+1,y+1);r(x-w*.45,y-h,w*.82,1,p[6]);px(x-1,y-1,p[6],2);
if(lot){let c=lot===1?['#bb2e61','#f15a89','#ffafbc',white]:['#329e91','#8fe9c8','#eeffed',white];
for(let i=-2;i<=2;i++){let X=x+4*i,Y=y-11+abs(i)*3;poly(c[0],x,y+1,X-2,Y,X+2,Y+2,x+3,y);poly(c[2],x,y-1,X-1,Y-1,X+2,Y+4)}
r(x-5,y-3,11,2,c[1]);r(x-2,y-5,5,2,gold);px(x-2,y-5,light,2)}
}
export function pads(x,y,w,h,n){
let a=[];for(let i=0;i<n;i++){let v=rand()*TAU,s=sqrt(rand());a.push([x+cos(v)*s*w,y+sin(v)*s*h,ri(5,14),pick([0,0,0,0,1,1,2])])}
a.sort((a,b)=>a[1]-b[1]);for(let b of a)pad(...b)
}
export function timberWalk(x,y,X,Y,w=24,rails=true){
let len=hypot(X-x,Y-y),a=(X-x)/len,b=(Y-y)/len,wx=b*w,wy=-a*w*.77,m=round(len/6);
poly('#092d40a1',x+wx+5,y+wy+9,X+wx+5,Y+wy+9,X-wx+5,Y-wy+9,x-wx+5,y-wy+9);
for(let j of [-1,1]){ln(x+wx*j-2,y+wy*j-2,X+wx*j-2,Y+wy*j-2,ink,6);ln(x+wx*j-1,y+wy*j-1,X+wx*j-1,Y+wy*j-1,wood,3)}
for(let i=0;i<=m;i++){let U=mix(x,X,i/m),V=mix(y,Y,i/m),d=ri(0,2),c=pick(['#a95736','#b75c36','#cd763d','#c57141','#cf7c45']);
for(let j=0;j<7;j++)ln(U+wx+a*j,V+wy+b*j,U-wx+a*j,V-wy+b*j,j===0?dark:j===1?'#fba958':c,2);
for(let k=0;k<4;k++){let q=rand()*1.75-.85;ln(U+wx*q+3*a,V+wy*q+3*b,U+wx*q+3*a+b*5,V+wy*q+3*b-a*5,'#883c3166')}
for(let j of [-.88,.88])px(U+wx*j+3*a,V+wy*j+3*b,mah,2)}
if(rails){
let count=round(len/56);
for(let j of [-1,1])for(let i=0;i<=count;i++){let U=mix(x,X,i/count)+wx*j,V=mix(y,Y,i/count)+wy*j;
if(i){let u=U-(X-x)/count,v=V-(Y-y)/count;curved(ink,2,u,v-13,(u+U)/2,(v+V)/2-2,U,V-13);curved('#dfa853',1,u,v-13,(u+U)/2,(v+V)/2-2,U,V-13)}
bollard(U,V,16)}
}}
