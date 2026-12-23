// Human-readable region names for any world coordinate.
import { abs, bridges } from '../core/math.js';
import { tours } from '../data/content.js';
import { terrain } from '../game/terrain.js';
export function field(x,y){
if(terrain.walkableAt(x,y))return '潮间木栈';
if(y>440)return tours[x<421?0:x<921?1:x<1286?2:x<1684?3:4][1];
if(y>402&&(x<420||x>=1273&&x<1640||x>=1810))return x<420?'青瀑渡':x<1640?'白螺塔院':'眠月莲塘';
if(bridges.some(b=>abs(x-b)<38)&&y>198&&y<400)return x>1030?'落萤桥':'蓝帆桥';return x<446?'花果汊':x<804?(y>370?'蕉叶渡':'染帆巷'):x<1336?(y>370?'潮鼓台':'椰香码头'):x<1650?'鱼露埠':x<1810&&y>370?'莲花渡':'萤树湾'}
