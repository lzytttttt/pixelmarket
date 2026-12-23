// Pure walkability and dock queries. No UI, gameplay or render dependencies beyond world geometry.
import { WW, abs, bridges, max, nearest } from '../core/math.js';
import { landings } from '../data/world.js';
import { terrain } from '../game/terrain.js';
import { boats } from './registries.js';
export const byBridge = (x) => bridges.find((b) => abs(b - x) <= 24);
export const bank = (y) => y < 298 ? 0 : 1;
export function landing(x,z){return nearest(landings.filter(d=>z==null||d.z===z),d=>abs(x-d.x))}
export function canWalk(x,y){
if(x<22||x>WW-22||y<174||y>704)return false;
if(y<=215)return true;
if(y<389)return !!byBridge(x)||terrain.walkableAt(x,y);
if(y<418)return !(x>1025&&x<1176);
if(y<=437)return true;
if(x<421){
if(x>=315&&x<=353&&y<679)return true;
if(((x-215)/55)**2+((y-663)/20)**2<1)return true;
return x>=232&&x<=360&&y>=643+max(0,334-x)*.23-13&&y<=688;
}
if(x<921){
if(y>701||x<457||x>889)return false;
if(x<488&&y>510&&y<644||x>856&&y>538)return false;
if(x>=507&&x<=810&&y>=492&&y<=611)return false;
if(x>=485&&x<=497&&y<580||x>=808&&x<819&&y<580)return false;
if(x>=501&&x<=807&&y<493)return false;
if(y>665&&(abs(x-534)<29||abs(x-790)<29))return false;
if(x>=850&&y>=546&&y<=590)return false;
return true
}
if(x<1286){
if(x<978||x>1225||y>=690)return false;
if(y<466&&y>440&&(abs(x-1058)<16||abs(x-1101)<16||abs(x-1144)<16))return false;
return true
}
if(x<1684){
if(x<1325||x>1630||y>682)return false;
if(y<578&&x>1407&&x<1560)return false;
if(y>578&&y<613&&(abs(x-1387)<22||abs(x-1578)<22))return false;
if(y<578&&y>517&&(x>1606||x<1351))return false;
return true
}
if(x>=1755&&x<=1793&&y<=537)return true;
if(y>=520&&y<=635&&abs(x-(1774+(y-525)*.932))<23)return true;
if(((x-1947)/61)**2+((y-641)/23)**2<1)return true;
if(x>=1858&&x<1985&&abs(y-(622+(x-1857)*.15))<=14)return true;
return x>=1970&&x<=2113&&abs(y-(641-(x-1979)*.192))<=14
}
export function clearKeel(x,y){
 if(x<57||x>WW-59||y<253||y>351)return false;
 if(terrain.blocksArea(x,y,44,12))return false;
 for(let b of boats)if(!b.speed&&abs(x-b.x)<(100+b.w)*.43&&abs(y-b.y)<16)return false;
 return true
}
