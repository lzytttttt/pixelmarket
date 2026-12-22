// Scenery assembly, population tables, water surface, layer cache and scenery patch.
import { bollard, booth, deck, gable, pier, rope, table, tiles } from '../art/architecture.js';
import { addBoat, buildBoat } from '../art/boats.js';
import { person, sailor, spec } from '../art/characters.js';
import { cream, dark, gold, greens, ink, light, mah, pink, red, sea, shadow, white, wood } from '../art/palette.js';
import { basket, beam, cluster, cord, crate, flower, lantern, palm, parasol, plant, pot, rail, sprig } from '../art/props.js';
import { southScene } from '../art/south-bank.js';
import { frameTime, t } from '../core/clock.js';
import { HH, NORTH, SOUTH, WW, abs, bridges, floor, hypot, max, min, round, sin } from '../core/math.js';
import { chance, pick, rand, ri, rng } from '../core/rng.js';
import { chatter } from '../data/content.js';
import { tileset } from '../data/tileset.js';
import { landings } from '../data/world.js';
import { g, inSheet } from '../engine/canvas.js';
import { viewport } from '../engine/viewport.js';
import { runtime } from '../game/session.js';
import { at, chain, glow, oval, poly, px, r, sheet, stamp, tint } from '../render/primitives.js';
import { viewLayer } from '../render/view-layer.js';
import { BG, Docks, FG, boats, bridgeLamps, chairs, counters, drift, fixed, flags, flotsam, garlands, lamps, lanterns, locals, lotusLamps, people, pollen, puffs, seats, span, special, stands, surface, treasures, vendors } from './registries.js';
import { drawCrossing, northChanges } from './scenery-details.js';
import { southProps } from './south-props.js';
import { canWalk } from './spatial.js';
import { visible } from './visibility.js';
export function patchSceneryArt(){
const lists={lamps,puffs,garlands,flags,fixed,chairs,counters,seats,stands,lanterns,boats,people,locals,vendors,treasures,drift,pollen,special,flotsam};
const keepSeed=rng.seed,lens={};for(let k in lists)lens[k]=lists[k].length;
let lights=[];
try{
rng.seed=70321;const art=sheet(WW,HH);
inSheet(art,()=>southScene());
lights=bridgeLamps.concat(lotusLamps);const dst=FG.getContext('2d');
dst.drawImage(art,232,613,148,97,232,613,148,97);dst.drawImage(art,1736,424,418,258,1736,424,418,258);
const legacy=[[1748,457],[1799,461],[1752,519],[1817,515],[1792,565],[1858,580],[2053,623],[2077,581],[2135,591]];
tileset.lamps=tileset.lamps.filter(l=>!legacy.some(v=>v[0]===l.x&&v[1]===l.y))
}finally{
rng.seed=keepSeed;for(let k in lists)lists[k].length=lens[k];lamps.push(...lights)
}
}

export function resident(id,x,y,name,job,m,bio,kind='local'){let o={id,x,y,name,job,m,bio,kind,phase:rand()*6};locals.push(o);return o}
export function vendor(id,x,y,name,job,m,bio,w,kind,c,d=1){
let o={id,x,y,name,job,m,bio,kind:'vendor',phase:rand()*6};let b=addBoat(x,y,w,kind,c,d,0,0,0,o);o.boat=b;vendors.push(o);return o
}
export function shrine(x,y){
at(x,y,()=>{oval(5,1,44,7,shadow);r(-34,-9,68,10,dark);rail(-38,-4,76,5);r(-28,-50,56,41,'#732836');for(let k of [-27,-18,17,25])beam(k,-57,6,48,red);tiles(-34,-70,72,22,2,true,16);gable(2,-48,26,32,2);rail(-32,-13,67);oval(2,-29,14,15,'#df522e');oval(2,-29,12,12,gold);oval(2,-29,10,10,'#973137');for(let k=-2;k<=2;k++)oval(2+k*3,-26+abs(k)*2,3,7,cream);pot(2,-11,7,sea);for(let k of [-22,22]){plant(k,-5,.8,true);lantern(k,-38,0,false)}});lamps.push({x:x-23,y:y-36,c:2},{x:x+23,y:y-36,c:2})
}
export function greatTree(x,y){
for(let j=0;j<18;j++){let a=ri(-80,90),b=ri(1,17);chain(ink,7,x-8,y-54,x+a*.45,y-15,x+a,y+b);chain('#684239',4,x-7,y-54,x+a*.45,y-15,x+a,y+b);chain(wood,2,x-8,y-56,x+a*.45,y-16,x+a,y+b)}
for(let i=0;i<10;i++){let dx=ri(-16,15);chain(ink,12,x+dx-6,y-4,x+dx-17,y-63,x+dx+4,y-100);chain('#543338',8,x+dx-4,y-3,x+dx-16,y-63,x+dx+5,y-99);chain('#9e5436',2,x+dx-4,y-3,x+dx-16,y-63,x+dx+5,y-99)}
for(let i=0;i<26;i++){
let dx=ri(-121,121),dy=ri(-137,-67);let U=x+dx,V=y+dy;
chain(ink,7,x-10,y-29,x+dx*.67,V+27,U,V);chain('#693c37',4,x-8,y-29,x+dx*.67,V+27,U,V);
if(chance(.6)){r(U,V,1,55,'#674238');lantern(U,V+48,pick([2,4,0]))}
}
for(let j=0;j<31;j++){let X=x+ri(-140,140),Y=y-ri(65,151)-round((1-abs(X-x)/140)*29);
cluster(X,Y,ri(25,51),ri(17,34),pick([greens[0],greens[1]]));
for(let k=0;k<5;k++){let h=ri(8,55),u=X+ri(-26,26);for(let i=0;i<h;i++){let v=u+sin(i*.2)*2;px(v,Y+i,greens[1][1],2);if(i%3===1)px(v+(i%2?2:-1),Y+i,greens[1][ri(2,4)],2)}}
}
for(let i=-92;i<96;i+=13)sprig(x+i,y+ri(1,11),15,1,1,true);
cord(x-98,y-56,x+89,y-56,18,19,1);
for(let i=0;i<140;i++)pollen.push([x+ri(-168,165),y+ri(-126,131),rand()*7])
}
export const market=[
[82,102,95,4,'花圃',4,'flower',0],[184,100,108,1,'榴莲屋',2,'fruit',1],[284,95,89,0,'果子铺',1,'fruit',2],
[523,108,98,3,'染帆',3,'cloth',1],[631,122,90,4,'蓝布庄',1,'cloth',0],[753,76,109,5,'百草',2,'leaf',2],
[829,124,94,0,'椰香饼',0,'cake',0],[953,144,111,4,'归潮客栈',1,'tea',1],[1097,97,86,1,'鲜果',2,'fruit',0],[1194,113,101,2,'河虾炭烤',0,'grill',2],
[1307,108,87,5,'鱼露',3,'fish',0],[1415,120,102,4,'晚茶',4,'tea',1],
[1991,104,90,2,'莲花铺',2,'flower',0]
];
export function drawScenery(){
if(runtime.cached){
rng.seed=tileset.landSeed;
lamps.push(...tileset.lamps);puffs.push(...tileset.puffs);pollen.push(...tileset.pollen)
}else{
rng.seed=47261;
inSheet(BG,()=>{
r(0,0,WW,214,'#123d40');
for(let i=-10;i<WW;i+=18){cluster(i,ri(15,94),ri(26,63),ri(20,45),pick(greens))}
for(let i=-12;i<WW;i+=93){if(i>1670&&i<1990)continue;tiles(i,ri(-34,1),ri(115,179),ri(56,84),pick([1,2,3,5]),false,16)}
for(let i=0;i<WW;i+=ri(24,61)){cluster(i,ri(-5,32),ri(18,45),ri(14,36),pick(greens))}
deck(130,86);
for(let i=2;i<WW;i+=67){
let l=ri(17,56);poly('#55243929',i,151,i+l,151,i+l+43,188,i+27,177);
}

for(let j of [4,47,397,430,485,1580,1614,1660,1700,2060,2118,2150]){cluster(j,88,51,52);cluster(j+6,129,38,26,greens[1]);sprig(j,153,22,1.8,0,true)}
for(let j of [29,380,518,783,1154,1394,1555,2010,2111])palm(j,145,ri(101,138),ri(-32,33),68);
for(let [x,w,h,k,n,c,type,roof] of market)booth(x,151,w,h,k,n,c,type,roof);
for(let s of stands)person(s.x,s.y-7,spec(ri(0,6),pick([2,3,4,5,6]),ri(0,2),ri(0,3),2));
for(let b of counters)table(b.x,b.y,b.w,b.type,b.c);
greatTree(1853,150);shrine(1966,157);shrine(443,155);
for(let i=0;i<WW;i+=31){beam(i,219,7,19,'#704032');r(i+1,232,6,5,'#2e2931');r(i+1,224,6,1,'#f69956');r(i,235,8,2,'#292332');r(i-3,236,14,1,'#5c8a74')}
rail(0,216,WW,7);
for(let i=0;i<WW;i+=ri(93,164)){if(landings.some(d=>abs(d.x-i)<64)||bridges.some(v=>abs(v-i)<54))continue;
let X=i+44;bollard(i,218,17);bollard(X,218,17);rope(i,204,X,204,9)}
for(let a of [[0,149,42,2],[389,160,78,-19],[532,160,88,13],[822,161,89,-33],[1305,159,109,23],[1558,161,89,21],[2102,151,94,-20]]){palm(...a,52);sprig(a[0],a[1],17,1.45,1)}
for(let [x,y,h,w] of [[61,52,124,18],[154,91,292,12],[352,76,552,31],[546,81,657,16],[664,77,828,25],[824,53,972,13],[1094,60,1277,17],[1277,68,1431,30],[1524,74,1681,17],[1968,64,2120,31]]){
cord(x,y,h,y+ri(-13,6),w,13,2)
}
for(let [x,c,w] of [[95,4,28],[574,3,33],[849,2,30],[1148,0,31],[2020,2,25]]){
parasol(x,171,w,c,38);basket(x-11,172,pick([1,0,2,6,8]));basket(x+9,173,pick([1,3,5,7]))
}
for(let i of [30,170,366,527,631,706,795,959,1085,1178,1262,1380,1553,1680,1750,1994,2066,2107]){
plant(i,169,ri(9,15)/10,true);if(chance(.62))crate(i-24,168)
}
for(let x of [267,567,797,980,1139,1322,1452,1815,1937]){
poly('#53213c29',x-40,158,x+20,158,x+53,183,x+20,181,x-10,171);oval(x+32,176,24,6,'#48214021')}
northChanges();for(let k=0;k<180;k++)px(ri(0,WW),ri(170,215),pick([cream,'#d43438','#e89c3d','#a7b23a']),ri(1,2));
});
inSheet(FG,southScene);
inSheet(Docks,()=>{for(let d of landings)pier(d)});
inSheet(span,()=>bridges.forEach(drawCrossing));
}
registerFixedProps();
}

export function population(){
rng.seed=153;
resident('cake',912,183,'芒婆婆','椰饼摊主',spec(4,6,3,1,2),'河水涨一寸，饼就要多烤一盘。你瞧，头一锅已经起了金边。要不要自己翻一个？椰壳给你留着，洗净了正好做盏灯。');
resident('captain',1002,202,'岚叔','摆渡人',spec(1,4,3,1,0),'这条河上的人，天黑了都认自家的灯。做一盏送到东边的萤树下，给晚归的船照照路吧。小船就拴在绿旗边，随你用。');
resident('tea',1083,177,'小盏','茶馆跑堂',spec(2,2,1,2,1),'客栈没有门牌，闻见烤米和香茅的味道就是了。我们用竹筒盛冰茶，喝完了还可以吹个响。');
resident('grill',1232,184,'阿坤','炭火师傅',spec(0,4,0,1,2),'虾壳先朝炭火，听见滋啦三声就翻过来。看见我手边那只碗了么？酸柑和鱼露，少一滴都不成。');
resident('dye',626,186,'青绡','染帆人',spec(3,2,0,2,3),'我们把新帆泡进蓝泥里，晾足七个太阳。每家缝在帆角的鸟都不一样，我家那只少一根尾羽。');
resident('fruit',270,178,'榴莲叔','果园主人',spec(5,1,3,3,0),'果园的门开在水上。早起摘下来的芒果，沿着小汊子漂一程，刚好赶得上午市。');
resident('drum',1102,435,'阿棠','潮鼓手',spec(0,3,2,1,1),'归潮夜的火种要先听过鼓。三面鼓，左边低，右边高。我敲四下，你能照着回我一遍吗？');
resident('elder',1880,186,'月栖婆婆','守树人',spec(6,5,3,1,1),'树上每亮起一点萤光，就有一条船转过最后一道弯。灯做好了，咱们就在这儿送它下水。');
resident('boatman',825,427,'阿木','修船匠',spec(3,4,1,3,0),'木船下水前，先在船头系一条旧衣带。只要还记得家里的味道，再多岔口也不会迷路。');
resident('fisher',1394,179,'沙梨','鱼露铺掌柜',spec(1,3,1,0,3),'鱼露缸要晒满一季的太阳，第一勺得留给邻居。茶铺那只橘猫，跟了我一路呢。');
resident('poet',1798,430,'晚芦','唱船人',spec(4,2,0,2,3),'“一桨摇碎两岸灯，半船椰香半船星。” 下半句是隔壁卖饼的婆婆接的。');
resident('cat',1462,204,'椰丝','一只橘猫',null,'小猫坐在拴船桩旁，拿尾巴有一下没一下地拍你的鞋面。它看了一眼鱼篓，又看了一眼你。');
resident('kit',386,432,'斑斑','一只花猫',null,'它滚到你脚边，露出了一个暖乎乎的肚皮。');
resident('mill',209,663,'稻穗','看水人',spec(5,1,2,1,1),'青瀑不问谁家的田大。每家分一只竹筒，轮子转过一圈，连最远那块秧田也浇到了。来，帮我把闸门抬高一格。');
resident('prow',690,644,'金漆伯','船眼画师',spec(2,5,3,3,2),'船身的青漆要晾九天，眼珠却是下水前才点。瞧这头金翎，嘴里衔的红穗子，是九户船家各拆了一根喜绳编的。');
resident('fan',1102,658,'绫沙','领舞人',spec(4,2,1,1,3),'鼓一响，十二把扇子就要开成一朵花。中间那个空位一直留给江上来的客人。把这对小扇拿好，跟着鼓点进来吧！');
resident('bell',1471,619,'白羽','守铃人',spec(2,0,3,1,1),'白螺塔原先只有一只铃。出海的人嫌它唱歌太孤单，就把断掉的船锚熔了，又铸了一只。听听两只铃怎么问好。');
resident('lotus',1967,639,'眠香','莲塘采香人',spec(6,2,0,2,3),'白天采花瓣，晚上我们采月亮。趁莲心的露珠还没落下，用小小的贝壳接住，明天一早就能拿来蒸香糕。');
vendor('flower',1272,272,'茉莉','花船姑娘',spec(4,2,2,0,3),'给灯编一圈花吧。我们家有个老规矩，编花时要在心里念一个名字。那个人，今晚就会有个好梦。',118,'flower',4,-1);
vendor('snack',792,273,'阿昂','船上小厨',spec(1,1,0,1,2),'灶藏在船肚里，水上也能烧一锅好汤。你点一碗，我拿长竹竿给你递过去。',122,'grill',2);
vendor('mango',554,323,'南枝','果子船',spec(2,2,0,1,1),'芒果切成小扇子，放在糯米上。把椰浆往中间一浇，像不像水上开了一朵花？',112,'fruit',2);
vendor('catch',1513,331,'尾生','渔人',spec(3,1,3,3,0),'鱼儿认得桨声。我每回收网，都把最小的几条放回水里。还有条晒干的小鱼，送你喂猫吧。',96,'fish',3,-1);
for(let [x,y,k,c,d] of [[105,278,'veg',1,-1],[342,272,'flower',0,1],[657,352,'tea',3,-1],[959,350,'fruit',0,-1],[1410,346,'veg',1,1],[1751,266,'tea',4,1],[2060,275,'flower',0,-1]])addBoat(x,y,k==='tea'?86:102,k,c,d);
addBoat(1102,326,132,'taxi',3,1,12,80,2070);
addBoat(314,307,112,'fruit',2,-1,10,80,2070);
addBoat(1775,350,122,'taxi',0,-1,15,80,2070);
addBoat(911,293,94,'tea',1,-1,7,80,2070);
for(let z=0;z<2;z++)for(let i=0;i<(z?22:57);i++){
let x=ri(39,WW-40),y=z?ri(407,436):ri(176,212);
if(!canWalk(x,y)||z&&(x>1250&&i>6||abs(x-1100)<102)||bridges.some(X=>abs(X-x)<38)||locals.some(o=>hypot(o.x-x,(o.y-y)*1.15)<25)||!z&&abs(x-1040)<33||people.some(o=>hypot(o.x-x,(o.y-y)*1.2)<21)){i--;continue}
let m=spec(ri(0,6),pick([0,1,2,2,3,4,5,0,4,1,6]),ri(0,3),ri(0,3),ri(0,3),pick([0,0,0,1,0,2]));
people.push({x,y,m,home:x,phase:rand()*6,dir:pick(['d','d','l','r','u']),speed:chance(.55)?ri(7,15):0,dist:ri(35,115),kind:'crowd',name:pick(['阿汀','菱角','阿洛','山竹','小满','木棉','阿吉','榕生','小葵','青禾','阿桥','南风'])+(m.hair===3?'伯':''),job:pick(['过路客','赶集人','河湾居民','邻村来客']),bio:pick(chatter)})
}
for(let [x,y,dir,job] of [[1001,515,'d','看舞的街坊'],[1018,497,'d','看舞的街坊'],[1183,497,'d','戏班学徒'],[1201,504,'l','戏班学徒'],[992,568,'r','打拍子的船工'],[1194,643,'u','采花人'],[1167,659,'u','采花人'],[1009,634,'r','看舞的街坊'],[1026,652,'u','看舞的街坊'],[632,660,'r','木匠学徒'],[762,638,'u','画师学徒'],[478,489,'r','掌帆人'],[825,518,'l','涂漆工人'],[1526,654,'u','祈福人'],[330,550,'d','采莲客'],[2069,621,'l','赏月人']]){
let bio=x<421?'竹筒一抬头，水花就溅到了我新买的花布上。':x<921?'看船首那只金翎。等漆伯把眼睛画好，它才算是活了。':x<1286?'十二把扇子齐齐打开的时候，花心里会站着谁呢？':x<1684?'铃声绕到白塔背后，就变成白鹭的翅膀了。':'再等一等，月亮就该落进花心了。';
people.push({x,y,kind:'crowd',phase:rand()*6,name:pick(['阿汀','阿洛','山竹','木棉','小满','榕生','禾仔','椰糖']),m:spec(ri(0,6),pick([0,1,2,4,5]),ri(0,3),ri(0,3),ri(0,3)),job,bio,dir,speed:0})
}
for(let x of bridges)for(let j of [-1,1])people.push({kind:'crowd',m:spec(ri(0,6),ri(0,4),0,ri(0,2),ri(0,2)),name:'过桥人',job:'归家的街坊',bio:pick(chatter),x:x+j*11,y:275+j*32,bridge:true,dir:j===1?'u':'d',speed:10,phase:rand()*6});
}

export function waterBase(){
if(runtime.cached){rng.seed=tileset.waterSeed}else{
rng.seed=439;
inSheet(surface,()=>{
for(let y=NORTH;y<SOUTH;y++){let z=y-NORTH,k=y<261?floor((261-y)*.95):y>353?floor((y-353)*.88):0;
r(0,y,WW,1,tint('#209c9d',-k))}
for(let i=0;i<11000;i++){let X=ri(0,WW),Y=ri(NORTH,SOUTH);r(X,Y,ri(3,31),ri(1,4),pick(['#035c730e','#97ecb81c','#05406512','#ffd96810','#13487612']))}
for(let i=0;i<6100;i++){let X=ri(0,WW),Y=ri(NORTH,SOUTH);let c=pick(['#013c5729','#09516929','#19757644','#96ebc039','#95f5cf44']);let l=ri(2,12);r(X,Y,l,1,c);if(chance(.65))r(X+l-1,Y-1,ri(2,8),1,c)}
for(let i=0;i<22;i++){let x=ri(10,WW-10);glow(x,ri(260,355),ri(45,99),'#38cfa0',.15)}
for(let [x,y,c] of [[290,290,'#a1ff6b'],[828,327,'#5fffac'],[1173,287,'#ffdd69'],[1588,266,'#62ffda'],[1897,317,'#72cdff']])glow(x,y,127,c,.24);
for(let i=0;i<660;i++){let x=ri(38,2126),y=ri(223,370),w=ri(5,26),f=sin(x*.018+y*.006);
if(f<.2)continue;let c=x>900&&x<1485?'#fff4a170':'#90ffdf79';r(x,y,w,1,c);r(x+w-3,y-2,ri(5,15),1,c)}
for(let d of landings){oval(d.x+7,d.z?SOUTH-4:NORTH+28,41,14,'#15394977')}
});
}
for(let i=0;i<1240;i++)drift.push([rand()*WW,ri(222,377),rand()*8,ri(2,12)]);
for(let i=0;i<95;i++){
let x=ri(30,WW-20),y=chance(.5)?ri(234,252):ri(357,377);if(landings.some(d=>abs(d.x-x)<46))continue;
let s=sheet(60,30);inSheet(s,()=>{for(let k=0;k<ri(2,6);k++){let X=ri(8,52),Y=ri(10,25),w=ri(3,7);oval(X,Y+1,w,3,'#0a5154');oval(X,Y,w,2,pick(['#528e39','#7bb442','#a1b53b']));r(X-w+2,Y-2,w,1,'#bddd52');r(X+1,Y,3,1,'#3e7435');if(chance(.27))flower(X,Y-3,pick([pink,white,'#ff7ec1']))}});
flotsam.push({x,y,s})
}
}
export function water(){
viewLayer(surface,210,380);
let left=max(0,floor(viewport.CX-20)),sw=min(WW-left,viewport.W+40);
for(let i=0,n=frameTime>37?4:2;i<92;i+=n){if(230+i<viewport.CY&&(i>=50||379-i<viewport.CY))continue;let a=(1-i/92)**1.7*.76;
let dx=round((sin(t*1.9+i*.55)+sin(t*3+i*.87))*(i/13+2)),dy=round(i*1.16+3*sin(t*2+i*1.3));
g.globalAlpha=a;g.drawImage(BG,left,230-dy,sw,n,left+dx,227+i,sw,n);
if(i<50){g.globalAlpha=a*.48;g.drawImage(FG,left,378+i,sw,n,left-dx,376-i,sw,n)}
}g.globalAlpha=1;
for(let [x,y,h,l] of drift){if(!visible(x,40)||y+6<viewport.CY)continue;let u=sin(h+t*1.65+y*2.39),xx=x+u*3,yy=y+sin(t+h),v=sin(t*2.2+h*8);r(xx,yy,l,1,v>.37?'#aceec397':'#0f556e67');if(u>.2)r(xx+l-1,yy-1,round(l*.53),1,'#abf4de80');
if(u>.89&&v>.45){r(xx,yy,l,1,light);if(u>.965){px(xx+2,yy-1,white);r(xx+3,yy-2,1,5,white)}}}
for(let f of flotsam)if(visible(f.x,50))stamp(f.s,f.x-30,f.y-15+sin(t*1.75+f.x))
}

export function prepare(){drawScenery();population();waterBase();
runtime.skiff={x:1040,y:261,phase:3,m:sailor,w:100,c:1,kind:'you',face:1,speed:0};runtime.skiff.art=buildBoat(runtime.skiff);runtime.emptySkiff={...runtime.skiff,kind:'empty'};runtime.emptySkiff.art=buildBoat(runtime.emptySkiff);
}

export const reuseLayers=true;

export async function loadLayers(){
if(reuseLayers){
try {
let imgs=await Promise.all(tileset.images.map(url=>new Promise((resolve,reject)=>{
let im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=url
})));
[BG,FG,Docks,span,surface].forEach((s,i)=>inSheet(s,()=>stamp(imgs[i],0,0)));
runtime.cached=true;
try{patchSceneryArt()}catch(error){runtime.cached=false}
}catch(error){runtime.cached=false}
}
}


export function prop(x,y,draw){let art=sheet(180,160);inSheet(art,()=>at(90,150,draw));fixed.push({x,y,art})}
export function registerFixedProps(){
southProps(prop);
for(let [x,type] of [[83,6],[554,2],[759,5],[972,6],[1271,9],[1719,8],[2065,2]]){
prop(x,221,()=>{crate(-12,-1,20);basket(-4,-13,type);basket(11,1,type===1?2:0);if(type===8||type===5)sprig(-12,-4,15,1.25,1)})
}
for(let x of [185,362,530,695,869,990,1150,1322,1497,1730,2008]){
prop(x,221,()=>{bollard(0,0,20);r(-1,-35,2,18,mah);lantern(0,-30,pick([0,2]),false,true)});lamps.push({x,y:191,c:2})
}
}
