// North-bank details and ambient set pieces: hanging laundry, kites, bridge crossings, bird flocks and moving shade.
import { bridge, rope, sign } from '../art/architecture.js';
import { bough, jewel, ring, terrace, vine } from '../art/foliage.js';
import { column, eave, pediment, taper } from '../art/ornaments.js';
import { cedar, cream, fern, gold, ink, jade, laburnum, light, mah, pink, plum, red, seaStone, teal, violet, white } from '../art/palette.js';
import { beam, flower, lantern, plant, pot, rail, sprig } from '../art/props.js';
import { cos, mod, round, sin } from '../core/math.js';
import { pick, ri, rng } from '../core/rng.js';
import { at, ln, oval, poly, px, r } from '../render/primitives.js';
import { lamps, puffs } from './registries.js';
export function bougainvillea(x,y,w,h,p){
bough(x,y,w,h,fern,21);
for(let j=0;j<w/3;j++){
let u=ri(-w,w),X=x+u,Y=y-h*.3+ri(-h,h),z=ri(6,26);
for(let k=0;k<z;k++){
let dx=round(1.7*sin(k*.21+j));r(X+dx,Y+k,1,2,fern[2]);
if(k%2===0){let a=k%4?1:-1,c=p[ri(3,5)];r(X+dx+a*2-1,Y+k,4,2,c);px(X+dx+a*2,Y+k-1,p[6],2);px(X+dx+a*2+2,Y+k+1,p[1])}
}
}
}
export function fruitCanopy(x,y,w,h){
bough(x,y,w,h,jade,24);
for(let j=0;j<w/3;j++){
let X=x+ri(-w,w),Y=y+ri(-h,h);
for(let k=0;k<ri(2,5);k++){
let u=X+ri(-7,7),v=Y+ri(-5,5);
oval(u,v,4,5,jade[0]);oval(u,v,3,4,'#ce5120');oval(u,v-1,3,3,'#ffae24');r(u-2,v-3,2,2,cream);ln(u,v-4,u+4,v-6,'#8ad641',2)
}}
}
export function fishDry(x,y){
for(let X of [x,x+65])beam(X-2,y-43,5,44);
for(let h of [0,17]){
rail(x-4,y-45+h,74,4);
for(let k=0;k<7;k++){let X=x+k*9+5,Y=y-41+h;
r(X,Y,1,6,ink);poly(mah,X-3,Y+1,X+3,Y+1,X,Y+6);oval(X,Y+8,3,6,ink);oval(X,Y+8,2,5,'#accab7');r(X-1,Y+4,1,8,white);px(X,Y+11,mah);r(X-1,Y+6,3,1,'#dd9550')
}}
}
export function dyeRack(x,y){
for(let xx of [x,x+75])beam(xx-2,y-78,5,80);rail(x-6,y-78,88,6);
for(let k=0;k<4;k++){
let X=x+6+k*17,Y=y-73,h=[42,57,47,53][k],p=[['#1b2a51','#3455a6','#7c9ee4'],['#104459','#127683','#32d4c9'],['#88214f','#ca3675','#eb6992'],['#492c67','#7952a3','#ae87c9']][k];
r(X,Y,16,h,ink);r(X+1,Y,14,h-2,p[0]);r(X+2,Y,11,h-4,p[1]);r(X+2,Y,2,h-3,p[2]);r(X+6,Y,1,h-3,p[2]);
for(let i=0;i<3;i++){jewel(X+8,Y+8+i*11,5,6,p[0],cream);px(X+7,Y+7+i*11,p[2],3)}
for(let i=0;i<7;i++){r(X+2*i,Y+h-1,1,ri(3,7),white);r(X+1,Y+h-6,14,2,gold)}
}
for(let k=0;k<3;k++){let X=x+14+k*23;
pot(X,y+1,14,'#71343b');oval(X,y-10,13,3,ink);oval(X,y-10,12,2,k===1?'#149888':'#3450ae');r(X-4,y-11,7,1,white);ln(X,y-9,X+7,y-33,mah,3);ln(X+1,y-9,X+8,y-33,gold)}
}
export function northChanges(){
rng.seed=72891;
for(let [x,y,w,h] of [[31,74,69,42],[167,68,31,22],[349,57,49,28],[395,109,35,21]])fruitCanopy(x,y,w,h);
for(let j=0;j<3;j++){
let Y=171-9*j;
for(let n=j;n<6-j;n++){
let x=295+n*11;oval(x+6,Y-3,7,7,ink);oval(x+6,Y-4,6,6,'#57983a');r(x+3,Y-9,4,10,'#a8be3b');px(x+2,Y-8,cream,3);r(x+9,Y-7,2,7,'#2f7236')
}}
dyeRack(641,166);rope(520,83,659,79,15);
for(let i=0;i<6;i++){let X=540+i*17,Y=106+cos(i*4)*4;
r(X,88,1,20,mah);r(X-6,Y,12,21,ink);r(X-5,Y+1,10,19,i%2?'#3757a4':'#25818f');r(X-5,Y+2,10,2,cream);jewel(X,Y+11,4,6,white,teal)}
sign(677,69,'蓝布庄',3);
for(let [x,y,w,h,p] of [[531,45,36,24,violet],[787,67,43,20,plum],[1179,56,36,14,laburnum],[1546,82,49,26,plum],[2025,51,44,19,violet],[2150,108,41,33,plum]])bougainvillea(x,y,w,h,p);
for(let [x,y] of [[811,156],[780,168],[1205,158],[1544,161],[2086,166]]){
sprig(x,y,24,1.45,1,true);plant(x+7,y-8,.94,true)}
for(let i=-1;i<=1;i++){let x=1025+i*52;
column(x,148,67,i?'#ae4032':'#85302f')}
eave(1025,44,68,29,5);pediment(1025,44,31,31,1);
eave(1025,82,91,32,1);pediment(1025,81,41,46,0);sign(1025,82,'归潮客栈',1);
for(let a of [-1,1]){
let x=1025+a*58;
for(let k=0;k<3;k++){r(x+8*a*k,81,1,17,mah);lantern(x+8*a*k,96+k%2*9,k%2?2:0,true,true)}
}
for(let k=0;k<8;k++)vine(946+k*3,ri(50,74),ri(7,30),jade);
fishDry(1314,163);
for(let k=0;k<5;k++){let x=1379+k*11,y=156+k%2*9;
pot(x,y,10,k%2?'#a04629':'#815047');r(x-9,y-13,18,4,ink);r(x-8,y-12,16,2,gold);r(x-4,y-7,7,4,cream);r(x-2,y-7,3,4,red)}
// A giant blue-green kettle advertises the tea house.
at(1484,83,()=>{
ring(8,-17,22,16,ink,4);ring(10,-17,21,15,'#cd7f36',3);ring(23,-6,16,12,'#2b2430',5);ring(23,-6,16,12,gold,3);
poly(ink,-18,-3,-34,-10,-40,-22,-50,-22,-43,-14,-38,0,-20,10);poly('#3cb194',-18,-1,-35,-8,-41,-20,-47,-21,-42,-14,-36,-1,-20,8);
oval(0,-2,29,18,ink);oval(0,-2,27,16,'#105267');oval(-4,-5,22,13,'#2ba292');oval(-13,-9,6,4,'#63dfb6');
r(-24,-10,47,2,gold);r(-23,6,46,2,gold);
for(let j=-3;j<=3;j++)jewel(j*6,-1,3,4,cream,gold);oval(0,-18,21,4,ink);oval(0,-19,19,3,teal);oval(0,-23,5,4,gold);px(-2,-25,cream,2)
});puffs.push({x:1439,y:61});sign(1476,99,'晚茶',1);
for(let [x,y] of [[1745,76],[1825,41],[1920,70],[1958,40]])bougainvillea(x,y,41,16,violet);
for(let x of [72,318,540,731,889,1178,1328,1680,1779,2041])for(let i=0;i<7;i++){let X=x+ri(-39,27);poly('#36213a2a',X,168,X+ri(5,16),168,X+ri(18,48),197,X+12,183)}
for(let x of [47,290,584,765,945,1170,1361,1544,1780,1999]){
r(x-33,215,67,3,mah);r(x-31,215,63,1,gold);
for(let j=-26;j<=26;j+=4){let v=j*.058,Y=214+cos(v)*8;r(x+j,Y,4,1,cream);px(x+j+2,Y+1,j%3?gold:'#d5264a',3);if(!mod(j+26,12))r(x+j+1,Y+3,2,5,red)}
}
for(let [x,y,w] of [[608,219,18],[787,217,17],[1197,219,17],[1541,221,17],[2090,218,19]]){
bough(x,y,w,6,jade,9);for(let j=0;j<11;j++)flower(x+ri(-w,w),y+ri(-5,7),pick([cream,'#fd517c','#ffe38c',red]))
}
for(let [x,y] of [[834,108],[1121,114],[566,101],[148,112]]){
ln(x,y,x-5,25,ink,4);ln(x+1,y,x-4,25,cedar,2);taper(x-4,27,4,12)
}
}

export function drawCrossing(x,j){
if(!j){
bridge(x,0);
for(let d of [-1,1]){
let X=x+d*34;
for(let k=0;k<5;k++){
let y=230+k*33;poly('#283957',X-4,y-8,X+7,y-8,X+5,y+16,X-2,y+20);r(X-3,y-5,9,17,'#375daf');r(X-1,y-4,2,16,'#619aff');jewel(X+1,y+4,3,6,white,teal)}
}return}
r(x-36,207,85,194,'#0c25345e');terrace(x-33,205,66,194,seaStone,23,10);
for(let i=0;i<10;i++)r(x-28,207+i*20,56,2,i%2?'#b9caae':'#56807b');
for(let d of [-1,1]){
let X=x+34*d;
r(X-5,193,10,203,ink);r(X-3,194,6,200,'#657473');r(X-3,194,2,200,'#efdda4');
for(let k=0;k<6;k++){
let y=207+k*38;r(X-7,y-26,15,25,ink);r(X-6,y-25,13,24,'#698583');r(X-5,y-21,7,19,'#d1bd95');
r(X-6,y-22,13,2,cream);
if(k%2){jewel(X,y-24,8,10,'#ffac37','#6f4128');taper(X,y-30,5,12);lamps.push({x:X,y:y-24,c:2})}
if(k>0&&k<5){bough(X+4*d,y-7,10,7,jade,17);for(let j=0;j<6;j++)flower(X+ri(-10,9),y+ri(-11,1),pick([pink,light,'#fd5990']))}
}
}
for(let i=0;i<4;i++)for(let j of [-1,1]){let h=5-i;r(x-28,207+i*5+(j>0?176-i*10:0),56,4,'#cdb28b');r(x-28,207+i*5+(j>0?176-i*10:0),56,1,'#efdcaf')}
}
// Long cast shadows break up the broad, sunlit boards. The deck keeps a clear footpath.
