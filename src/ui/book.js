// The illustrated notebook doubles as a route planner and reset entry point.
import { clickNote } from '../audio/audio.js';
import { foods, tours } from '../data/content.js';
import { landings } from '../data/world.js';
import { P, runtime, session } from '../game/session.js';
import { initial, progress, questIDs, save, store, taskName } from '../game/state.js';
import { resetTerrain } from '../game/terrain.js';
import { dismiss, modal, panel, say } from './dialog.js';
import { icon } from './icons.js';
import { drawMap } from './map.js';
import { openTerrain } from './terrain.js';
import { notice } from './toast.js';
import { camera } from '../world/camera.js';
import { moor, route, stopPath } from '../world/controller.js';
import { get, shows } from '../world/registries.js';
export function openBook(which=0){
if(session.cut>=0)return;stopPath();session.bookPage=which;
let actions=[];
function row(id,title,sub,right,fn,ok=false){
let i=actions.push(fn)-1;return '<button class="row '+(ok?'ok':'')+'" data-idx="'+i+'">'+icon(id)+'<span><b>'+title+'</b><small>'+sub+'</small></span><strong>'+right+'</strong></button>'
}
let s='';
if(which===0){
s='<h3>归潮夜　'+(store.state.end?'灯已入河':progress()+' / 3')+'</h3><p class="fine">临水人家会在归潮夜放灯，为晚归的船引路。收齐三样材料，到东边的萤树湾找月栖婆婆。点击下方任意一站即可带路。</p><div style="height:12px"></div>';
['北岸的芒婆婆 · 帮忙翻一锅椰饼','河上的茉莉 · 乘船去编一圈鲜花','南岸的阿棠 · 跟着鼓点接住火种','萤树湾的月栖婆婆 · 一起放灯'].forEach((a,i)=>{
let id=questIDs[i],o=get(id),done=i===3?store.state.end:store.state[id];
s+=row(done?'check':i===3?'lamp':id,i===3?'去萤树下放灯':taskName[i],a,done?'已完成':i===3&&progress()<3?'去赏萤 ›':'带路 ›',()=>route(o),done)
})
}else if(which===1){
s='<p class="fine">上北下南，金色圆点是你，绿旗是渡口。点地图或地名即可带路。沿南岸的五枚图章也能前往新景。</p><canvas id="map" width="320" height="112" class="cardmap"></canvas><div class="grid">';
for(let [id,title,hint] of [['fruit','花果汊','西埠 · 果园主人'],['dye','染帆巷','西桥边 · 认船帆'],['captain','椰香码头','北岸 · 岚叔的渡口'],['drum','潮鼓台','南岸 · 学敲潮鼓'],['catch','鱼露埠','东桥旁 · 渔人的小船'],['elder','萤树湾','河东 · 看萤火虫']]){
s+=row(({captain:'boat',elder:'lamp'})[id]||id,title,hint,'›',()=>route(get(id)))
}
s+='</div>'
}else if(which===2){
s='<h3>尝过的滋味　'+store.state.meals.length+' / 6</h3><p class="fine">花费贝币尝尝沿河小吃。翻椰饼、敲鼓和帮街坊的忙可以赚取贝币。</p><div class="grid">';
for(let [id,[n,c]] of Object.entries(foods)){let ok=store.state.meals.includes(id);s+=row(id,n,get(id).name,ok?'尝过':c+' 贝 ›',()=>route(get(id)),ok)}
s+='</div><h3 style="margin-top:18px">街坊小事</h3>';
s+=row('cat','猫的谢礼',store.state.cat?'椰丝已经记住了你的气味。':store.state.fish?'去北岸茶铺前找橘猫。':'先向渔人讨一条小鱼干。',store.state.cat?'完成':'带路 ›',()=>route(get(!store.state.fish&&!store.state.cat?'catch':'cat')),store.state.cat);
s+=row('dye','认帆','染帆人在帆角绣了什么？',store.state.dye?'完成':'带路 ›',()=>route(get('dye')),store.state.dye)
}else if(which===4){
s='<h3>南岸游笺　'+store.state.visits.length+' / 5</h3><p class="fine">从西到东，挑一处让船家带路。与当地人一起完成一件小事，就能在游笺上留个印记。</p><div style="height:10px"></div>';
for(let [id,n,hint,op,quote,ic] of tours){
let ok=store.state.visits.includes(id);s+=row(ok?'check':id,n+' · '+get(id).name,hint,ok?'再访 ›':'带路 ›',()=>route(get(id)),ok)}
}else{
s='<h3>初到萤湾</h3><p class="fine">点地面移动，点人物自动走近交谈。点水面会自动找船。触屏可长按拖动来控制方向。</p><br>';
s+=row('walk','WASD 或方向键移动','按住 Shift 加速。点地标或按 N 打开南岸游笺。','',dismiss);
s+=row('boat','E 或空格 · 交谈、登船、靠岸','在绿旗旁登船或靠岸。船上按 C 开关自动巡游。','',dismiss);
s+=row('book','M 手记　T 昼夜　V 声音　F 全屏','点击左上角时钟切换昼夜。按 Esc 关闭对话或取消引路。','',dismiss);
s+=row('build','B 潮间营造','在两岸浅水带铺木栈、种莲田；点按或拖动落笔，Z 撤销，Esc 完成。','去营造 ›',openTerrain);
s+=row('lamp',store.saved?'进度保存在本机浏览器':'当前浏览器暂不支持存档','保留故事、贝币和收藏。重新打开从椰香码头出发。','重来 ›',confirmReset);
s+='<p class="fine" style="margin-top:1em">萤湾是一座虚构的水市。灵感来自安帕瓦的河岸木铺、船上小吃和夜游赏萤。</p>'
}
modal('book','<h2>水市手记</h2><div class="tabs">'+['归潮灯','河道图','风味册','怎么玩','南岸游笺'].map((l,i)=>'<button class="tab '+(i===which?'active':'')+'">'+l+'</button>').join('')+'</div><div class="page">'+s+'</div>',true);
panel.querySelectorAll('.tab').forEach((el,i)=>el.onclick=()=>{clickNote();openBook(i)});
panel.querySelectorAll('.row').forEach(el=>el.onclick=()=>{clickNote();actions[+el.dataset.idx]()});
if(which===1)drawMap();clickNote()
}

export function confirmReset(){say(get('captain'),'要从头逛一次水市吗？现有的归潮灯进度、风味册、贝币和亲手营造的地形都会重置。',[['确定重新开始',()=>{store.state=initial();resetTerrain();for(let key in shows)delete shows[key];save();dismiss();stopPath();moor(landings[2],false);P.y=208;P.dir='d';runtime.night=0;session.dayLocked=false;camera(true);notice('新的一天，开市啦！')}]])}
