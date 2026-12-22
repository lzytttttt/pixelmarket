// Coconut pancake flipping and call-and-response drum minigames.
import { cream, gold, ink, light, navy, red, white } from '../art/palette.js';
import { drum, note } from '../audio/audio.js';
import { t } from '../core/clock.js';
import { abs, cos, sin } from '../core/math.js';
import { ri } from '../core/rng.js';
import { g, inSheet } from '../engine/canvas.js';
import { coin } from './economy.js';
import { session } from './session.js';
import { progress, store } from './state.js';
import { box, oval, poly, px, r } from '../render/primitives.js';
import { openBook } from '../ui/book.js';
import { modal, say } from '../ui/dialog.js';
import { $ } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
export function cakeGame(o,easy=false){
modal('cake','<div class="gamebox"><h2>椰饼翻面</h2><p>看准火候，指针进入绿色区域时翻面。</p><canvas id="pan" width="188" height="78"></canvas><button class="btn main" id="flip">翻面　[ 空格 ]</button></div>');
session.mini={o,easy,u:0,speed:easy?1.65:2.45};$('flip').onclick=flipCake;drawPan()
}
export function drawPan(){
let m=session.mini;if(!m||session.mode!=='cake')return;
let pos=.5-.5*cos(m.u);inSheet($('pan'),()=>{
g.clearRect(0,0,188,78);oval(94,45,50,9,'#ce8145');oval(94,32,47,19,'#563334');r(47,23,94,10,'#543032');r(35,22,118,7,ink);oval(94,23,48,20,'#754439');oval(94,23,45,18,navy);
for(let j=0;j<3;j++){let n=j===1?5:4;for(let i=0;i<n;i++){let x=94+(i-(n-1)*.5)*15,y=13+j*10;oval(x,y,7,5,ink);oval(x,y,6,4,'#bc602c');oval(x,y-1,5,3,pos>.8?gold:cream);r(x-3,y-3,6,2,light);px(x+2,y-2,'#a5a746',2)}}
for(let j=0;j<13;j++){let X=58+j*6,Y=48+sin(t*8+j)*2;oval(X,Y,3,2,'#b64922');r(X,Y,3,2,'#ff7f26');px(X,Y-1,cream)}
box(10,60,168,14,ink,2);r(13,63,162,8,'#bc512d');let e=m.easy?.28:.17;
r(13+162*(.53-e),63,324*e,8,'#49ab66');r(14+162*(.53-e),63,324*e-2,2,'#a1de71');
let x=13+162*pos;r(x-2,57,5,20,ink);r(x-1,58,3,17,white);poly(red,x-5,55,x+6,55,x,61)
})
}
export function flipCake(){
if(session.mode!=='cake'||!session.mini)return;let {o,easy,u}=session.mini,v=.5-.5*cos(u);
if(abs(v-.53)<=(easy?.28:.17)){
let was=store.state.cake;store.state.cake=true;if(!store.state.meals.includes('cake'))store.state.meals.push('cake');coin(3);
say(o,was?'一翻一扣，利索！这三枚贝币是你的工钱。':'外脆里软，正是好火候。饼趁热吃，壳我替你磨平了，一会儿用来盛灯火。<br><small>得到椰壳盏、椰云小饼和 3 枚贝币</small>',[['看看下一站',()=>openBook(0)]])
}else{note(272,.22,.1,'sine',0,122);say(o,v<.36?'里头还没凝住呢。再来，慢一点，等它进了绿格。':'饼边焦了，刮一刮，给我留着拌糖吃。再试一次？',[['放慢再试',()=>cakeGame(o,true)]])}
}
export const drumNames=['咚','嗒','叮'];
export function drumGame(o){
modal('drum','<div class="gamebox"><h2>回一段潮鼓</h2><p id="drumLine">看阿棠示范，记住四下鼓点。</p><div id="drums">'+drumNames.map((k,i)=>'<button class="drum btn">'+icon('drum')+'<span>'+k+'　'+(i+1)+'</span></button>').join('')+'</div><div id="notes"></div><button class="btn" id="rehear">再听一遍</button></div>');
session.mini={o,seq:store.state.drum?Array.from({length:4},()=>ri(0,2)):[0,1,2,1],buttons:Array.from(document.querySelectorAll('.drum'))};
session.mini.buttons.forEach((b,i)=>b.onclick=()=>drumHit(i));$('rehear').onclick=teach;teach()
}
export function teach(){Object.assign(session.mini,{index:0,listen:true,timer:.4,until:0});$('notes').textContent='';$('drumLine').textContent='看阿棠示范，记住四下鼓点。'}
export function tapDrum(i){drum(i);session.mini.buttons[i].classList.add('hit');session.mini.until=t+.34}
export function drumTick(dt){
if(t>session.mini.until)session.mini.buttons.forEach(b=>b.classList.remove('hit'));
if(!session.mini.listen)return;
session.mini.timer-=dt;if(session.mini.timer>0)return;
if(session.mini.index===4){session.mini.listen=false;session.mini.index=0;$('drumLine').textContent='轮到你了！点击鼓面，或按数字 1、2、3。';$('notes').textContent='◇ ◇ ◇ ◇';return}
let k=session.mini.seq[session.mini.index++];tapDrum(k);$('notes').textContent+=drumNames[k]+' ';session.mini.timer=.66
}
export function drumHit(i){
let m=session.mini;if(!m||m.listen)return;tapDrum(i);
if(m.seq[m.index]!==i){m.index=0;$('drumLine').textContent='换个拍子试试，照着下面的顺序敲。';$('notes').textContent=m.seq.map(k=>drumNames[k]).join(' ');m.assist=true;return}
m.index++;$('notes').textContent=m.seq.map((k,j)=>j<m.index?'◆':m.assist?drumNames[k]:'◇').join(' ');
if(m.index===4){let again=store.state.drum;store.state.drum=true;coin(3);say(m.o,again?'又合了一曲。来，听众的赏钱，分你三枚。':'最后一声落下，火盆里蹦起一颗小小的金星。阿棠用灯芯接住它，放进了你的竹筒。<br><small>得到鼓火和 3 枚贝币 · 归潮灯 '+progress()+' / 3</small>',[['看看下一站',()=>openBook(0)]])}
}
