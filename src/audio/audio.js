// Procedural Web Audio: generated water ambience, music box and interaction sound effects.
import { t } from '../core/clock.js';
import { PI, floor, sin } from '../core/math.js';
import { player, runtime, session } from '../game/session.js';
import { $ } from '../ui/dom.js';
import { paintIcon } from '../ui/icons.js';
import { notice } from '../ui/toast.js';
import { age } from '../world/timeline.js';
export let ac=null,master=null,audioOn=false,musicTick=0,nextBeat=0;
export function note(hz,d=.32,vol=.08,kind='sine',delay=0,end=0){
if(!audioOn||!ac)return;
let a=ac.createOscillator(),v=ac.createGain(),u=ac.currentTime+delay;a.type=kind;a.frequency.setValueAtTime(hz,u);if(end)a.frequency.exponentialRampToValueAtTime(end,u+d*.7);a.connect(v);v.connect(master);v.gain.setValueAtTime(.0001,u);v.gain.exponentialRampToValueAtTime(vol,u+.008);v.gain.exponentialRampToValueAtTime(.0001,u+d);a.start(u);a.stop(u+d+.05)
}
export function toggleSound(){
try{
if(!ac){
ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
let buffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),data=buffer.getChannelData(0),z=0;
for(let i=0;i<data.length;i++){z=z*.965+(Math.random()-.5)*.06;data[i]=z*(.25+.15*sin(i/ac.sampleRate*PI)+.1*sin(i/ac.sampleRate*PI*2.5))}
let water=ac.createBufferSource();water.buffer=buffer;water.loop=true;water.connect(master);water.start()
}
ac.resume();audioOn=!audioOn;master.gain.setTargetAtTime(audioOn?.62:0,ac.currentTime,.04);paintIcon($('speaker'),audioOn?'on':'off');$('sound').title=audioOn?'关闭声音（V）':'开启音乐和水声（V）';nextBeat=t+.55;chime()
}catch(_){notice('这个浏览器暂时无法播放声音。')}
}
export function clickNote(){note(790,.15,.055)}
export function chime(){[523,659,784,1047].forEach((n,i)=>note(n,.45,.075,'sine',i*.095))}
export function splash(){note(241,.22,.05,'sine',0,91);note(560,.2,.035,'sine',.08,312)}
export function drum(i){note([125,187,250][i],.45,.36,'sine',0,[55,87,125][i]);note(340+i*160,.09,.08,'triangle')}
export function music(){if(!audioOn||session.cut>=0||session.mode==='drum'||nextBeat>t)return;nextBeat=t+(runtime.night>.5?.49:.37);
let m=[0,2,4,-1,3,2,0,-1,1,2,4,5,4,-1,2,-1,3,2,1,-1,0,-1,1,2,4,-1,3,1,0,-1,-1,-1],s=[392,440,523.25,587.33,659.25,784],j=musicTick++%m.length,h=s[m[j]];
if(player.y>440){
if(player.x>=1286){
let far=player.x>1684;
nextBeat=t+(far?.74:.82);
if(j%6===0)note(far?196:147,2.6,.043,'sine');
if(j%3===0&&h){note(h*(far?2:1),1.56,.061);note(h*1.505,1.36,.03,'sine',.21)}
return
}
if(player.x<418){if(j%2===0)note(170+70*sin(j),.22,.05,'sine',0,82)}
else if(player.x<921){if(j%4===0||j%4===1)note(j%2?324:196,.11,.052,'triangle',0,102)}
else{if(age('fan')<15)return;if(!(j%2))drum(j%6===2?1:0)}
}
if(h){note(h,.69,.08);note(2*h,.24,.019,'triangle')}if(j%4===0)note([196,130.81,146.83,110][floor(j/4)%4],1.6,.058,'triangle');
if(player.aboard&&player.boatV>5&&j%3===0)splash()
}
