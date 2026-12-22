// Architectural ornaments: rose windows, horns, eaves, pediments, pagodas and carved barges.
import { gable, sign, tiles } from './architecture.js';
import { curved, jewel } from './foliage.js';
import { cedar, cream, dark, fabrics, gilt, gold, ink, light, mah, pink, red, roofPal, sea, shadow, teal, white, wood } from './palette.js';
import { beam, lantern, pot, rail, sprig } from './props.js';
import { PI, TAU, abs, ceil, cos, floor, max, mix, mod, round, sin, sqrt } from '../core/math.js';
import { pick, rand, ri } from '../core/rng.js';
import { at, box, chain, ln, oval, poly, px, r } from '../render/primitives.js';
export function floorRosette(x,y,w){
const colors=['#235456','#267570','#5ea181','#ffd480','#f79b53','#b65336','#6c3741','#f4b463'];
for(let [k,c] of [[1,'#713a35'],[.99,'#ffcf7a'],[.972,'#b65a34'],[.937,'#762e36'],[.925,'#247674'],[.875,'#ffc36d'],[.85,'#a14333'],[.817,'#d5753c'],[.78,'#ffe49a'],[.768,'#eb974d']])oval(x,y,w*k,w*.61*k,c);
function face(a,q,z){return[x+w*q*cos(a+z),y+w*q*.61*sin(a+z)]}
for(let i=0;i<60;i++){
let a=TAU*i/60;
poly(i%2?cream:gold,...face(a,.88,0),...face(a,.902,.039),...face(a,.922,0),...face(a,.902,-.039));
ln(...face(a,.95,0),...face(a,.985,0),'#864635')
}
for(let s=0;s<3;s++){
let n=[24,12,8][s],R=[.75,.6,.39][s];
for(let i=0;i<n;i++){let a=TAU*(i+s*.5)/n,h=PI/n;
for(let j=0;j<3;j++){
let c=[['#9e3a34','#ffd483','#c95030'],['#76323b','#ffd07f','#16756b'],['#64313d','#ffe296','#f18a3b']][s][j],r=R*(1-.088*j),d=h*(1-.19*j);
poly(c,...face(a,.02,0),...face(a,r*.43,-d*1.4),...face(a,r*.72,-d*.74),...face(a,r,0),...face(a,r*.72,d*.74),...face(a,r*.43,d*1.4))
}ln(...face(a,R*.35,0),...face(a,R*.7,0),cream,2)
}}
for(let j=0;j<12;j++){let a=TAU*j/12;let [u,v]=face(a,.81,0);jewel(u,v,4,3,'#ffcf56')}
oval(x,y,17,10,dark);oval(x,y,15,9,gold);oval(x,y,11,7,teal);oval(x,y,7,5,sea);oval(x-2,y-1,3,2,light);
for(let i=0;i<450;i++){let a=rand()*TAU,d=sqrt(rand())*w;r(x+d*cos(a),y+d*sin(a)*.61,ri(1,3),1,pick(['#ffc06440','#7f392529']))}
}

export function horn(x,y,h,side=1){
at(x,y,()=>{
for(let k=0;k<4;k++)curved([ink,'#9e482c','#ed942d','#ffe385'][k],7-k*2,-4,-3+k*.28,h*.48,-h*.18,h*.52,-h+k*.8);
poly(gold,0,-3,h*.25,-h*.77,h*.37,-h*.37,h*.17,-h*.09);ln(0,-2,h*.25,-h*.75,cream);
jewel(0,-1,4,6,red,mah);px(h*.52,-h,light,2)
},side)
}
export function taper(x,y,w,h,p=gilt){
for(let i=0;i<h;i++){
let u=i/h,radius=round(w*pow1(1-u,1.9))+(i%8<=1?ceil(2-1.4*u):0);
r(x-radius,y-i,radius*2+1,1,p[1]);r(x-radius+1,y-i,max(1,radius*2-2),1,p[i%8===2?2:4]);r(x-radius+1,y-i,max(1,radius*.68),1,p[i%8===2?3:5]);px(x-radius+1,y-i,p[6]);if(i%8===0)r(x-radius,y-i,2*radius+1,1,p[5])
}
oval(x,y-h,2,3,gold);px(x-1,y-h-2,light,2);ln(x,y-h-3,x,y-h-9,gold);px(x,y-h-9,light)
}
export function pow1(v,t){return Math.pow(v,t)}
export function eave(x,y,w,h,c=0){
let p=roofPal[c];
for(let j=0;j<=h;j++){
let u=j/h,wd=round(w*(.57+.43*u**1.6));
for(let k=-wd;k<=wd;k++){
let f=k/wd,V=y-h+j-round((9*u+2)*f**6),i=floor((f+1)*w*.93),d=mod(i,7);
let index=d===0?0:d===1?4:d===2?5:d===6?1:3;
if(j%6===0)index=max(0,index-2);if(j>h-6)index=1;
px(x+k,V,p[index],2)
}}
for(let i=-w;i<=w;i++){
let Y=y-round(10*(i/w)**6);
r(x+i,Y-4,1,10,ink);px(x+i,Y-3,cream);r(x+i,Y-2,1,3,wood);px(x+i,Y+1,gold);px(x+i,Y+2,red);if(i%5===0){r(x+i,Y+3,2,4,cedar);r(x+i,Y+6,2,2,cream)}
}
for(let a of [-1,1]){horn(x+a*(w-2),y-10,20,a);curved(ink,4,x+a*w-1,y-12,x+a*w*.74,y-10,x+a*w*.56,y-h-3);curved(gold,2,x+a*w,y-12,x+a*w*.74,y-10,x+a*w*.56,y-h-3)}
rail(x-w*.6,y-h-4,1.2*w,4)
}
export function pediment(x,y,w,h,p=0){
poly(ink,x-w-2,y+2,x,y-h-5,x+w+2,y+2);
for(let j=0;j<h;j++){
let k=round(w*(j/h)**1.4),v=y-h+j;
r(x-k,v,k*2+1,1,p?'#135057':'#91223a');for(let i=-k;i<k;i+=6){
let t=i+k,d=floor(j/4);r(x+i,v,3,1,(d+t)%3===0?(p?'#28a290':'#c4452d'):dark)}
}
for(let a of [-1,1]){
for(let [z,c] of [[8,ink],[6,red],[4,'#a4532a'],[3,gold],[1,cream]]){
let v=y-h;
curved(c,z,x-z/2,v-3,x+w*.33*a-z/2,y-h*.2-2,x+w*a-z/2,y-4)
}
horn(x+w*a,y-2,17,a);
for(let i=0;i<7;i++){let u=(i+.5)/7;let X=x+a*w*(u*.66+.34*u*u),Y=y-h*(1-u)*(1-.6*u);px(X-1,Y,cream,2)}
}
taper(x,y-h+3,5,14);rail(x-w,y,w*2,6);r(x-w,y+1,2*w,1,cream);
for(let i=-2;i<=2;i++){let u=i*(w*.17),v=y-6-abs(i)*.4;
poly(gold,x,v+2,x+u*.62-3,v-3,x+u,v-11+abs(i)*2,x+u*.72+3,v-5)}
jewel(x,y-h*.38,7,10,p?pink:teal,gold)
}
export function column(x,y,h,c='#9c2531'){
beam(x-5,y-h,11,h,c);r(x-3,y-h,2,h,'#e75833');r(x-4,y-h,1,h,'#ffa957');r(x+2,y-h,2,h,'#661b32');
for(let a of [y-9,y-h+5]){box(x-7,a,15,8,ink);r(x-6,a+1,13,5,gold);r(x-6,a+1,13,1,cream);r(x-5,a+4,11,1,cedar);jewel(x,a+3,3,4,teal)}
for(let i=0;i<3;i++)jewel(x,y-15-i*7,3,4,cream,mah)
}
export function songHall(x,y){
r(x-75,y-54,150,61,ink);r(x-72,y-48,144,47,'#4b1735');
for(let k=-66;k<=66;k+=11){let X=x+k;let h=round(26+6*cos(k*.12));r(X-5,y-49,10,h,'#80203e');r(X-4,y-48,4,h,'#ae2446');ln(X-5,y-50+h,X+2,y-50+h,gold);r(X,y-51+h,2,4,gold)}
oval(x,y-28,24,19,ink);oval(x,y-28,23,18,cedar);oval(x,y-28,21,16,cream);oval(x,y-28,19,15,'#e87928');oval(x,y-28,17,13,'#ba4120');
for(let k=0;k<18;k++){let a=TAU*k/18;ln(x+9*cos(a),y-28+8*sin(a),x+16*cos(a),y-28+12*sin(a),gold,2)}
oval(x,y-28,9,8,gold);oval(x,y-28,6,5,'#ffda68');oval(x-2,y-30,2,2,light);
for(let a of [-1,1])for(let j=0;j<3;j++)column(x+a*(34+j*20),y+1,49);
for(let i=0;i<4;i++){rail(x-82+i*3,y-6+i*6,164-i*6,6);r(x-79+i*3,y-4+i*6,158-i*6,2,i%2?'#932235':'#ae5230')}
for(let a of [-1,1]){
let X=x+a*74;
for(let j=0;j<4;j++){let U=X+a*5*j,V=y+4-j*4;pot(U,V,5,red);sprig(U,V-9,7,.64,1,true)}
ln(X,y-40,X+a*14,y-19,gold,2);lantern(X+a*12,y-21,0);
}
eave(x,y-48,87,21,5);pediment(x,y-49,38,32,1);sign(x,y-57,'潮鼓台',2);
for(let a of [-1,1]){let u=x+49*a;lantern(u,y-28,2);r(u,y-42,1,9,dark);for(let j=0;j<3;j++){let Y=y-20+j*3;px(u,Y,gold,2)}}
}
export function drumLine(){
for(let X of [1058,1101,1144]){
oval(X,463,17,5,shadow);beam(X-9,450,5,14);beam(X+5,450,5,14);oval(X,457,14,5,ink);r(X-14,442,29,15,ink);r(X-13,443,27,13,'#be392b');oval(X,456,13,4,mah);r(X-12,452,24,4,'#af302b');
for(let i=-10;i<=10;i+=5){r(X+i,445,2,11,gold);px(X+i,453,cream,2)}
oval(X,443,15,6,ink);oval(X,443,14,5,cedar);oval(X,442,13,5,gold);oval(X,442,11,4,cream);oval(X,442,4,2,'#d57c43');r(X-3,441,6,2,red)}
}
export function chedi(x,y,z=1){
at(x,y,()=>{
oval(17,2,65,11,'#4e28294c');
let w=69;for(let i=0;i<6;i++){
let v=-6*i;
box(-w,v-5,w*2,9,ink,2);r(-w+1,v-5,w*2-2,7,i%3===2?'#b76624':'#c69568');r(-w+1,v-5,w*2-2,2,i%3===2?gold:'#faf1be');r(-w+2,v-3,w*1.56,3,i%3===2?'#f3a236':'#eed5a2');
if(i===1)for(let j=0;j<17;j++)px(-58+j*7,v-3,'#84523b',3);w-=4
}
for(let i=0;i<65;i++){
let u=i/65,w=round(12+30*(1-u**.68)**.65),Y=-33-i;
r(-w,Y,2*w,1,'#5e4246');r(-w+1,Y,2*w-2,1,'#c18f67');r(-w+2,Y,w*1.55,1,'#efd5a9');r(-w+4,Y,w*.94,1,'#fff6d2');r(-w*.7,Y,w*.25,1,'#fffcee');
if(i%11===0||i<4)r(-w-1,Y,2*w+2,1,i<4?gold:'#d6a871')
}
for(let i=-2;i<=2;i++){
let X=i*16;
poly(gilt[1],X-9,-35,X-6,-55,X,-76+abs(i)*10,X+7,-49,X+9,-35);
poly(gold,X-8,-35,X,-74+abs(i)*10,X+8,-35);
if(!i){box(-8,-59,17,23,mah,5);box(-6,-57,13,21,'#632840',4);oval(0,-51,3,4,gold);oval(0,-43,5,5,cream);r(-7,-41,14,4,gold)}
else jewel(X,-45,4,8,red,cedar)
}
for(let i=0;i<7;i++){let w=21-i,Y=-99-4*i;box(-w,Y,w*2,5,mah);r(-w,Y,w*2,2,cream);r(-w+2,Y+2,w*2-4,2,gold)}
taper(0,-121,14,59);
for(let a of [-1,1]){
let X=a*55;box(X-10,-48,21,40,mah);r(X-9,-47,18,37,'#e8bc82');r(X-8,-46,10,35,'#fff3c5');taper(X,-49,11,30);r(X-12,-21,25,5,cedar);r(X-12,-21,25,2,cream);jewel(X,-35,5,8,teal,gold)
}
for(let j=0;j<6;j++){let w=18+j*3;rail(-w,-18+j*5,w*2,5);r(-w,-17+j*5,2*w,2,'#ffde9c')}
},1)
}
export function chimePost(x,y){
oval(x+12,y+1,30,4,shadow);
for(let j of [-17,17]){beam(x+j-2,y-43,5,43,'#933534');r(x+j-2,y-8,6,4,gold)}
rail(x-24,y-46,48,5);tiles(x-25,y-55,50,11,5,true,9);gable(x,y-46,14,12,1);r(x-1,y-41,3,7,mah)
}
export function pennants(x,y,X,Y,b,dyes=[0,1,2,3]){
let dx=X-x,fx=i=>round(mix(y,Y,i/dx)+sin(i*PI/dx)*b);
for(let i=0;i<dx;i++)px(i+x,fx(i),ink);
let n=0;for(let i=9;i<dx-6;i+=12){let u=x+i,v=fx(i),p=fabrics[dyes[n++%dyes.length]],l=ri(8,14);
poly(p[0],u-5,v,u+5,v,u+3,v+l+1,u,v+l-2,u-4,v+l+2);poly(p[1],u-4,v+1,u+4,v+1,u+2,v+l-1,u,v+l-3,u-3,v+l);r(u-4,v+2,8,1,cream);px(u-2,v+5,p[2],3)}
}
export function carvedBarge(x,y){
at(x,y,()=>{
oval(10,1,136,16,'#0c283c61');for(let X of [-83,-48,37,76]){ln(X-7,4,X+3,-26,dark,6);ln(X+6,4,X-3,-23,mah,6);ln(X+6,4,X-3,-23,cedar,3)}
poly(ink,-139,-58,-108,-35,-52,-31,90,-38,129,-57,119,-23,80,-9,10,-2,-86,-9,-119,-23);
for(let i=-130;i<=125;i++){let u=i/130,v=round(24*u**4),Y=-26-v;
r(i,Y-5,1,22,mah);r(i,Y-4,1,12,'#79353d');r(i,Y,1,14,'#187975');r(i,Y+3,1,10,'#1b4b54');r(i,Y+14,1,4,'#9b2e32');r(i,Y+17,1,1,gold);
if(i%8===0)ln(i,Y-5,i+4,Y-14,wood,2);
for(let j of [-7,-2,1,12])r(i,Y+j,1,2,j===-7?cream:gold);
if(mod(i,10)===0)jewel(i,Y+7,5,5,'#ef5b22',gold)
}
for(let i=-94;i<57;i+=17){let Y=-35-round(14*(i/130)**4);
ln(i,Y-2,i+8,Y-13,dark,4);ln(i+1,Y-2,i+9,Y-13,gold,2)}
for(let X of [-41,2,45]){
beam(X-2,-75,5,39,red);r(X-2,-45,5,3,gold)
}
eave(2,-68,54,15,0);pediment(2,-69,20,20,0);
for(let j of [-32,32]){r(j,-65,1,9,gold);lantern(j,-54,0,false,true)}
for(let X of [-116,-105,-97])horn(X,-35-abs(X+92)*.75,43,-1);
for(let a=0;a<5;a++){
let col=[ink,'#e8872f','#ffd355','#09777a','#18ad90'][a],k=24-a*4;
curved(col,k,74-k/2,-22-k/2,133-k/2,-34-k/2,103-k/2,-85-k/2)
}
for(let j=0;j<8;j++){let X=84+sin(j*.33)*27,Y=-24-j*7;
jewel(X,Y,5,6,'#18af96',gilt[5]);horn(X-11,Y-3,ri(12,19),-1)}
// Masked river spirit: a pearl eye, split jaws and a crest of gold leaves.
for(let j=0;j<5;j++)horn(104+j*4,-82-j,32-j*3,-1);
poly(ink,91,-85,101,-98,119,-98,131,-91,147,-95,145,-85,132,-80,118,-79,134,-77,151,-81,145,-71,118,-68,101,-72);
poly(gold,94,-86,104,-96,119,-95,131,-89,145,-93,141,-86,117,-81,129,-75,148,-79,140,-73,114,-70,104,-73);
poly('#118575',97,-84,104,-93,116,-94,130,-88,138,-89,130,-85,113,-81,110,-73);
poly('#a32b30',113,-81,131,-82,143,-84,140,-78,124,-77);
oval(114,-89,5,5,ink);oval(114,-89,4,4,cream);oval(115,-89,2,3,'#19233c');px(115,-91,white);
chain('#ffce44',3,100,-99,112,-95,123,-95,128,-91);for(let i=0;i<5;i++)poly(white,122+i*4,-84,124+i*4,-84,123+i*4,-80);
curved(gold,2,132,-89,140,-108,156,-102);px(155,-102,cream,3);
for(let j=0;j<3;j++){let u=135+j*4;ln(u,-73,u+4,-50-j*6,'#ff833b',2);for(let n=0;n<7-j;n++)px(u+n*.6,-70+n*3,n%2?red:cream,3)}
for(let j of [84,-108]){ln(j,-40,j-9,-8,gold,2);ln(j-2,-41,j-11,-8,'#763125',1)}
})
}

export function deckRound(x0,y0,x1,y1,rad,c){
for(let y=y0;y<=y1;y++){
let d=y<y0+rad?y0+rad-y:y>y1-rad?y-(y1-rad):0,cut=d?rad-round(sqrt(max(0,rad*rad-d*d))):0;
r(x0+cut,y,x1-x0+1-cut*2,1,c)
}}
