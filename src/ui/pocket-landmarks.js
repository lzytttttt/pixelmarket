// Tiny landmark pictograms used by the illustrated map and notebook icons.
import { jewel, ring } from '../art/foliage.js';
import { cedar, cream, gold, ink, light, mah, sea, teal, white, wood } from '../art/palette.js';
import { TAU, abs, cos, sin } from '../core/math.js';
import { at, ln, oval, poly, px, r } from '../render/primitives.js';
export function pocketLandmark(id,x,y){
at(x,y,()=>{
if(id==='mill'){
r(-11,4,22,4,'#199388');for(let i=-8;i<12;i+=6)r(i,6,4,1,'#7ce6c8');
for(let j=0;j<8;j++){
let a=TAU*j/8;ln(0,0,cos(a)*10,sin(a)*10,wood,2);ln(0,0,cos(a)*10,sin(a)*10,gold)}
ring(0,-1,9,9,ink);ring(0,-1,8,8,wood);ring(0,-1,7,7,gold);oval(0,-1,3,3,mah);px(-1,-2,light,3)
}else if(id==='prow'){
poly(ink,-12,-3,-7,0,7,-1,9,-9,12,-5,10,3,4,7,-7,6);
poly('#ce4629',-10,-1,-7,2,7,1,9,-5,10,-5,9,2,4,5,-6,5);r(-6,2,13,2,gold);
for(let x of [-5,5])r(x,-5,2,7,cedar);
poly(mah,-9,-3,-5,-6,0,-11,6,-5,8,-3);poly(gold,-7,-4,0,-9,7,-4);
r(-4,-5,9,2,sea);px(9,-9,light,2);r(-6,8,12,1,teal)
}else if(id==='fan'){
for(let i=0;i<8;i++){let a=-2.78+i*.345,b=a+.353;
poly(i%2?'#de3860':'#fc7245',0,7,12*cos(a),7+14*sin(a),12*cos(b),7+14*sin(b));ln(0,8,cos(a)*12,7+sin(a)*14,cream)}
ln(0,4,0,10,mah,2);jewel(0,2,3,4,teal,cream)
}else if(id==='bell'){
for(let a of [-1,1]){r(a*7-1,0,3,7,'#cb9555');jewel(a*7,-1,2,4,gold)}
poly(mah,-6,6,0,-12,7,6);poly(white,-5,5,0,-8,5,5);
jewel(0,3,3,4,'#c15d26',gold);r(-10,6,21,4,cedar);r(-9,6,19,1,light);r(-7,8,15,1,gold);
r(-3,-4,7,2,gold);r(0,-11,1,6,'#ffe76a')
}else{
oval(0,5,11,4,'#0d534b');oval(0,4,10,3,'#3aaa7c');
for(let i of [-2,2,-1,1,0]){
let a=i*5,b=-8+abs(i)*3;
poly('#9f254d',0,6,a-3,b+4,a,b,a+4,b+6,2,6);
poly('#ff6f9e',0,5,a-2,b+5,a,b+1,a+3,b+6,1,5);
ln(a,b+1,0,4,'#ffcfcc')}
oval(0,3,3,2,'#ffcb39');px(-1,1,light,2)
}
})
}
