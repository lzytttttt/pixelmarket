// Modal shell, illustrated dialogue portraits and response buttons.
import { cat, figure } from '../art/characters.js';
import { cream, gold } from '../art/palette.js';
import { clickNote } from '../audio/audio.js';
import { g, inSheet } from '../engine/canvas.js';
import { session } from '../game/session.js';
import { oval, px, r, sheet, stamp } from '../render/primitives.js';
import { $ } from './dom.js';
import { icons } from './icons.js';
export const veil=$('veil'),panel=$('panel');
export function release(){session.keys={};session.joyX=session.joyY=0;session.pointer=null;$('joy').style.display='none'}
export function dismiss(){
session.mode='';session.mini=null;session.activeDialog=null;veil.hidden=true;panel.innerHTML='';$('tip').hidden=true;release()
}
export function modal(kind,html,wide=false){
session.toastEnd=0;$('toast').classList.remove('visible');
release();session.mini=null;session.mode=kind;veil.hidden=false;veil.className=kind==='dialog'?'speak':'';panel.className='paper'+(wide?' book':'');panel.innerHTML='<button class="close" title="关闭（Esc）" aria-label="关闭">×</button>'+html;
panel.querySelector('.close').onclick=dismiss;panel.scrollTop=0;$('tip').hidden=true;icons()
}
export function portrait(el,o){
el.width=48;el.height=52;
inSheet(el,()=>{r(0,0,48,52,'#155456');oval(23,26,20,21,'#287d71');oval(24,26,17,18,'#3a9381');
for(let a=1;a<49;a+=5){px(a,3,cream);px(a,48,gold)}
for(let a=1;a<51;a+=5){px(2,a,cream);px(45,a,gold)}
if(o.m){let pic=figure(o.m,'d');g.drawImage(pic,9,7,24,31,1,2,46,60)}
else{let a=sheet(25,20);inSheet(a,()=>cat(13,18,o.id==='cat'?1:0));stamp(a,0,4,48,42)}
for(let x of [1,44])for(let y of [1,48])px(x,y,gold,3)
})
}
export function say(o,s,choices=[]){
session.speaker=o;session.hover=null;
modal('dialog','<div class="person"><canvas class="face"></canvas><div><div class="identity"><h2>'+o.name+'</h2><small>'+o.job+'</small></div><p>'+s+'</p></div></div><div class="responses"></div>');
portrait(panel.querySelector('.face'),o);
let list=[...choices,['再会',dismiss]];if(!choices.length)list[0][0]='再逛逛';
list.forEach(([label,fn],i)=>{
let b=document.createElement('button');b.textContent=label;b.className='btn'+(!i?' main':'');b.onclick=()=>{clickNote();fn()};panel.querySelector('.responses').appendChild(b)
});session.activeDialog=()=>panel.querySelector('.responses button').click()
}
