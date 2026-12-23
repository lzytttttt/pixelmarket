// World composition: water, dock layers, boats, actors, overlays and depth sorting.
import { floatBoat, steam } from '../art/boats.js';
import { cat, person } from '../art/characters.js';
import { gold, white } from '../art/palette.js';
import { t } from '../core/clock.js';
import { abs, clamp, hypot, max, mod, round, sin } from '../core/math.js';
import { g, useMainGraphics } from '../engine/canvas.js';
import { viewport } from '../engine/viewport.js';
import { player, runtime, session } from '../game/session.js';
import { store } from '../game/state.js';
import { alpha, oval, poly, px, r, stamp } from '../render/primitives.js';
import { viewLayer } from '../render/view-layer.js';
import { airAndWater } from './ambient.js';
import { fanDancer, overActors, underActors } from './animated.js';
import { BG, Docks, FG, boats, dancerState, fixed, locals, people, puffs, span } from './registries.js';
import { water } from './scenery.js';
import { drawTerrainCursor, drawTerrainLayer, drawTerrainLife } from './terrain-view.js';
import { visible } from './visibility.js';
export function actors(){
let a=[...people,...locals,...fixed,...dancerState.frame];if(!player.aboard)a.push(player);
a.sort((a,b)=>a.y-b.y);
for(let p of a){if(!visible(p.x,p.art?95:28)||p.y<viewport.CY-12||p.y>viewport.CY+viewport.H+(p.tower?208:p.art?159:49))continue;
if(p.dance!=null){alpha(!player.aboard&&hypot(p.x-player.x,p.y-player.y)<24?.51:1,()=>fanDancer(p.x,p.y,p.dance,p.pose,p.pulse));continue}
if(p.tower){alpha(!player.aboard&&player.y<572&&abs(player.x-1484)<max(21,(player.y-366)*.43)?.39:1,()=>stamp(p.art,1394,375));continue}
if(p.art){alpha(!player.aboard&&p.y>=player.y&&p.y-player.y<92&&abs(player.x-p.x)<38?.34:1,()=>stamp(p.art,p.x-90,p.y-150));continue}
if(!p.m){cat(p.x,p.y,p.id==='cat');continue}
if(p===player){oval(p.x,p.y,12,4,'#ffdd633d');oval(p.x,p.y,10,3,'#ffe88a8a')}
alpha(p!==player&&!player.aboard&&p.y>=player.y&&p.y-player.y<25&&abs(p.x-player.x)<14?.48:1,()=>person(p.x,p.y,p.m,p.dir,p.step||0,mod(t+p.phase,4)<.12))
}
}
export function riverAglow(){
if(!store.state.end&&session.cut<0)return;
for(let i=0;i<42;i++){
let rnd=mod(sin(i*75.672+135.53)*8737.23,1),dx=mod(sin(i*13.51+63.5)*4387.67,1);
let u=mod(dx+session.celebrate*(.009+rnd*.005),1),x=1964-u*1390,y=253+rnd*96+sin(i+t*1.2)*2;
if(!visible(x,29)||session.cut>=0&&i>session.cut*8||boats.some(b=>abs(b.x-x)<b.w/2&&abs(b.y-10-y)<19))continue;
let a=clamp(runtime.night+.13,0,1);alpha(a,()=>{oval(x,y+1,7,2,'#993037');poly('#ff8751',x-6,y-3,x,y,x+7,y-3,x+4,y+2,x-4,y+2);r(x-1,y-6,3,5,'#fff39f');px(x,y-7,white);r(x-3,y+5,7,1,gold);px(x+sin(t+i)*3,y+8,'#ffed7c',2)})
}}
export function world(){
useMainGraphics();g.save();g.translate(-round(viewport.CX),-round(viewport.CY));
if(viewport.CY<380){water();airAndWater();viewLayer(BG,0,244)}
viewLayer(FG,378);
if(viewport.CY<394){
viewLayer(Docks,0,320);
if(runtime.night>.002)riverAglow();
let a=boats.filter(b=>visible(b.x,110));
if(player.aboard){runtime.skiff.x=player.x;runtime.skiff.y=player.y;runtime.skiff.face=player.face;runtime.skiff.speed=player.boatV;a.push(runtime.skiff)}
else if(visible(runtime.emptySkiff.x))a.push(runtime.emptySkiff);
a.sort((a,b)=>a.y-b.y);for(let b of a){
let fading=player.aboard&&b!==runtime.skiff&&b.y>=runtime.skiff.y&&b.y-runtime.skiff.y<45&&abs(b.x-player.x)<b.w*.5+15;
alpha(fading?.55:1,()=>floatBoat(b,b===runtime.emptySkiff))
}
alpha(player.aboard&&abs(player.x-1100)<100&&player.y>323?.49:1,()=>viewLayer(FG,300,378));
viewLayer(Docks,320,410);viewLayer(span,120,416);
for(let p of puffs)if(visible(p.x,20)&&p.y>viewport.CY-5)steam(p.x,p.y,p.x);
}else viewLayer(span,394,416);
drawTerrainLayer();drawTerrainLife();
underActors();actors();overActors();drawTerrainCursor();
g.restore()
}
