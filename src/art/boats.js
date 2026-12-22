// Boats: hull art, floating animation, vendor canopies, oars and steam.
import { hero, person, sailor, spec } from './characters.js';
import { cedar, cream, dark, fabrics, gold, ink, mah, navy, pink, red, sea, teal, white } from './palette.js';
import { basket, flower, lantern, parasol, pot, sprig, stove } from './props.js';
import { frameTime, t } from '../core/clock.js';
import { WW, abs, cos, floor, mod, round, sin } from '../core/math.js';
import { pick, rand, ri } from '../core/rng.js';
import { g, inSheet } from '../engine/canvas.js';
import { alpha, at, chain, ln, oval, poly, px, r, sheet, stamp } from '../render/primitives.js';
import { boats } from '../world/registries.js';
export function hull(w,c,passenger=false){
let p=fabrics[c],a=floor(w/2);
poly(ink,-a-3,-15,-a+12,-12,-a+24,-14,a-21,-14,a-8,-18,a+3,-23,a+1,-13,a-9,-2,a-22,5,-a+21,5,-a+6,-3);
poly('#84402b',-a,-13,-a+22,-12,a-21,-12,a,-19,a-6,-8,a-20,0,-a+18,0);
for(let j=-a+14;j<a-13;j+=6){ln(j,-11,j-3,-3,'#4d2830',2);ln(j+2,-11,j-1,-4,'#b85830',2)}
chain(gold,1,-a+1,-14,-a+20,-13,a-20,-13,a-1,-20);
for(let j=-a+17;j<a-17;j+=20){ln(j,-12,j-3,-4,dark,5);ln(j,-12,j-3,-4,cedar,3);ln(j,-12,j-3,-4,gold)}
}
export function boatSide(w,c,lit=false){
let a=floor(w/2),p=fabrics[c];
function curve(j){let f=j/a;return round(-3-10*(abs(f)**5)-(j>0?4*f**8:0))}
for(let i=-a;i<=a;i++){
let y=curve(i),b=round(6-11*abs(i/a)**5);
r(i,y-1,1,b-y+3,ink);r(i,y,1,b-y+1,'#733232');r(i,y,1,3,cedar);px(i,y,gold);px(i,y+2,mah);px(i,y+3,'#de6731');r(i,y+4,1,2,p[1]);px(i,y+6,'#412333');if(i%4===1)px(i,y+1,cream)
}
chain(ink,3,a-8,-7,a+1,-17,a+3,-25);chain(cedar,2,a-7,-6,a+2,-16,a+4,-25);chain(cream,1,a-6,-6,a+2,-16,a+4,-25);
r(a-1,-22,8,3,p[0]);r(a-2,-22,9,1,p[2]);r(a,-18,6,2,gold);ln(a+2,-20,a+6,-10,red,2);ln(a+5,-20,a+9,-13,'#26dfbc',2);
for(let i=0;i<6;i++){px(a-i-1,-16+i,i%2?'#ff923b':'#ffe067',2)}
px(a-12,-8,white,2);px(a-11,-8,ink);r(-a+3,-13,3,5,p[1]);r(-a+2,-14,6,2,cream)
}
export function canopy(x,y,w,c){
for(let X of [x+1,x+w-3]){r(X-1,y+1,3,33,ink);r(X,y,1,33,cedar);r(X,y+6,1,23,gold)}
let p=fabrics[c];
for(let i=0;i<w;i++){let X=x+i,Y=y+round(4*(2*i/w-1)**2),k=i%12;
r(X,Y,1,11,ink);r(X,Y+1,1,9,k<2?p[0]:p[1]);r(X,Y+1,1,3,p[2]);px(X,Y+1,k>1?'#a7ebe6':p[2]);px(X,Y+8,gold);if(k<2)r(X,Y+9,2,4,cream)}
}

export function addBoat(x,y,w,kind,c,face=1,speed=0,limit1=0,limit2=WW,who=null){
let b={x,y,w,kind,c,face,speed,limit1,limit2,phase:rand()*6,who,home:x,m:who?.m||spec(ri(0,6),pick([1,1,3,4,2]),ri(0,2),ri(0,2),ri(0,2))};b.art=buildBoat(b);boats.push(b);return b
}
export function buildBoat(b){
let {w,c,kind,m}=b,a=floor(w/2),s=sheet(w+44,86);inSheet(s,()=>at(a+22,74,()=>{
hull(w,c);
if(kind==='taxi'){
person(-a+19,-7,m,'r',0,false,false);for(let i=0;i<3;i++)person(-11+i*16,-6,spec((i+c+1)%6,[5,0,3][i],i,2-i,1),'d',0,false,false);canopy(-24,-45,65,c);
}else if(kind==='you'||kind==='empty'){
person(-a+19,-7,sailor,'r',0,false,false);
if(kind==='you')person(5,-6,hero,'d',0,false,false);
basket(a-15,-6,6,8);pot(-a+33,-6,4,sea);
r(-a+4,-36,2,28,ink);r(-a+4,-38,12,2,dark);lantern(-a+5,-31,2,false,true)
}else{
if(kind==='flower'||kind==='grill'||kind==='veg')parasol(-a+27,-9,kind==='veg'?21:24,c,35,false);
person(-a+25,-7,m,'r',0,false,false);
if(kind==='grill'){stove(1,-5,1);basket(22,-5,9,10);pot(a-11,-7,7,navy)}
else if(kind==='fish'){basket(1,-7,7);basket(19,-6,7);pot(-a+10,-6,6,teal)}
else if(kind==='tea'){pot(0,-6,7,red);pot(16,-7,6,sea);pot(30,-6,5,cedar)}
else {let i=0;for(let X=-a+45;X<a-5;X+=17){basket(X,-7,kind==='flower'?6:kind==='veg'?[8,2,5,0][i++%4]:[0,1,5,2][i++%4],9)}if(kind==='flower'){sprig(a-16,-10,18,1,0,true);for(let k=0;k<6;k++)flower(ri(-5,a-8),ri(-25,-16),pick([pink,cream,white]))}}
}
boatSide(w,c)
}));return s
}
export function floatBoat(b,skipOar=false){
let {x,y,w,face,art,phase}=b,off=round(sin(t*2.4+phase)*1.1),X=round(x),Y=round(y+off),a=w/2;
oval(X+3,Y+6,a-1,7,'#12334565');oval(X,Y+7,a-9,4,'#16334280');
for(let i=0,n=frameTime>37?2:1;i<9;i+=n){
let dx=round(sin(t*2+phase+i*1.6)*3),sy=74-i*3;
alpha(.35-i*.034,()=>g.drawImage(art,0,sy,art.width,2*n,X-art.width/2+dx,Y+8+i*2,art.width,2*n))
}
at(X,Y,()=>{
stamp(art,-a-22,-74);
if(!skipOar){let u=t*(b.speed?3.3:1.65)+phase,j=cos(u),v=sin(u);let xp=-a+23,yp=-21,X=xp-20+j*14,Y=5+v*4;
ln(xp+4-j*3,yp-3,X,Y,ink,3);ln(xp+4-j*3,yp-3,X,Y,'#ce793c',2);ln(xp+4-j*3,yp-3,X,Y,cream);ln(X+3,Y-4,X-1,Y,mah,3);if(v>-.2)r(X-5,Y+3,10,1,'#b4f4cf')}
if(b.kind==='grill')steam(2,-19,phase);
for(let i=0;i<8;i++){
let u=mod(t*(b.speed?.95:.38)+i*.31+phase,1),j=a-12-u*(w-23);
r(j,8+sin(i*3+t)*1.7,i%4+2,1,i%2?'#e4ffe2aa':'#59ded2aa')
}
if(b.speed)for(let i=0;i<9;i++){let k=mod(t*26+i*7,33);r(-a+9-k,2+i%4+k*.21,i%5+2,1,'#bfffee98')}
},face)
}
export function steam(x,y,phase){
for(let i=0;i<5;i++){let a=mod(t*.65+i*.2+phase,1),dx=sin(a*7+phase)*3,dy=-a*23;alpha(.48*(1-a),()=>{oval(x+dx,y+dy,1+a*3,2+a*2,'#fff6d3');px(x+dx+2,y+dy-2,white,2)})}
}
