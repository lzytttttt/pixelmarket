// Animated southern landmarks and their lightweight update/render helpers.

import { person, spec } from '../art/characters.js';
import { curved, jewel, ring, spangle } from '../art/foliage.js';
import { cedar, cream, fabrics, gold, ink, light, mah, navy, pink, red, shadow, teal, white, wood } from '../art/palette.js';
import { drum } from '../audio/audio.js';
import { t } from '../core/clock.js';
import { PI, TAU, WW, abs, atan2, clamp, cos, floor, hypot, min, mod, round, sin } from '../core/math.js';
import { g } from '../engine/canvas.js';
import { viewport } from '../engine/viewport.js';
import { P, runtime, session } from '../game/session.js';
import { store } from '../game/state.js';
import { alpha, at, box, chain, glow, ln, oval, poly, px, r, stamp } from '../render/primitives.js';
import { movingShade, riverBirds, windKites } from './ambient.js';
import { dancerState } from './registries.js';
import { heron, sceneryFrame } from './scene-cache.js';
import { age } from './timeline.js';
import { visible } from './visibility.js';
export function millWheel(){
let ageM=age('mill'),z=clamp(ageM,0,11),swell=sin(z*PI/11),force=swell*swell,
a=t*.22+(z*.5-11/TAU*.5*sin(z*TAU/11))*.75;
for(let [xx,w] of [[64,22],[92,31],[128,11],[214,32]]){
for(let j=0;j<16;j++){
let v=mod(t*(95+35*force+j%3*12)+j*25.1,69),x=xx+mod(j*7.2,w);
r(x,483+v,1+j%2,3+(j*2%6),j%3?'#dbfff39a':'#e6fff4bf');
let h=mod((t*2+j*.372),1),Y=558-h*(1-h)*(16+force*43);
px(x+(h-.5)*12,Y,j%3?'#d4ffe8':'#89ded0',j%2+1)
}}
for(let j=0;j<5;j++){let u=mod(.7*t+j*.2,1);alpha(.77*(1-u),()=>ring(166+12*cos(j*7),592+u*10,61*u+11,15*u+3,'#aeffe5'))}
at(187,529,()=>{
let wheel=sceneryFrame('watermill',154,154,()=>at(77,77,()=>{
for(let i=0;i<12;i++){
let a=TAU*i/12,b=a+TAU/12,dx=cos(a),dy=sin(a),p=(u,v=0)=>[dx*u-dy*v,dy*u+dx*v];
for(let [w,c] of [[8,ink],[6,mah],[4,cedar],[2,gold]]){
poly(c,...p(7,-w*.5),...p(63,-w*.44),...p(63,w*.47),...p(7,w*.5))}
for(let [w,c] of [[4,ink],[2,'#ef943a']])chain(c,w,...p(51),...p(25,15),cos(b)*51,sin(b)*51);
poly(ink,...p(54,-6),...p(69,-7),...p(68,6),...p(56,6));
poly(wood,...p(55,-5),...p(68,-5),...p(66,5),...p(55,5));
chain(cream,2,...p(55,-4),...p(66,-4),...p(66,3));ln(...p(56,2),...p(65,2),gold)
}
for(let [R,w,c] of [[60,6,ink],[59,4,'#ba592b'],[56,1,cream],[60,1,gold],[48,4,ink],[47,2,cedar],[46,1,cream],[21,3,ink],[20,2,gold]]){
for(let i=0;i<w;i++)ring(0,0,R-i,R-i,c)
}
for(let j=0;j<24;j++){let xx=cos(j*TAU/24)*58,yy=sin(j*TAU/24)*58;oval(xx,yy,2,2,mah);px(xx-1,yy-1,cream,2)}
for(let [R,c] of [[14,ink],[13,cedar],[10,gold],[9,mah],[6,ink],[4,teal],[2,light]])oval(0,0,R,R,c)
}));
g.save();g.translate(-10,-3);g.rotate(a);stamp(wheel,-77,-77);g.restore();
for(let i=0;i<12;i++){let u=a+i*TAU/12,x=cos(u)*67,y=sin(u)*67;chain(mah,7,x-15,y-6,x-3,y-4);ln(x-12,y-5,x,y-2,y>10?cedar:gold,2)}
g.save();g.rotate(a);stamp(wheel,-77,-77);g.restore();
for(let i=0;i<12;i++){let u=a+i*TAU/12,x=cos(u)*67,y=sin(u)*67;
if(x<-27&&y<30){let size=29+force*41;for(let k=0;k<3;k++){let d=mod(t*91+i*32+k*12,size);alpha((1-d/size)*.83,()=>r(x-k*3,y+4+d,1,5,'#bcf9d9'))}}}
});
for(let i=0;i<18+36*force;i++){
let v=mod(t*1.65+i*.312,1),x=156+46*sin(i*15)-v*12,y=595-v*(1-v)*(23+i%5*6+force*52);px(x,y,i%2?'#fcffe0':'#93f4e4',1+i%2);
if(i%4===0)r(x+3,598+7*sin(i+t),10,1,'#d5ffde')
}
}
export function lotusPetal(x,y,dx,dy,w,s,idx){
let l=hypot(dx,dy),nx=-dy/l,ny=dx/l;
let p=idx===0?['#78204d','#b9366b','#f06092','#ffb1b2','#fff0d7']:idx===1?['#54215e','#a73474','#ee4f91','#ff969d','#ffd7bb']:['#6f2a64','#c2498d','#ff79a7','#ffc5c2','#ffffdb'];
for(let k=0;k<5;k++){
let r1=k===0?1:1-k*.205,points=[];
for(let j=0;j<=18;j++){
let u=j/18,f=1-abs(u*2-1),a=j>9?-1:1,v=f*(1-k*.03),b=(sin(PI*f)**.87*(1-.48*f)*w*r1*a+s*w*.14*sin(PI*f)-w*.045*k);
points.push(x+v*dx+nx*b,y+v*dy+ny*b+sin(PI*v)*2)
}poly(p[k],...points)
}
let u=x+dx*.55,v=y+dy*.55;
curved('#ffe4d4',1,x,y,u+s*w*.09,v+2,x+dx*.91,y+dy*.91)
}
export function moonBloom(){
let stage=round(clamp(.12+runtime.night*.62+(age('lotus')<15?.26:0)+sin(t*.77)*.07,.03,1)*13),q=stage/13;
let lotus=sceneryFrame('lotus'+stage,176,124,()=>at(88,96,()=>{
oval(0,5,51,12,'#114959ba');
for(let j=0;j<2;j++){
let n=j===0?9:7;
for(let k=0;k<n;k++){
let i=(k%2?1:-1)*(floor(k/2)+1)-((k===n-1)?-(floor(k/2)+1):0);
let v=i/((n-1)*.5),h=abs(v);
lotusPetal(0,0,v*(j?36:56)*(1+.32*q),-(65-13*j)*(1-.78*h**1.4)-q*(10+h*5),j?21:18,i>0?-1:1,j===1?0:1)
}}
oval(0,-24,21,9,'#f48c39');oval(0,-26,21,7,'#ffd84f');
for(let k=0;k<27;k++){
let u=sin(k*5)*20,v=-24+cos(k*5)*6;ln(u*.44,v,u*1.22,v-8-3*cos(k*14),gold);px(u*1.22,v-8-3*cos(k*14),light,2)}
for(let i of [-3,3,-2,2,-1,1,0]){
let u=i/3;
lotusPetal(0,5,u*(55+q*15),-31+abs(u)*32+q*10,18,-Math.sign(i),i?2:0)
}
}));
let y=555+sin(t*1.54)*1.7;
alpha(.28,()=>{for(let j=0;j<22;j+=2)g.drawImage(lotus,0,95-j*2,176,3,1859+round(sin(t*3+j)*6),round(y+10+j),176,2)});
stamp(lotus,1859,y-96);glow(1947,y-31,36,'#ffd75f',.46);spangle(1948,y-34,3,white);
for(let i=0;i<6;i++){let u=mod(i/6+t*.151,1);alpha((1-u)*.45,()=>ring(1947,563,50+47*u,10+16*u,'#a8ffe8'))}
}
export function chimes(){
for(let x of [1387,1578]){
let y=563,a=age('bell'),angle=sin(t*1.56+x)*.08+sin(a*6+x)*.67*Math.exp(-a*.32);
at(x,y,()=>{g.rotate(angle);r(-1,0,3,9,mah);
oval(0,10,9,7,ink);r(-9,10,19,11,ink);oval(0,20,11,4,ink);oval(0,10,8,6,'#af6635');r(-8,10,17,10,'#be7939');r(-7,10,10,11,'#efae49');r(-6,10,2,8,cream);
r(-9,10,19,2,gold);r(-9,18,19,2,cream);oval(0,21,10,2,cedar);oval(0,21,8,1,mah);jewel(0,14,2,3,teal,wood);r(-1,21,2,9,red);jewel(0,30,3,4,gold);r(-1,34,2,4,pink)
});
if(a<7)for(let i=0;i<3;i++){let z=mod(a*.77+i*.333,1);alpha((1-z)*.85,()=>ring(x,580,z*45,23*z,light))}
}
}
export function fanDancer(x,y,i,a,pulse){
let c=i%2?4:1,p=fabrics[c],ch=spec(c,2,0,1,3),u=sin(a),w=cos(a);
at(x,y,()=>{
oval(2,0,12,4,shadow);
for(let f of [-1,1]){
let lift=f*u,X=14*f,Y=-16-lift*9;
chain(ink,4,f*4-1,-16,f*9-1,-12,X-1,Y);chain('#ffbe76',2,f*4,-15,f*9,-12,X,Y);
let list=[],base=f>0?-.36-lift*.64:PI+.36+lift*.64,span=.48+(1+w)*.26+pulse*.35;
for(let j=0;j<=8;j++){
let angle=base+span*(j-4)*.25,z=13+(j%2)*2+pulse*4,U=X+z*cos(angle),V=Y+z*sin(angle);
if(j){let [B,D]=list;poly(j%2?p[1]:p[2],X,Y,U,V,B,D);ln(X,Y,B,D,cream);ln(B,D,U,V,'#ffc641',2)}
px(U,V,light);list=[U,V]
}
let v=Y+1;
curved(p[0],2,X,v,X+f*(8+u*4),v+12,X+f*5+u*7,v+17);
curved(p[2],1,X,v,X+f*(8+u*4),v+12,X+f*5+u*7,v+17);
}
person(0,0,ch,'d',u>0?1:3,false,false);
poly(ink,-6,-10,6,-10,11,-2,1,-1,-10,-3);poly(p[0],-5,-10,5,-10,9,-3,1,-2,-9,-4);
r(-6,-10,13,2,gold);for(let j=-2;j<3;j++){ln(j*2,-8,j*3,-4,p[2]);px(j*3,-4,light)}
let b=-29;
for(let j=-2;j<=2;j++){
let X=j*3;poly(wood,X-3,b,X*1.46,b-12+abs(j)*3,X+3,b);
poly(gold,X-2,b,X*1.46,b-11+abs(j)*3,X+2,b);px(X*1.46,b-10+abs(j)*3,cream,2)}
r(-7,b,15,2,gold);jewel(0,b,3,4,p[1],cream);px(-8,b+4,cream,2);px(7,b+4,cream,2)
})
}

export function dancers(){
let ageF=age('fan'),wave=clamp(min(ageF,15-ageF)/1.7,0,1);
if(wave>0&&dancerState.nextThump<t&&!session.mode){drum([0,1,2,1][floor(ageF/.4)%4]);dancerState.nextThump=t+.4}
let a=t*.27+clamp(ageF,0,15)*TAU/15;
for(let i=0;i<6;i++){
let b=a+i*TAU/6,z=1+.064*sin(t*2+i*PI)+.13*wave,x=1102+82*z*cos(b),y=584+46*z*sin(b);
dancerState.frame.push({x,y,dance:i,pose:t*2.62+PI*i+min(15,ageF)*2,pulse:wave})
}
if(wave>.01)for(let i=0;i<8;i++){
let R=mod(t*.48+i*.125,1);alpha(wave*(1-R)*.52,()=>ring(1102,578,R*124,R*74,i%2?'#ff9684':light))}
}

export function fishPonds(){
for(let j=0;j<2;j++){
let x=j?1987:132;
if(!visible(x,209))continue;
for(let k=0;k<9;k++){
let u=k*1.64+t*(.16+.025*(k%3)),X=x+cos(u)*(k%2?95:67),Y=(j?718:627)+sin(2*u)*(j?31:18)-k%4*5;
if(!j&&X>170&&Y>629)continue;
let a=atan2(39*cos(2*u),-sin(u)*77);
at(X,Y,()=>{g.rotate(a);let v=sin(t*5+k)*3;alpha(.73,()=>{
poly('#fc9d4a',-5,0,-12,-4+v,-10,v,-12,4+v,1,0);oval(0,0,7,3,'#e86a44');oval(3,0,5,3,k%3?'#ffd395':'#ffc252');px(4,-2,'#c2502d',3);box(-5,-1,4,3,white);px(5,1,mah);
})})}
}}

export function woodshop(){
if(!store.state.visits.includes('prow')){
oval(767,514,3,3,'#fff1bc');px(766,512,white,2)
}else{
px(767,513,ink,3);px(767,513,light);
}
for(let [x,y,phase] of [[521,611,.2],[810,639,3.4],[591,679,5.2]]){
let f=sin(t*5+phase),M=spec(3,4,1,3,0);person(x,y,M,'r',0,f>.92);
let X=x+12+f*5,Y=y-20+f*10;
ln(x+6,y-11,X,Y,ink,3);ln(x+7,y-10,X,Y,cedar);
ln(X-3,Y-1,X+3,Y+1,navy,4);ln(X-2,Y-1,X+3,Y+1,'#b5c3ac');
r(x+10,y-6,26,7,mah);r(x+10,y-6,25,3,gold);
if(f>.4)for(let i=0;i<6;i++)px(x+18+(13-i*3)*f,y-6-abs(cos(t*5+i)*14),i%2?gold:light,2)
}
}

export function underActors(){
dancerState.frame=[];movingShade();
if(viewport.CY+viewport.H>466){
fishPonds();
if(visible(185,226)){millWheel();heron(81,618,-1);heron(119,639,1,false,1)}
if(visible(652,270))woodshop();
if(visible(1102,169))dancers();
if(visible(1484,135))chimes();
if(visible(1947,291)){moonBloom();heron(2068,581,1);heron(1826,704,-1,false,2)}
for(let j=0;j<94;j++){
let X=mod(j*23.464,WW),Y=473+mod(j*53.5,281),a=sin(t*2+j*1.61);
if(!visible(X,22)||X>314&&X<1699||X>1751&&X<1833&&Y<564||X>1800&&Y<682&&Y>588)continue;
if(a>.86)spangle(X,Y,1,light);else r(X,Y,5,1,'#96f9e460')
}
}
if(viewport.CY<128)windKites();
}

export function overActors(){
riverBirds();if(viewport.CY+viewport.H<372)return;
let a=age('bell');
if(visible(1484,185)&&viewport.CY+viewport.H>490){
if(a<7){for(let j=0;j<7;j++){let u=a-j*.28;if(u<0)continue;let d=j%2?1:-1;heron(1484+d*(100+u*53),541-u*62-j*10,d,true,j*1.7)}}
else{heron(1718,603,1);heron(1782,619,-1,false,3)}
}
if(visible(1102,140)&&age('fan')<15&&hypot(P.x-1102,P.y-578)<4&&!P.aboard){
for(let a of [-1,1]){let w=sin(t*4.4)*a*8;ln(1102+a*5,564,1102+a*13,561+w,gold,3);for(let i=-4;i<5;i++)ln(1102+a*13,561+w,1102+a*23,561+w+i*2,i%2?pink:cream,2)}
}
}

export function sparkles(){
g.save();g.translate(-round(viewport.CX),-round(viewport.CY));
let lit=runtime.night,lot=age('lotus'),prow=age('prow'),fan=age('fan');
if(viewport.CY+viewport.H>360){
for(let [x,y,w,h,c,k] of [[180,539,140,82,'#61ffee',.22],[661,585,176,88,'#ffae52',.31],[1102,561,158,108,'#ff8340',.3],[1484,470,120,99,'#ffd678',.29],[1947,529,143,72,'#dc4eaf',.54]]){
if(!visible(x,w+41)||y-h-64>viewport.CY+viewport.H)continue;
glow(x,y,w,c,lit*k);glow(x,y-12,h,c,lit*k*.76);
for(let i=0;i<(x===1947&&lot<18?100:29);i++){
let u=mod(t*(.08+.013*(i%4))+i*.393,1),X=x+w*sin(i*5+t*.55)*(.43+cos(i)*.44),Y=y+h*.91-u*h*2,v=sin(t*2.85+i*.981)**2;
if(v<.42||x===661)continue;
glow(X,Y,10,c,lit*v*.57);alpha(.19+lit*v*.81,()=>px(X,Y,i%3?light:'#b0ffc8',v>.93?2:1))
}
}
if(visible(767,224)&&viewport.CY+viewport.H>489&&prow<14){
let k=clamp((14-prow)/2,0,1);glow(768,514,41,'#ffd85a',k*.94);spangle(767,514,3+round(sin(t*4)*2),white);
for(let j=0;j<44;j++){let u=mod(prow*.47+j*.041,1),v=j*1.81+u*1.4;
let x=767+cos(v)*u*121,y=514-u*47+sin(v)*u*74;alpha((1-u)*k,()=>spangle(x,y,j%5?1:2,cream))}
for(let j=0;j<27;j++){let x=529+j*9,y=585-round(23*((x-652)/130)**4);glow(x,y,15,'#ff8723',k*.75);px(x,y,light,2)}
}
if(visible(1947,144)&&viewport.CY+viewport.H>458){glow(1947,526,59,'#f2c55e',lit*.6);spangle(1948,520+sin(t*1.54)*2,2,white)}
if(visible(1484,129)){
glow(1484,408,50,'#ffd567',.31*lit);
spangle(1484,391,2+round(sin(t*3)),light);
if(lit>.05){for(let j of [1429,1484,1539])glow(j,521,28,'#ffb633',lit*.45)}
}
}
for(let [x,y,w,h,c] of [[782,63,66,155,'#ff8192'],[1167,60,45,165,'#ffbc49'],[1544,97,42,98,'#f9a282'],[1331,487,67,127,gold],[944,455,54,150,'#fa7486'],[941,644,57,96,pink],[1718,409,49,84,'#dbd94c']]){
if(!visible(x,w+100)||viewport.CY>y+h)continue;
for(let j=0;j<14;j++){let u=mod(t/7+j*.271,1),X=x+w*sin(j*34)+u*55+cos(j+t*2)*8,Y=y+h*u;
r(X,Y,2+sin(j+t*3),1,c);px(X+1,Y+1,j%2?c:cream)}
}
if(fan<15){
for(let i=0;i<84;i++){let u=mod(t*.21+i*.357,1),a=t*.86+i*12.261,x=1102+(62+u*72)*cos(a),y=572+(25+u*48)*sin(a)-sin(PI*u)*53;
r(x,y,3,2,i%2?pink:gold);px(x+2,y-1,light);if(i%7===0)glow(x,y,7,'#ffcd5f',.53)}
}
g.restore()
}
