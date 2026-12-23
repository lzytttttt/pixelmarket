// Hand-drawn pixel icons for HUD, handbooks, minigames and buttons.
import { cat } from '../art/characters.js';
import { cedar, cream, gold, ink, light, mah, pink, red, sea, teal, white } from '../art/palette.js';
import { basket, beam, rail, stove } from '../art/props.js';
import { TAU, cos, sin } from '../core/math.js';
import { ri, rng } from '../core/rng.js';
import { inSheet } from '../engine/canvas.js';
import { box, chain, ln, oval, poly, px, r } from '../render/primitives.js';
import { pocketLandmark } from './pocket-landmarks.js';
export function paintIcon(el,id){
if(!el||el.dataset.drawn===id)return;el.dataset.drawn=id;let l=id==='night'||id==='day'?32:24;el.width=l;el.height=l;
let cacheSeed=rng.seed;rng.seed=33;
inSheet(el,()=>{
if(id==='day'||id==='night'){
let n=id==='night';box(0,0,32,32,ink,6);box(1,1,30,30,gold,5);box(2,2,28,28,n?'#293667':'#f87b43',5);
r(3,10,26,7,n?'#345382':'#ffa943');r(3,15,26,5,n?'#527093':'#ffe180');oval(19,12,6,6,n?'#caffeb':'#fff7ab');if(n){oval(22,10,5,5,'#314574');for(let i=0;i<10;i++)px(ri(7,25),ri(5,14),white)}
r(2,18,28,7,'#13827b');box(5,23,22,7,'#14565b',3);
for(let i=0;i<11;i++)r(ri(13,23),ri(18,26),ri(1,4),1,i%2?cream:'#60d0b2');
chain(ink,2,9,22,10,17,8,10);for(let [x,y] of [[4,15],[3,10],[5,6],[11,4],[15,8],[14,11]]){chain(ink,2,8,10,(8+x)/2,y-2,x,y)}
poly(ink,4,22,22,22,27,19,23,25,9,25);r(8,22,15,1,cedar);r(10,23,10,1,gold)
}else if(['mill','prow','fan','lotus','bell'].includes(id)){pocketLandmark(id,12,12)}else if(id==='shell'){
oval(12,12,10,10,ink);oval(12,12,9,9,'#e08a28');oval(12,11,8,8,'#ffce4d');oval(12,11,6,6,'#ba5f25');oval(12,12,6,5,'#f9a227');poly('#ffea78',12,5,16,11,12,17,8,11);r(11,9,2,5,cedar);r(6,5,4,2,light);px(5,7,light,2);px(16,17,gold,2)
}else if(id==='lamp'){
poly('#fa6a56',2,12,9,15,12,12,16,15,23,12,19,20,7,20);poly('#ffca69',5,13,12,17,19,12,16,20,9,20);poly('#fb802d',12,1,16,10,13,15,9,14,8,10);poly('#fff098',12,5,14,11,12,14,10,11);r(4,20,16,1,teal);r(8,22,9,1,'#80e5c3')
}else if(id==='book'){
box(3,3,18,19,ink);box(4,2,16,18,cedar);r(6,2,14,16,gold);r(7,4,13,13,'#c9512e');r(9,5,10,11,'#e4703b');r(6,18,14,3,cream);r(5,4,1,14,'#823729');r(15,17,3,6,'#42cbbb');r(12,6,3,9,cream);r(9,9,9,3,cream);px(12,9,teal,3);r(2,6,5,2,cream);r(2,13,5,2,cream)
}else if(id==='on'||id==='off'){
poly(cream,2,9,6,9,12,4,12,21,6,16,2,16);r(3,10,2,5,gold);
if(id==='on'){chain(cream,2,15,9,17,11,17,14,15,16);chain(cream,2,18,6,21,10,21,15,18,19)}
else{ln(15,9,21,15,pink,2);ln(21,9,15,15,pink,2)}
}else if(id==='full'){
for(let i of [3,14])for(let j of [3,14]){r(i,j===3?3:18,7,3,cream);r(i===3?3:18,j,3,7,cream)}
}else if(id==='boat'){poly(gold,1,12,5,14,18,14,23,9,21,15,17,18,6,18);r(4,19,17,1,teal);r(8,21,8,1,'#83dada');ln(9,16,16,4,cream,2);ln(6,18,10,14,cedar,3);px(19,10,red,2)}
else if(id==='chat'){box(2,3,20,15,cream,3);poly(cream,6,16,6,22,13,16);for(let i=6;i<19;i+=5)px(i,10,mah,2)}
else if(id==='walk'){beam(5,3,4,19);rail(3,4,16);poly(gold,18,3,23,7,18,11);rail(2,13,13)}
else if(id==='flower'){for(let j=0;j<5;j++)oval(12+cos(j*TAU/5)*6,12+sin(j*TAU/5)*6,4,4,j%2?'#ed4262':'#fe825c');oval(12,12,4,4,'#e88424');oval(12,12,3,3,'#ffe86d')}
else if(id==='drum'){box(3,6,18,14,ink,2);r(4,9,16,10,red);for(let i=5;i<20;i+=4)r(i,10,2,8,gold);oval(12,8,10,5,mah);oval(12,8,8,4,gold);oval(12,8,7,3,cream);r(4,17,15,1,mah)}
else if(id==='cake')stove(12,20,0);
else if(id==='build'){box(2,4,14,16,ink);r(3,5,12,14,cream);r(4,6,10,12,'#f5d18c');r(5,8,7,2,'#7ab7a0');r(5,11,8,1,mah);r(5,13,5,1,mah);ln(10,18,18,6,ink,4);ln(10,18,18,6,gold,2);poly(ink,15,3,22,7,20,11,13,7);poly(cream,16,4,21,7,20,9,15,7);px(16,5,'#fffbe0');px(18,15,gold,2)}
else if(id==='plank'){r(2,18,20,2,'#145b67');r(4,20,8,1,'#71d8c3');r(14,21,5,1,'#71d8c3');r(2,8,20,10,ink);r(3,9,18,8,cedar);r(4,9,16,1,gold);r(4,12,16,1,mah);r(4,15,16,1,mah);r(8,13,1,3,ink);r(15,10,1,3,ink);px(4,7,cream,2);px(19,7,cream,2)}
else if(id==='lotus'){r(2,19,20,2,'#17626a');oval(10,16,8,3,'#1e7a52');oval(9,15,6,2,'#5ca956');r(5,15,4,1,'#b9da6a');oval(17,13,3,2,'#2a8c58');oval(16,9,2,4,'#f48ca2');oval(13,10,2,3,'#f7a3b0');oval(19,10,2,3,'#f7a3b0');r(16,9,1,2,'#ffe58e');px(8,18,'#fff0b2')}
else if(id==='erase'){box(4,6,16,14,ink);box(5,7,14,12,'#f4d190');r(6,8,5,3,'#fff3c5');r(13,14,5,4,'#f7a4ae');ln(7,11,17,19,ink,2);ln(17,11,7,19,ink,2)}
else if(id==='cat'||id==='kit')cat(12,18,id==='cat'?1:0);
else if(id==='check'){ln(3,11,9,17,sea,3);ln(9,17,19,5,sea,3)}
else basket(12,20,({tea:4,fruit:0,snack:8,grill:9,mango:1,catch:7,dye:3})[id]||0,10)
});rng.seed=cacheSeed
}
export const icon=id=>'<canvas class="icon" data-art="'+id+'"></canvas>';
export function icons(){document.querySelectorAll('canvas[data-art]').forEach(c=>paintIcon(c,c.dataset.art))}
