// Register the one-off south-bank props (tower, drums, trees, tea tables) into the fixed-prop list.
import { blossomTree, jewel, rock, vine } from '../art/foliage.js';
import { chedi, drumLine, horn, taper } from '../art/ornaments.js';
import { cedar, cream, fabrics, fern, flame, gold, ink, mah, pink, plum, sea, teal, violet } from '../art/palette.js';
import { beam, lantern, pot, rail, sprig } from '../art/props.js';
import { sin } from '../core/math.js';
import { ri } from '../core/rng.js';
import { inSheet } from '../engine/canvas.js';
import { at, ln, oval, px, r, sheet } from '../render/primitives.js';
import { fixed, lamps } from './registries.js';
export function southProps(prop){
let st=sheet(180,206);inSheet(st,()=>{
chedi(90,196);
for(let a of [-1,1]){
let u=90+a*56;
for(let n=0;n<7;n++){
let x=90+a*(12+6*n),y=108+13*sin(n*.45)+n*5;
r(x,y-2,1,7,mah);px(x-1,y+2,n%2?'#ff882a':cream,3)}
for(let j=0;j<4;j++){let x=90+a*(15+j*6);jewel(x,144+j*3,3.5,6,'#e5f9e4',gold)}
for(let k=0;k<5;k++){r(u-5,139+5*k,11,1,'#d79d45');px(u,139+5*k,cream)}
for(let k=0;k<8;k++){let x=90+a*(29+k*4);jewel(x,184,2,3,teal,gold)}
horn(90+a*70,185,23,a);horn(90+a*63,179,15,a)
}
for(let v of [71,80,84,87]){r(90-(v-61)*.72,v,1.44*(v-61),1,'#aa552a');r(90-(v-61)*.72,v+1,1.44*(v-61),1,cream)}
});fixed.push({x:1484,y:571,art:st,tower:true});
prop(1101,463,()=>at(-1101,-463,drumLine));
for(let [x,y] of [[1269,564],[930,565],[428,568],[1695,743],[1297,744],[923,750],[415,736]]){
prop(x,y,()=>{let p=x===930||x===923?plum:x===1269?flame:x===1297?violet:fern;blossomTree(0,0,y<600?76:86,y<600?47:64,p,4);
for(let i=0;i<5;i++){let a=ri(-29,29);vine(a,-68,ri(10,40),p)}
if(x!==423){rock(-3,2,19,12);sprig(7,1,17,1.32,1,true)}})
}
for(let [x,y,c] of [[465,614,3],[868,591,0],[534,678,2],[790,681,1]]){
prop(x,y,()=>{rail(-23,-5,46);beam(-19,-14,5,17);beam(15,-14,5,17);rail(-25,-16,50,7);
pot(-13,-16,6,fabrics[c][1]);ln(-14,-26,-18,-36,mah,2);ln(-18,-36,-20,-39,pink,2);r(-3,-23,8,7,gold);r(7,-21,16,4,'#746377');r(11,-22,4,6,cream);ln(17,-24,22,-33,cedar,2);r(18,-34,10,4,ink);
for(let i=0;i<3;i++){beam(-26+i*6,-9,5,10);oval(-24+i*6,-8,2,2,cream)}})
}
for(let j of [-1,1]){
let x=1102+j*132;
for(let i=0;i<2;i++){
let y=510+i*144;
prop(x,y,()=>{pot(0,0,8,sea);sprig(0,-9,15,1.04,0,true);beam(-2,-76,5,66,mah);
for(let u=0;u<4;u++){lantern(0,-71+u*14,i===0?0:4,false,true)}taper(0,-77,4,16)});for(let u=0;u<4;u++)lamps.push({x,y:y-71+u*14,c:0})}
}
}
