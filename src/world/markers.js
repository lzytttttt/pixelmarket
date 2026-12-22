// World-space prompt glyphs, quest markers, route target and player marker.
import { dark, ink, light, red, white } from '../art/palette.js';
import { t } from '../core/clock.js';
import { PI, cos, hypot, round, sin } from '../core/math.js';
import { tours } from '../data/content.js';
import { g } from '../engine/canvas.js';
import { viewport } from '../engine/viewport.js';
import { player, session } from '../game/session.js';
import { progress, questIDs, store } from '../game/state.js';
import { box, poly, px, r } from '../render/primitives.js';
import { locals, vendors } from './registries.js';
import { visible } from './visibility.js';
export function pointerGlyph(x,y,style,letter=''){
x=round(x);y=round(y);
if(style==='hero'){
poly(ink,x-8,y-6,x+9,y-6,x,y+3);poly('#ffe849',x-6,y-5,x+7,y-5,x,y+1);r(x-5,y-5,11,2,light);px(x,y-3,white)
}else{
let a=style==='job';box(x-7,y-14,15,12,ink,3);box(x-6,y-13,13,10,a?'#ffca47':'#fff1bd',2);
poly(ink,x-4,y-3,x+4,y-3,x,y+1);poly(a?'#ffca47':'#fff1bd',x-2,y-4,x+3,y-4,x,y-1);
if(a){r(x-1,y-12,3,4,'#a43624');px(x-1,y-7,red,2)}
else{for(let i=-3;i<=3;i+=3)px(x+i-1,y-9,dark,2)}
}}
export function drawMarkers(){
g.save();g.translate(-round(viewport.CX),-round(viewport.CY));
if(session.cut<0){
for(let o of [...locals,...vendors]){
if(!visible(o.x,20)||o.y<viewport.CY||o.y>viewport.CY+viewport.H+87)continue;
let job=questIDs.includes(o.id)&&(o.id==='elder'?progress()===3&&!store.state.end:!store.state[o.id]);
let x=o.x+(o.boat?o.boat.face*(25-o.boat.w/2):0),y=o.y-(o.boat?67:o.m?35:18);
if(hypot(player.x-x,player.y-30-y)<21)continue;
if(tours.some(a=>a[0]===o.id)&&!store.state.visits.includes(o.id)||job||o===session.hover||o===session.focus||o.id==='captain'&&!store.state.ride)pointerGlyph(x,y+sin(t*3+o.phase)*1.5,job?'job':'chat')
}
if(session.nav.length){let b=session.nav[session.nav.length-1];if(visible(b.x,6)){for(let k=0;k<4;k++){let a=k*PI/2;px(b.x+cos(a)*(7+sin(t*6)),b.y+sin(a)*(4+sin(t*6)),light,2)}}}
let p=player;pointerGlyph(p.x+(p.aboard?5*p.face:0),p.y-(p.aboard?45:40)+sin(t*4)*1.8,'hero')
}
g.restore()
}
