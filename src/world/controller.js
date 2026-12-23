// Walkability, pathfinding, boarding, targeting, movement, ambient life and pointer/AI routing.
// Walkable-bank helpers and path routing.
// Walkable footprints in ground coordinates. Trees and spires above them can fade independently.
import { splash } from '../audio/audio.js';
import { t } from '../core/clock.js';
import { HH, WW, abs, bridges, ceil, clamp, dist, floor, hypot, max, min, mix, nearest, round, sin } from '../core/math.js';
import { tales, tours } from '../data/content.js';
import { landings } from '../data/world.js';
import { commands } from '../game/commands.js';
import { P, runtime, session } from '../game/session.js';
import { save, store } from '../game/state.js';
import { terrain } from '../game/terrain.js';
import { $ } from '../ui/dom.js';
import { notice } from '../ui/toast.js';
import { field } from './regions.js';
import { boats, get, locals, people, vendors } from './registries.js';
import { bank, byBridge, canWalk, clearKeel, landing } from './spatial.js';
export function stopPath(){session.nav=[];session.auto=false;session.autoText='';$('tip').hidden=true;P.boatV=0}
export function nearestAction(){
let p=P;if(p.aboard){
let d=nearest(landings,l=>hypot(l.x-p.x,l.by-p.y));let v=nearest(vendors,l=>hypot(l.x-p.x,(l.y-p.y)*1.35));let vd=hypot(v.x-p.x,(v.y-p.y)*1.35),dd=hypot(d.x-p.x,(d.by-p.y)*.86);
if(dd<56&&(vd>dd||vd>95))return d;
if(vd<112)return v;
if(dd<65)return d;
return null
}
let d=nearest(landings,l=>dist(p,l));
let loc=nearest(locals,o=>dist(o,p)),a=nearest(people,o=>dist(o,p));
if(loc&&dist(loc,p)<28&&dist(loc,p)<dist(d,p)+4)return loc;
if(dist(d,p)<32)return d;
if(loc&&dist(loc,p)<33)return loc;
if(a&&dist(a,p)<20)return a;
return null
}
export function board(d,announce=true){
P.aboard=true;P.x=d.x;P.y=d.by;P.face=d.x>1650?-1:1;P.step=0;P.boatV=0;splash();store.state.ride=true;save();
if(announce)notice('已登船 · 自由划行，或点「听风巡游」听船夫讲故事',3.7);
}
export function moor(d,announce=true){
P.aboard=false;P.x=d.x;P.y=d.y;P.dir=d.z?'d':'u';P.step=0;P.boatV=0;runtime.emptySkiff.x=d.x;runtime.emptySkiff.y=d.by;splash();if(announce)notice('已靠岸 · '+d.n,1.6)
}
export function nearestBoat(){
if(P.aboard)return;let d=nearest(landings,l=>dist(P,l));
if(dist(P,d)<125&&d.x!==runtime.emptySkiff.x){runtime.emptySkiff.x=d.x;runtime.emptySkiff.y=d.by}
}
export function act(o=session.focus){
 if(session.cut>=0){commands.finishNight();return}
if(session.mode)return;
if(session.nav.length){stopPath();return}
if(!o)return;stopPath();
if(o.n){if(P.aboard)moor(o);else board(o);return}
 commands.talk(o)
}
export function node(x,y,cb){session.nav.push({x,y,cb})}
// Small four-pixel path grid. Smooth a shortest path only when the entire segment is on the deck.
export const cols=WW/4,rows=HH/4,grid=new Uint8Array(rows*cols),back=new Int32Array(grid.length),queue=new Int32Array(grid.length);
export let traced=false;
let tracedVersion=-1;
export const cell=i=>({x:i%cols*4,y:floor(i/cols)*4});
function ensureGrid(){
if(traced&&tracedVersion===terrain.version)return;
grid.fill(0);
for(let y=172;y<=704;y+=4)for(let x=20;x<=2140;x+=4)if(canWalk(x,y))grid[y/4*cols+x/4]=1;
traced=true;tracedVersion=terrain.version
}
export function snapWalk(x,y){
ensureGrid();
let k=round(y/4)*cols+round(x/4);if(grid[k])return k;
let best=Infinity,which=0;
for(let i=0;i<grid.length;i++)if(grid[i]){
let d=(i%cols*4-x)**2+(floor(i/cols)*4-y)**2;if(d<best){best=d;which=i}}
return which
}
export function corridor(a,b){
let n=ceil(hypot(a.x-b.x,a.y-b.y)*1.3);
for(let j=0;j<=n;j++){let f=j/(n||1);if(!canWalk(mix(a.x,b.x,f),mix(a.y,b.y,f)))return false}
return true
}
export function walkPath(from,x,y,cb){
x=clamp(x,22,WW-22);
let end={x,y};
if(corridor(from,end)){node(x,y,cb);return}
let src=snapWalk(from.x,from.y),dst=snapWalk(x,y);
if(!canWalk(x,y))end=cell(dst);
back.fill(0);let i=0,n=1;back[src]=-1;queue[0]=src;
while(i<n&&!back[dst]){
let k=queue[i++];
for(let d of [cols,-cols,1,-1,cols+1,cols-1,1-cols,-1-cols]){
let j=k+d;if(!grid[j]||back[j])continue;
if(abs(d)>1&&abs(d)!==cols){
let z=d<0?-cols:cols;if(!grid[k+z]||!grid[j-z])continue}
queue[n++]=j;back[j]=k
}}
if(!back[dst]){stopPath();notice('前面是水，沿着木板路走吧。');return}
let turns=[],k=dst,dir=0;
while(k!==src){let d=back[k]-k;if(dir!==d){turns.push(cell(k));dir=d}k=back[k]}
turns.push(cell(src));turns.reverse();turns.push(end);
let last=from;
for(let j=0;j<turns.length;){
let far=turns.length-1;while(far>j&&!corridor(last,turns[far]))far--;
let q=turns[far];node(q.x,q.y,far===turns.length-1?cb:null);last=q;j=far+1
}
}
export function onFoot(x,y,cb){
if(P.aboard){
let d=landing(x,bank(y));sailPath(P,d.x,d.by,()=>moor(d,false));walkPath(d,x,y,cb)
}else if((P.y<=215&&y>=389||P.y>=389&&y<=215)&&
min(...bridges.map(m=>abs(m-P.x)+abs(m-x)))>abs(P.x-x)+315){
let a=landing(P.x,bank(P.y)),b=landing(x,bank(y));
walkPath(P,a.x,a.y,()=>board(a,false));sailPath({x:a.x,y:a.by},b.x,b.by,()=>moor(b,false));walkPath(b,x,y,cb)
}else walkPath(P,x,y,cb)
}
export function sailPath(from,x,y,cb){
x=clamp(x,57,WW-59);y=clamp(y,253,351);
if(!clearKeel(x,y))y=300;
node(from.x,300);node(x,300);node(x,y,cb)
}
export function afloat(x,y,cb){
if(!P.aboard){
let d=landing(P.x,bank(P.y));walkPath(P,d.x,d.y,()=>board(d,false));sailPath({x:d.x,y:d.by},x,y,cb)
}else sailPath(P,x,y,cb)
}
export function route(o){
 stopPath();commands.dismiss();
if(!o)return;
if(o.n){
if(P.aboard)sailPath(P,o.x,o.by,()=>moor(o));else walkPath(P,o.x,o.y,()=>board(o));return
}
if(o.kind==='vendor'){
let k=o.y<300?1:-1;
 afloat(o.x-16,clamp(o.y+k*40,285,318),()=>commands.talk(o));return
}
if(o.kind==='crowd'){o.waiting=true;setTimeout(()=>o.waiting=false,16500)}
let d=tours.some(a=>a[0]===o.id)?23:15,x=o.x+(o.x>P.x?-d:d),y=o.y;
if(o.bridge)x=clamp(x,byBridge(o.x)-20,byBridge(o.x)+20);
 onFoot(x,y,()=>{P.dir=x<o.x?'r':'l';commands.talk(o)})
}
export function toggleCruise(){
if(!P.aboard)return;
if(session.auto){stopPath();notice('交给你掌舵了。',1.5);return}
stopPath();session.auto=true;P.face=P.x>1880?-1:1;
notice('岚叔接过了船桨。移动或点击即可接手。',2.8);session.autoText=field(P.x,300);session.hintTimer=t+3
}

export function move(dt){
let x=P.x,y=P.y,mx=session.joyX+ +(session.keys.d||session.keys.arrowright||0)- +(session.keys.a||session.keys.arrowleft||0),my=session.joyY+ +(session.keys.s||session.keys.arrowdown||0)- +(session.keys.w||session.keys.arrowup||0);
if(mx||my){stopPath();let len=max(1,hypot(mx,my)),s=(P.aboard?112:85)*(session.keys.shift?1.58:1)*dt;
let dx=mx/len*s,dy=my/len*s*.81;
let n=Math.ceil(s/2);for(let j=0;j<n;j++){
let valid=P.aboard?clearKeel:canWalk;
if(valid(P.x+dx/n,P.y))P.x+=dx/n;
else if(P.aboard&&!my&&abs(P.y-300)>2&&dx&&P.x>58&&P.x<WW-60)P.y+=Math.sign(300-P.y)*s/n;
if(valid(P.x,P.y+dy/n))P.y+=dy/n;
else if(!P.aboard&&P.x>1748&&P.x<1870&&P.y>=518&&P.y<=637&&!mx&&valid(P.x+dy/n,P.y+dy/n)){P.x+=dy/n;P.y+=dy/n}
if(!P.aboard&&dx&&!my&&P.x>1752&&P.y>=519&&!canWalk(P.x+dx/n,P.y)){
let b=P.x>1980?-.196:P.x>1869?.17:1.08;if(canWalk(P.x+dx/n,P.y+b*dx/n)){P.x+=dx/n;P.y+=b*dx/n}
}
}
}else if(session.nav.length){
let q=session.nav[0],d=dist(P,q),n=(P.aboard?137:114)*dt;
if(d<=n){P.x=q.x;P.y=q.y;session.nav.shift();if(q.cb)q.cb()}
else{P.x+=(q.x-P.x)*n/d;P.y+=(q.y-P.y)*n/d}
}else if(session.auto){
P.y+=clamp(301-P.y,-64*dt,64*dt);
if(abs(301-P.y)<3)P.x+=P.face*56*dt;
if(P.x>WW-88||P.x<88)P.face=P.x>WW/2?-1:1;
let zone=field(P.x,P.y);
if(t>=session.hintTimer&&zone!==session.autoText&&tales[zone]){notice(tales[zone],2.9);session.hintTimer=t+4;session.autoText=zone}
}
let dx=P.x-x,dy=P.y-y,moved=hypot(dx,dy);
if(P.aboard){if(!session.auto&&abs(dx)>.01)P.face=dx<0?-1:1;P.boatV=moved>0?90:0}
else{
if(moved>.01){P.dir=abs(dx)>abs(dy)?dx>0?'r':'l':dy>0?'d':'u';P.walk+=moved;P.step=floor(P.walk/6)%4}
else P.step=0;nearestBoat()
}
}
export function life(dt){
for(let p of people){
if(!p.speed||p.waiting)continue;
let pause=sin(t*.94+p.phase*6.7)<-.72;
if(pause){p.step=0;continue}
let u=dt*p.speed;
if(p.bridge){p.y+=u*(p.dir==='d'?1:-1);if(p.y<209||p.y>400)p.dir=p.y<260?'d':'u'}
else{
let dx=p.dir==='l'?-1:1,tx=p.x+u*dx;
if(!canWalk(tx,p.y)||tx<max(25,p.home-p.dist)||tx>min(WW-25,p.home+p.dist)||locals.some(v=>hypot(tx-v.x,(p.y-v.y)*1.15)<14)||!P.aboard&&hypot(tx-P.x,(p.y-P.y)*1.25)<18){
dx=-dx;tx=p.x+u*dx}
p.dir=dx===1?'r':'l';if(canWalk(tx,p.y))p.x=clamp(tx,22,WW-22)
}p.step=floor((t+p.phase)*5)%4
}
for(let b of boats){
 if(!b.speed)continue;
 if(b.base==null)b.base=b.y;
 let newX=b.x+b.face*b.speed*dt,edge=(newX<b.limit1||newX>b.limit2);
 let wall=terrain.blocksArea(newX,b.y,b.w/2+10,22);
 if(edge||wall){b.face*=-1;newX=clamp(b.x,b.limit1,b.limit2)}
 let avoid=[...boats.filter(o=>o!==b&&(!o.speed||o.phase<b.phase)),P.aboard?runtime.skiff:runtime.emptySkiff];
 let best=1e6,yy=b.y,open=false;
 for(let Y=259;Y<=349;Y+=5){
 let cost=abs(Y-b.base)*.2+abs(Y-b.y)*.16;
 if(terrain.blocksArea(newX,Y,b.w/2+10,22))continue;
 for(let o of avoid){let d=abs(o.x-newX),gap=(o.w+b.w)/2;
 if(d>gap+25)continue;let k=clamp((gap+25-d)/25,0,1);
 cost+=k*max(0,28-abs(o.y-Y))*2}
 if(cost<best){best=cost;yy=Y;open=true}
 }if(!open)continue;b.y+=clamp(yy-b.y,-dt*14,dt*14);b.x=newX
}}
export function pickAt(x,y){
let best=1e9,res=null;
for(let o of [...locals,...vendors,...people]){
let dx=x-o.x,dy=y-o.y,h=o.m?35:16;
if(o.boat){
if(abs(dx)<o.boat.w*.52&&dy>=-55&&dy<=12||abs(dx-o.boat.face*(25-o.boat.w/2))<13&&dy<-55&&dy>-82)return o;
continue}
let d=hypot(dx,dy+h*.45);
if(abs(dx)<=13&&dy>=-h-3&&dy<=6||o.id&&abs(dx)<10&&dy>-h-18&&dy<-h){
let k=d+(o.kind==='crowd'?4:0);if(k<best){best=k;res=o}}
}
if(res)return res;
if(y>432){
if(hypot((x-187)/1.05,y-529)<70)return get('mill');
if(x>=515&&x<808&&y>486&&y<609)return get('prow');
if(hypot(x-1102,(y-571)*1.5)<113&&hypot(x-1102,y-578)>24)return get('fan');
if((x>=1411&&x<1557&&y<573)||(abs(y-578)<28&&(abs(x-1387)<22||abs(x-1578)<22)))return get('bell');
if(hypot(x-1947,(y-534)*1.36)<79)return get('lotus');
}
if(y>347&&y<=470&&x>1035&&x<1164)return get('drum');
for(let d of landings)if(abs(x-d.x)<38&&y>min(d.by,d.y)-15&&y<max(d.by,d.y)+12)return d;
if(!P.aboard&&abs(x-runtime.emptySkiff.x)<55&&abs(y-runtime.emptySkiff.y+10)<24)return landing(runtime.emptySkiff.x,bank(runtime.emptySkiff.y));
if(y<168&&y>44){let o=nearest(locals.filter(p=>p.y<203),k=>abs(k.x-x));if(o&&abs(o.x-x)<54)return o}
return null
}
export function targetAt(x,y){
if(session.cut>=0||session.mode)return;
let o=pickAt(x,y);
if(o){if(o===nearestAction()){stopPath();act(o)}else route(o);return}
stopPath();
 if(y>215&&y<389&&(!byBridge(x)||P.aboard)&&!terrain.walkableAt(x,y)){afloat(x,y)}
 else{let Y=y<216?clamp(y,174,215):y>=389?clamp(y,389,701):y;
 onFoot(x,Y)}
}
