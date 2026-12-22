// Conversations, local traditions, snacks and flower-ring choices.
import { audioOn, chime, clickNote, note, toggleSound } from '../audio/audio.js';
import { foods, tours } from '../data/content.js';
import { coin } from './economy.js';
import { launchNight } from './finale.js';
import { cakeGame, drumGame } from './minigames.js';
import { perform } from './performance.js';
import { P, session } from './session.js';
import { progress, save, store } from './state.js';
import { openBook } from '../ui/book.js';
import { dismiss, say } from '../ui/dialog.js';
import { notice } from '../ui/toast.js';
import { route, stopPath } from '../world/controller.js';
import { get } from '../world/registries.js';
import { landing } from '../world/spatial.js';
export function eat(o){
let [n,c,msg]=foods[o.id];if(store.state.meals.includes(o.id)){say(o,msg,[]);return}
if(store.state.money<c){say(o,'别急，去椰饼摊帮忙翻一锅饼，或是去敲一段潮鼓，都能挣点贝币。',[['去椰饼摊',()=>route(get('cake'))]]);return}
store.state.meals.push(o.id);coin(-c);chime();say(o,msg+'<br><small>手记添了一味「'+n+'」 · 还剩 '+store.state.money+' 枚贝币</small>')
}
export function talk(o){
stopPath();clickNote();
if(o.id&&!store.state.met.includes(o.id)){store.state.met.push(o.id);save()}
let choices=[],msg=o.bio,add=(s,f)=>choices.push([s,f]),next=()=>openBook(0);
let trail=tours.find(a=>a[0]===o.id);
if(trail){add(trail[3],()=>perform(o.id));add('翻看南岸游笺',()=>openBook(4))}
switch(o.id){
case 'cake':
if(store.state.cake)msg='锅里又冒泡啦。再帮我翻一盘吧，趁热，我给你留一对。';
add(store.state.cake?'再翻一锅  +3 贝':'帮忙翻椰饼',()=>cakeGame(o));break;
case 'captain':
add('登船游市',()=>route(landing(P.x,0)));add('归潮灯怎么做？',next);break;
case 'flower':
if(!store.state.flower){
add('编一圈花环',()=>say(o,'送给谁的呢？选一种花穿进棉线里。我替你打个收尾结，花钱可就见外啦。',[
['白茉莉 · 给家人',()=>weave(o,'家人','白茉莉')],['金盏花 · 给朋友',()=>weave(o,'朋友','金盏花')],['红睡莲 · 给自己',()=>weave(o,'自己','红睡莲')]]))
}else{msg='你选的'+store.state.wish+'，已经穿进那圈花里了。等它漂到树影底下，水面就会多一颗星。';add('看看归潮灯',next)}
break;
case 'drum':
if(store.state.drum)msg='我记得你的拍子！要不要再来一段？这回我换个敲法。';
add(store.state.drum?'再合奏一曲  +3 贝':'跟阿棠学敲鼓',()=>drumGame(o));add('去舞坪看扇舞',()=>route(get('fan')));break;
case 'elder':
if(progress()===3){
msg=store.state.end?'我替你多留了一盏。今夜风好，灯可以漂得很远。':'椰壳盛得住水，花环记得住人，鼓火认得回家的路。你看，连萤树都在等你。';
add(store.state.end?'再放一盏灯':'入夜 · 放归潮灯',launchNight)
}else add('还差什么？',next);
add('和婆婆一起赏萤',()=>{dismiss();store.state.day=1190;session.dayLocked=true;notice('月栖婆婆  “嘘，别惊动了树上的小星星。”');save()});break;
case 'catch':
if(!store.state.fish&&!store.state.cat)add('接过小鱼干',()=>{store.state.fish=true;save();chime();say(o,'顺着北岸找，茶铺前头有个橘色的小家伙。它天天等我收网。',[['去找橘猫',()=>route(get('cat'))]])});
else msg='我刚才还看见那只馋猫在岸上探头探脑。';break;
case 'cat':
if(store.state.cat)msg='椰丝朝你挪了挪，尾巴绕上你的手腕。';
else if(store.state.fish)add('喂它小鱼干',()=>{store.state.cat=true;store.state.fish=false;coin(5);say(o,'椰丝叼走了鱼干，又从木板缝里扒出五枚亮晶晶的贝币，在你鞋尖上蹭了蹭。<br><small>小事完成 · 猫的谢礼　+5 贝</small>')});
else add('去河上找渔人',()=>route(get('catch')));
add('挠挠下巴',()=>{note(480,.3,.08,'sine',0,890);say(o,'呼噜噜……它眯起眼，整个下巴都搁在了你手上。')});break;
case 'kit':add('揉揉肚皮',()=>say(o,'它抱着你的手踢了两下。桥上有人喊“斑斑”，它假装没听见。'));break;
case 'dye':
if(!store.state.dye)add('学认船帆',()=>say(o,'瞧，那边三条船都扬了帆。哪一条是来接我的？',[
['两尾鱼',()=>say(o,'那是鱼露铺的船，再看看我帆角上绣的是什么。')],['缺尾羽的水鸟',()=>{store.state.dye=true;coin(6);say(o,'认得真准！我们把那根尾羽留在岸上，等船归来再绣好。<br><small>小事完成 · 认帆　+6 贝</small>')}],['一片莲叶',()=>say(o,'那一条要去莲花渡。看看帆角，留意水鸟的尾巴。')]]));
break;
case 'poet':add('去眠月莲塘',()=>route(get('lotus')));add('听一段船歌',()=>{if(!audioOn)toggleSound();[392,523,587,659,587,523,440,392].forEach((h,i)=>note(h,.65,.15,'sine',i*.29));say(o,'“往西摇，满篓青芒。往东摇，半篓月光。若问阿娘船在哪儿，顺着花香，顺着花香。”')});break;
case 'boatman':add('去看金翎号',()=>route(get('prow')));add('去南岸坐船',()=>route(landing(P.x,1)));break;
case 'fisher':add('去看椰丝',()=>route(get('cat')));break
}
if(foods[o.id]){let [n,v]=foods[o.id];add(store.state.meals.includes(o.id)?'回味'+n:n+' · '+v+' 贝',()=>eat(o))}
say(o,msg,choices)
}
export function weave(o,who,which){store.state.flower=true;store.state.wish=which;save();chime();say(o,'一朵'+which+'，一圈棉线。你把给'+who+'的祝福藏在花里，茉莉把花环轻轻套上你的手腕。<br><small>得到花环 · 归潮灯 '+progress()+' / 3</small>',[['看看下一站',()=>openBook(0)]])}
