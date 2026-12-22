// The tide-return lantern cinematic, wish lantern float and ending overlay.
import { cream, ink, white } from '../art/palette.js';
import { flower } from '../art/props.js';
import { chime, note } from '../audio/audio.js';
import { t } from '../core/clock.js';
import { PI, TAU, abs, clamp, cos, min, mix, mod, round, sin } from '../core/math.js';
import { wishes } from '../data/content.js';
import { g } from '../engine/canvas.js';
import { viewport } from '../engine/viewport.js';
import { session } from './session.js';
import { save, store } from './state.js';
import { alpha, glow, oval, px, r } from '../render/primitives.js';
import { openBook } from '../ui/book.js';
import { dismiss, say } from '../ui/dialog.js';
import { $ } from '../ui/dom.js';
import { route, stopPath } from '../world/controller.js';
import { get } from '../world/registries.js';
import { landing } from '../world/spatial.js';
export function launchNight(){dismiss();stopPath();session.cut=0;session.celebrate=0;store.state.day=1195;session.dayLocked=true;chime();session.toastEnd=0;[392,523.25,587.33,659.25,784,1046.5,784,659,523,587,392].forEach((hz,i)=>note(hz,1.6,.11,'sine',.42+i*.58))}
export function finishNight(){
session.cut=-1;store.state.end=true;save();chime();say(get('elder'),'你放下的那朵'+(store.state.wish||'花')+'绕过了木桩。隔岸有人也点亮一盏，接着是一整条河。<br><small>归潮夜 · 已完成　你依然可以自由逛市、乘船和收集小吃。</small>',[['再去坐船',()=>route(landing(1930,0))],['翻看手记',()=>openBook(2)]])
}

export function floatWish(){
if(session.cut<0)return;
let n=clamp((session.cut-.28)/7.9,0,1),s=1-(1-n)**3;
let x=1928-183*n+sin(n*PI*3)*4,y=254+s*53+sin(t*2)*2;
g.save();g.translate(-round(viewport.CX),-round(viewport.CY));
let col=(wishes[store.state.wish]||wishes['白茉莉'])[1];
alpha(clamp(n*9,0,1),()=>{
for(let i=0;i<3;i++){
let u=mod(t*.58+i/3,1);
alpha(.60*(1-u),()=>{for(let a=0;a<95;a++){
let b=a/95*TAU;if(b<.32||a%12===1)continue;
px(x+5*u+cos(b)*(10+u*26),y+2+sin(b)*(3+u*9),i%2?'#bffff5':'#ffc266')
}})
}
glow(x,y-6,37,'#ff933b',.68);
oval(x,y+1,11,3,ink);oval(x,y-1,11,3,'#d47a31');oval(x,y-2,10,3,'#ffbc46');oval(x,y-3,10,3,'#428c5f');
for(let i=0;i<8;i++){let a=i*.785398+n*4;flower(x+cos(a)*8,y-4+sin(a)*3,col)}
r(x-2,y-10,5,7,'#ff9837');r(x-1,y-13,3,8,'#ffda49');r(x,y-10,1,6,white);px(x+sin(t*8),y-14,cream);
glow(x,y-9,16,'#ffbc42',.81);
for(let j=0;j<7;j++)r(x+sin(j+t*2)*2-3,y+4+j*2,round(7-j*.7),1,j%2?'#ffc649':'#f89c61')
});
for(let i=0;i<59;i++){
let q=clamp((n*1.8-i*.008),0,1),a=i*2.4+t*.47,R=20+sin(i*5.743)*8+(1-q)*13;
let X=mix(1860+sin(i*2.41)*111,x+R*cos(a),q)+sin(i+t*2)*4,Y=mix(85+cos(i*1.9)*66,y-16+R*.72*sin(a),q)+cos(i+t)*4;
let k=.51+.41*sin(i*1.37+t*4);glow(X,Y,7,'#b6fa4a',k*.8);alpha(k,()=>px(X,Y,'#fcffb0',i%5?1:2))
}
g.restore()
}
export function endFrame(){
let a=session.cut>=0;
$('stage').classList.toggle('cinema',a);$('wish').hidden=!a;
if(a){
let sign=session.cut<3.45?'萤树湾　·　归潮夜':'一盏'+(store.state.wish||'白茉莉')+'，'+(wishes[store.state.wish]||wishes['白茉莉'])[0];
if($('wish').textContent!==sign)$('wish').textContent=sign;
$('wish').style.opacity=String(clamp(min(session.cut*2,(8.8-session.cut)*1.9,abs(session.cut-3.45)*3),0,1))
}
}
