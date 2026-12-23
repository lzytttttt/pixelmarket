// HUD rendering: location, clock, currency, quest progress, action prompt and cruise state.
import { clickNote } from '../audio/audio.js';
import { floor } from '../core/math.js';
import { player, runtime, session } from '../game/session.js';
import { progress, save, store } from '../game/state.js';
import { terrain } from '../game/terrain.js';
import { $ } from './dom.js';
import { paintIcon } from './icons.js';
import { notice } from './toast.js';
import { field } from '../world/regions.js';
export function clockText(){let n=floor(store.state.day);return String(floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
export function toggleTime(){if(session.cut>=0)return;store.state.day=store.state.day>=1100?968:1190;session.dayLocked=true;notice(store.state.day>=1100?'灯火初上，萤树醒了。':'日头正好，午市开张。');save();clickNote()}
export function hud(){
let a=session.focus,here=field(player.x,player.y);$('area').textContent=here;$('coin').textContent=store.state.money;$('time').textContent=clockText();paintIcon($('clock'),runtime.night>.48?'night':'day');
$('buildCount').textContent=terrain.stats().total;
$('done').textContent=store.state.end?'✓':progress()+' / 3';$('goalText').textContent=store.state.end?'归潮夜':progress()===3?'去放灯':'归潮灯';
$('bc').classList.toggle('sailing',true);$('south').hidden=player.aboard;$('sail').hidden=!player.aboard;$('cruiseText').textContent=session.auto?'停止巡游':'听风巡游';
let label='',ic='chat';
if(session.cut>=0){label='跳过';ic='lamp'}
else if(session.nav.length){label='停止引路';ic='walk'}
else if(a){
if(a.n){label=player.aboard?'靠岸 · '+a.n:'登船游市';ic=player.aboard?'walk':'boat'}
else if(a.kind==='vendor'){label='船上交谈 · '+a.name;ic='chat'}
else if(!a.m){label='摸摸'+a.name}
else label='交谈 · '+a.name
}
$('action').hidden=!label;$('actText').textContent=label;paintIcon($('actIcon'),ic)
}
