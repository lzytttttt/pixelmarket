// South-bank micro-performances: trigger a show, award a stamp and play its sound cue.
import { chime, note } from '../audio/audio.js';
import { t } from '../core/clock.js';
import { sin } from '../core/math.js';
import { tours } from '../data/content.js';
import { session } from './session.js';
import { save, store } from './state.js';
import { dismiss } from '../ui/dialog.js';
import { notice } from '../ui/toast.js';
import { onFoot } from '../world/controller.js';
import { shows } from '../world/registries.js';
export function perform(id){
dismiss();shows[id]=t;let a=tours.find(v=>v[0]===id);
if(!store.state.visits)store.state.visits=[];if(!store.state.visits.includes(id))store.state.visits.push(id);
if(id==='lotus'){store.state.day=1190;session.dayLocked=true}
if(id==='bell'){[660,990,1320,523,784,1046].forEach((v,i)=>note(v,3,i%3?.049:.13,'sine',i<3?0:1.7))}
else if(id==='mill'){for(let i=0;i<17;i++)note(290+143*sin(i),.36,.052,'sine',i*.21,75)}
else if(id==='fan'){onFoot(1102,578)}
else chime();save();notice(a[4],3.1)
}
