// Painted southern districts: mill meadow, shipyard, tide court, bell gardens and lotus bay.
import { bollard, deck, gable, rope, tiles } from './architecture.js';
import { blossomTree, bough, curved, grassBank, jewel, leafball, pad, pads, pool, ring, rock, terrace, timberWalk, turf, vine } from './foliage.js';
import { carvedBarge, chimePost, column, deckRound, floorRosette, pennants, songHall, taper } from './ornaments.js';
import { cedar, cream, dark, fabrics, fern, flame, gold, ink, ivory, jade, laburnum, light, mah, pink, plum, red, sea, seaStone, shadow, teal, wood } from './palette.js';
import { basket, beam, crate, flower, lantern, palm, plant, pot, rail, sprig } from './props.js';
import { HH, SOUTH, TAU, WW, abs, bridges, clamp, cos, floor, hypot, max, min, mix, mod, round, sin, sqrt } from '../core/math.js';
import { chance, pick, ri, rng } from '../core/rng.js';
import { landings } from '../data/world.js';
import { g } from '../engine/canvas.js';
import { chain, ln, oval, poly, px, r } from '../render/primitives.js';
import { bridgeLamps, lamps, lotusLamps } from '../world/registries.js';
export function millFootbridge(){
const sm=u=>u*u*(3-2*u),rise=x=>sm(clamp((x-264)/46,0,1)),settle=x=>sm(clamp((x-264)/48,0,1)),top=x=>646.5-13*rise(x),bot=x=>688-2*settle(x);
let sh=[];for(let x=264;x<=314;x+=5)sh.push(x+5,round(top(x))+8);
for(let x=314;x>=264;x-=5)sh.push(x+5,round(bot(x))+9);
poly('#092d40a1',...sh);deckRound(310,641,368,697,11,'#092d40a1');
for(let x=264;x<=314;x++){let yt=round(top(x)),yb=round(bot(x));r(x,yt-2,1,yb-yt+5,ink)}
const timber=['#cc7843','#c26b3b','#d27e47','#ba6338','#c97240','#b65e35','#c87242','#bf683a'];
for(let x=264;x<=314;x++){
let yt=round(top(x)),yb=round(bot(x)),rel=mod(x-266,6),idx=mod(floor((x-266)/6),timber.length),seam=rel===0;
if(seam)r(x,yt+2,1,yb-yt-4,'#64302c');
else{r(x,yt+2,1,yb-yt-4,timber[idx]);if(rel===1)r(x,yt+2,1,4,'#e99757');if(rel===3){r(x,yt+8,1,2,'#8e4632');if(yb-yt>42)px(x,yb-11,'#8e4632')}}
r(x,yt,1,2,seam?'#c27a48':'#f7a961');r(x,yb-2,1,3,'#7e3a2e')
}
for(let x of [280,291,302]){
let yt=round(top(x));
r(x-2,yt-15,5,16,ink);r(x-1,yt-14,3,14,wood);r(x-1,yt-14,1,13,'#f6a75f');r(x-2,yt-17,5,3,ink);r(x-1,yt-17,3,2,cream);px(x-1,yt-18,light)
}
let rail=[];for(let x=280;x<=302;x+=2)rail.push(x,round(top(x)-13));
chain(ink,5,...rail);chain('#a85234',3,...rail);chain('#ffb66d',1,...rail);
deckRound(305,633,363,691,11,ink);deckRound(306,634,362,690,10,'#a15334');deckRound(307,635,361,689,9,'#d2804b');deckRound(308,636,360,688,8,ink);
for(let x=315;x<=353;x++){px(x,634,'#f8aa63');px(x,635,'#e38e51')}
for(let y=646;y<=683;y++){px(306,y,'#d5804c');px(307,y,'#bc6b42')}
deckRound(308,636,360,688,8,ink);
const slats=['#cb7643','#d17c46','#c67040','#d5824a','#bd6639','#c97342','#d07a45','#c36c3d'];
for(let y=637;y<=687;y++){
let d=y<644?644-y:y>680?y-680:0,cut=d?7-round(sqrt(max(0,49-d*d))):0,xl=309+cut,xr=359-cut,k=mod(y-637,6),idx=mod(floor((y-637)/6),slats.length);
if(k===0){r(xl,y,xr-xl+1,1,'#f2a25c');r(xl+1,y,2,1,cream)}
else if(k===5)r(xl,y,xr-xl+1,1,'#6b312c');
else{r(xl,y,xr-xl+1,1,slats[idx]);if(k===1){r(xl+4+mod(idx*7,13),y,9,1,'#e69a5a');r(xr-20-mod(idx*5,8),y,5,1,'#e69a5a')}if(k===2)for(let x=xl+11+mod(idx*7,9);x<xr-8;x+=23)r(x,y,2,1,'#88422f');if(k===4)px(xl+9+mod(idx*11,21),y,'#f0a05b')}
}
for(let [x,c] of [[312,2],[356,2]]){bollard(x,686,22,false);lantern(x,660,c);bridgeLamps.push(lamps[lamps.length-1])}
}

export function millMeadow(){
pool(0,435,441,385);grassBank(0,511,336,16,jade);
for(let i=0;i<35;i++){let X=ri(5,303),Y=ri(476,531);rock(X,Y,ri(12,31),ri(15,54),seaStone)}
for(let x of [12,54,104,153,199,244,284]){leafball(x,481,34,18,jade);sprig(x,485,17,1.55,0,true)}
for(let j=0;j<4;j++){let x=[64,92,128,214][j],w=[22,31,11,32][j],Y=478+ri(0,15);
for(let i=0;i<w;i++){
let v=Y+ri(-3,3);r(x+i,v,1,557-v,pick(['#308f98','#48b9b1','#85d6c0','#72cecb']));r(x+i,v,1,ri(3,22),'#afe9d0');if(i%9===0)r(x+i,v,1,56,'#ddfbe6')
}oval(x+w/2,558,w*.73,6,'#89dac4');for(let k=0;k<15;k++)oval(x+ri(0,w),ri(552,560),ri(3,6),ri(2,4),pick(['#dcfde3','#99ebd2','#a1f0e1']))}
for(let i=0;i<27;i++){let X=ri(0,37),Y=ri(493,692);rock(X,Y,ri(8,19),ri(7,18));sprig(X,Y-9,18,1.35,1,true)}
for(let j=0;j<9;j++){let X=ri(300,431),Y=ri(468,581);leafball(X,Y,16,16,fern)}
for(let xx of [145,236]){beam(xx-3,485,8,107,'#7e4738');r(xx-4,542,10,2,gold);r(xx-3,583,8,8,dark)}
rail(132,523,118,9);chain(ink,5,121,596,186,519,256,593);chain(cedar,3,123,596,188,519,258,593);
for(let i of [125,258]){rock(i,598,15,14);sprig(i,592,9,.82)}
for(let [x,y,w,h,n] of [[86,685,117,34,39],[36,605,60,31,11],[348,605,53,16,13],[402,704,72,22,24],[270,741,131,31,38]])pads(x,y,w,h,n);
timberWalk(334,434,334,665,25,false);millFootbridge();rng.seed=1295859662;
for(let i=0;i<4;i++)for(let a of [-1,1]){
let X=334+a*25,Y=462+i*50;bollard(X,Y,18);if(i!==0)rope(X-4,Y-15,X+4,Y-15,2);if(!i||i===3)lantern(X,Y-26,2)}
oval(215,669,63,30,dark);oval(215,664,64,29,cedar);oval(215,663,61,26,mah);for(let j=-4;j<=4;j++){
let w=round(61*sqrt(1-(j/4.3)**2));rail(215-w,660+j*6,2*w,6)}
for(let a of [-1,1]){bollard(215+a*51,649,20);plant(215+a*44,680,1.25,true)}
for(let i=0;i<7;i++){let X=ri(369,414),Y=ri(466,564);sprig(X,Y,20,1.4,0,true)}
blossomTree(45,520,94,66,laburnum,-12);palm(285,543,86,-14,46);
blossomTree(402,554,72,57,jade,12);
for(let x of [40,135,327,420]){bough(x,783,72,48,fern);palm(x,796,ri(48,95),ri(-25,25),56)}
}
export function shipyard(){
terrace(416,424,510,346,['#5a3540','#804332','#9d5437','#b66c41','#d98b50','#eba757','#ffd69e'],35,8);
for(let i=0;i<900;i++){let X=ri(420,911),Y=ri(446,763);r(X,Y,ri(3,12),1,pick(['#85442f55','#ffd0688c','#7b35265c']))}
for(let j=0;j<2;j++){let x=577+j*128;for(let s=0;s<2;s++){r(x+s*21,519,6,138,mah);r(x+1+s*21,520,2,138,'#ffcb77');for(let i=0;i<10;i++)px(x+s*21+2,521+13*i,dark,2)}}
for(let x of [492,813]){beam(x-3,437,7,142,'#774134');r(x-3,446,8,6,cedar);r(x-2,449,6,2,cream);r(x-3,551,7,4,gold)}
chain(dark,4,493,454,537,417,622,411);chain(cedar,2,494,454,538,417,623,411);
for(let dx of [0,5]){ln(613+dx,414,611+dx,482,mah);ln(614+dx,414,612+dx,482,gold)}
oval(614,486,6,8,ink);oval(614,486,4,6,cedar);oval(614,486,2,3,mah);
curved(ink,2,492,437,599,486,812,438);curved(cream,1,492,437,599,486,812,438);
for(let [x,y,p,w,h] of [[517,448,3,36,45],[555,456,1,26,48],[654,456,0,48,47],[708,452,3,33,62],[748,448,1,43,35]])sailSheet(x,y,w,h,p);
r(472,536,6,32,mah);basket(477,572,7);crate(478,551,18);crate(488,566,18);
for(let i=0;i<8;i++){let x=ri(460,493),y=ri(614,648);oval(x,y,12,6,'#7c382c');ring(x,y,10,5,gold);ring(x,y,7,3,'#efa152');ring(x,y,5,2,cream)}
carvedBarge(652,603);
for(let [x,y] of [[852,563],[522,681],[873,694]]){
for(let j=0;j<4;j++)rail(x+ri(-5,4),y-j*5,ri(51,67),5);
crate(x+8,y+7);pot(x+39,y-2,8,teal);ln(x+39,y-11,x+43,y-27,gold,2)}
for(let i=0;i<9;i++){let X=470+i*52;beam(X,723,6,60);rail(X,738,55);r(X,756,41,3,gold)}
tiles(428,726,222,77,1,false,24);tiles(623,706,172,68,3,true,19);gable(704,760,60,51,3);
palm(881,691,99,-12,63);bough(909,665,33,26,fern);sprig(879,694,24,2,1);
}
export function sailSheet(x,y,w,h,c){
let p=fabrics[c];
for(let i=0;i<h;i++){
let v=i/h,q=floor(sin(v*3.8)*7+v*6),X=x+q,Y=y+i;
r(X,Y,w,1,ink);r(X+1,Y,w-2,1,p[0]);r(X+2,Y,w-6,1,p[1]);r(X+4,Y,3,1,p[2]);r(X+w-13,Y,4,1,p[2]);if(i<3||i===h-6||i===h-8)r(X+1,Y,w-3,1,cream)
}jewel(x+9+w*.5,y+h*.46,7,11,cream,p[0]);px(x+8+w*.5,y+h*.46,p[1],3)
}
export function tideCourt(){
terrace(921,416,367,351,ivory,23,10);
for(let i=0;i<11;i++){let e=i*3;r(945+e,449,2,260,[mah,cedar,cream,sea,'#ffbb44'][i%5]);r(1259-e,449,2,260,[mah,cedar,cream,sea,'#ffbb44'][i%5])}
floorRosette(1102,578,129);
for(let a of [-1,1]){let X=1102+a*158;
for(let j of [472,644]){let u=X-a*16;
r(u-13,j-37,27,49,mah);r(u-12,j-35,25,45,'#185356');r(u-10,j-33,21,41,'#279280');
for(let k=0;k<4;k++)flower(u+ri(-7,7),j-ri(0,23),pick([red,gold,light]));
sprig(u,j+16,17,1.23,0,true)}
for(let k=0;k<7;k++){let u=X+a*18,Y=491+k*22;beam(u-2,Y-16,5,17,red);r(u-2,Y-8,5,2,cream)}
}
for(let x of [936,1267]){column(x,505,90);taper(x,415,7,24);lantern(x,432,0);plant(x,510,1.5,true)}
for(let a of [-1,1]){
let X=1102+a*171;
blossomTree(X,563,93,60,a===1?flame:plum,a*4);grassBank(X-30,577,61,9,fern);
}
for(let k=0;k<5;k++){let w=152+k*9;rail(1102-w,690+6*k,2*w,7);r(1103-w,691+6*k,2*w-1,2,gold)}
for(let x of [903,1301]){blossomTree(x,775,95,88,plum,x<1020?0:18);palm(x+35,776,87,-23,54)}
for(let x of [990,1025,1179,1214]){plant(x,736,1.75,true);pot(x+11,742,11,sea);sprig(x+9,732,18,1.4,1,true)}
for(let x of [1064,1139]){beam(x-4,682,9,57,red);taper(x,687,8,14);lantern(x,701,0)}
for(let i=0;i<12;i++){let u=ri(990,1218);r(u,ri(494,662),ri(2,4),1,chance(.4)?pink:red)}
songHall(1100,417);
}
export function bellGardens(){
turf(1286,428,402,374,'#41663e','#8da945','#cac643');
terrace(1410,464,157,224,ivory,26,13);
terrace(1286,632,375,55,ivory,23,11);
for(let j=0;j<4;j++)for(let X of [1369-j*9,1592+j*9]){
for(let i=0;i<10;i++)flower(X+ri(-5,5),ri(495,617),pick([gold,cream,'#fff8c2','#f17c2e']))}
for(let [x,y] of [[1331,531],[1622,504],[1320,624],[1649,624]]){rock(x,y,19,19);sprig(x,y-10,19,1.26,1,true)}
blossomTree(1631,572,80,54,laburnum,19);
for(let x of [1416,1544]){
for(let j=0;j<4;j++){let X=x+(j-2)*8;pot(X,580,6,'#b15a3b');sprig(X,574,8,.85,0,true)}
}

pennants(1314,442,1484,398,29,[2,0,2,2,0]);pennants(1484,398,1665,437,28,[2,0,2,2,0]);
for(let x of [1387,1578]){chimePost(x,605);plant(x-16,612,1,true)}
for(let x of [1381,1589]){beam(x-2,619,4,31,red);pot(x,648,6);lantern(x,625,2)}
grassBank(1312,731,333,16);
for(let x of [1421,1545,1625])bough(x,773,78,41,jade);
}

export function lotusCubic(p0,p1,p2,p3,n=180){
let a=[];for(let i=0;i<=n;i++){let t=i/n,u=1-t,b0=u*u*u,b1=3*u*u*t,b2=3*u*t*t,b3=t*t*t;
a.push([b0*p0[0]+b1*p1[0]+b2*p2[0]+b3*p3[0],b0*p0[1]+b1*p1[1]+b2*p2[1]+b3*p3[1]])}return a
}
export function lotusStations(poly,step){
let dist=[0];for(let i=1;i<poly.length;i++)dist.push(dist[i-1]+hypot(poly[i][0]-poly[i-1][0],poly[i][1]-poly[i-1][1]));
let len=dist[dist.length-1],n=max(1,round(len/step)),pts=[],j=0;
for(let i=0;i<=n;i++){
let s=len*i/n;while(j<dist.length-2&&dist[j+1]<s)j++;
let f=(s-dist[j])/max(1e-9,dist[j+1]-dist[j]),a=poly[j],b=poly[j+1];pts.push([mix(a[0],b[0],f),mix(a[1],b[1],f)])
}
return pts.map((p,i)=>{
let a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],tx=b[0]-a[0],ty=b[1]-a[1],l=hypot(tx,ty)||1;
return {x:p[0],y:p[1],tx:tx/l,ty:ty/l,nx:-ty/l,ny:tx/l}
})
}
export function lotusRibbon(path,step=5.2){
const H=26,fs=lotusStations(path,step),n=fs.length-1,pal=['#cc7844','#c56e3d','#d17d48','#bf673a','#c97342','#d5824c','#c26a3c','#cd7743'];
const pt=(f,q,off)=>[f.x+f.nx*off+f.tx*q,f.y+f.ny*off+f.ty*q];
let sh=[];for(let f of fs){let p=pt(f,0,H+3);sh.push(p[0]+5,p[1]+8)}
for(let i=fs.length-1;i>=0;i--){let p=pt(fs[i],0,-(H+3));sh.push(p[0]+5,p[1]+8)}
poly('#092d40a1',...sh);
let hull=[];for(let f of fs){let p=pt(f,0,H+3);hull.push(p[0],p[1])}
for(let i=fs.length-1;i>=0;i--){let p=pt(fs[i],0,-(H+3));hull.push(p[0],p[1])}
poly(ink,...hull);
for(let i=0;i<n;i++){
let a=fs[i],b=fs[i+1],la=pt(a,0,H),ra=pt(a,0,-H),lb=pt(b,0,H),rb=pt(b,0,-H),c=pal[(i*3+floor(i/5))%pal.length];
poly(c,la[0],la[1],ra[0],ra[1],rb[0],rb[1],lb[0],lb[1]);
let q=-15+mod(i*17+5,31),u=-.75+mod(i*3,4)*.5,l=3+mod(i*11,5),g0=pt(a,u,q),g1=pt(a,u,q+l);
ln(g0[0],g0[1],g1[0],g1[1],'#8d4631',1);
if(mod(i,3)===0){q=-13+mod(i*13+3,25);g0=pt(a,.5,q);g1=pt(a,.5,q+3);ln(g0[0],g0[1],g1[0],g1[1],'#e99a5a',1)}
}
for(let i=0;i<=n;i++){
let f=fs[i],l=pt(f,0,H),r=pt(f,0,-H);
if(i){let u=-.4;ln(l[0]+f.tx*u,l[1]+f.ty*u,r[0]+f.tx*u,r[1]+f.ty*u,'#68312c',1)}
if(i<n){let u=.85;ln(l[0]+f.tx*u,l[1]+f.ty*u,r[0]+f.tx*u,r[1]+f.ty*u,'#f7ab64',1)}
}
for(let s of [1,-1]){
let e=fs.map(f=>pt(f,0,H*s)),hi=fs.map(f=>pt(f,0,(H-1.25)*s)),lp=[];
for(let p of e)lp.push(p[0],p[1]);chain(ink,6,...lp);chain('#a95238',4,...lp);
lp=[];for(let p of hi)lp.push(p[0],p[1]);chain('#ffbc72',1,...lp)
}
return fs
}
export function lotusLanding(){
const cx=2096,cy=618;
oval(cx+4,cy+6,28,28,'#092d40a1');
oval(cx,cy,29,29,ink);oval(cx,cy,27,27,'#8f4431');oval(cx,cy-1,26,26,wood);oval(cx,cy-2,24,24,'#e19559');oval(cx,cy,21,21,ink);
const pal=['#d27e48','#c87342','#ca7543','#c06a3c','#cc7844','#c36d3e','#d17c47'];
for(let x=cx-20;x<=cx+20;x++){
let dx=x-cx,hh=floor(20*sqrt(max(0,1-(dx/20)**2)));if(hh<1)continue;
let rel=mod(x-(cx-20),6),c=pal[mod(floor((x-(cx-20))/6),pal.length)];
if(rel===0)r(x,cy-hh,1,hh*2+1,'#68312c');
else{r(x,cy-hh,1,hh*2+1,c);px(x,cy-hh,'#ffc27e');px(x,cy-hh+1,'#f5aa62');px(x,cy+hh-1,'#84402f');px(x,cy+hh,'#68312c');if(rel===1)r(x,cy-hh+2,1,hh*2-4,'#e69555');if(rel===3){px(x,cy-5,'#8d4631');px(x,cy-4,'#8d4631');if(hh>15)px(x,cy+8,'#8d4631')}}
}
for(let x=cx-23;x<=cx+14;x++){let dx=x-cx,dy=round(25*sqrt(max(0,1-(dx/25)**2))),y=cy-1-dy;px(x,y,'#ffd491');if(mod(x,3)===0)px(x,y-1,'#ffca82')}
for(let [dx,dy] of [[-18,-17],[18,-17],[-18,16],[18,16]])px(cx+dx,cy+dy,'#ffd178')
}
export function lotusLampPost(x,y){bollard(x,y,26);lantern(x,y-24,2,true,true);lotusLamps.push(lamps[lamps.length-1])}
export function lotusBridge(){
lotusLamps.length=0;
let dense=[];for(let y=430;y<=498;y+=4)dense.push([1774,y]);
for(let p of lotusCubic([1774,498],[1774,558],[1850,641],[1940,641],200))if(p[1]>499)dense.push(p);
let mf=lotusRibbon(dense),rf=lotusRibbon(lotusCubic([1950,642],[2020,642],[2052,630],[2096,618],180));
lotusLanding();
for(let i of [10,23,38])for(let s of [1,-1]){let f=mf[i];lotusLampPost(round(f.x+f.nx*26*s),round(f.y+f.ny*26*s))}
for(let s of [1,-1]){let f=rf[18];lotusLampPost(round(f.x+f.nx*26*s),round(f.y+f.ny*26*s))}
lotusLampPost(2074,624);lotusLampPost(2118,624)
}
export function lotusBay(){
pool(1677,441,500,385,true);
for(let [x,y,w,h,n] of [[1721,551,45,113,35],[1846,531,68,61,25],[2024,488,115,50,58],[2108,560,50,43,26],[1729,704,64,94,45],[1934,742,110,61,47],[2106,690,87,45,26],[2012,582,59,18,14]])pads(x,y,w,h,n);
grassBank(1695,461,481,12,fern);
for(let i=0;i<22;i++){let X=ri(1650,1698),Y=ri(508,739);leafball(X,Y,ri(7,17),ri(5,11),fern);sprig(X,Y+5,15,1.43,1)}
lotusBridge();rng.seed=2256286852;
oval(1947,647,68,34,'#0e3144');oval(1947,644,68,31,wood);oval(1947,641,67,29,cedar);oval(1947,641,64,27,'#ac5632');ring(1947,641,61,25,gold);
for(let j=0;j<36;j++){let a=j*TAU/36;ln(1947+27*cos(a),641+12*sin(a),1947+60*cos(a),641+24*sin(a),mah)}
oval(1947,641,33,14,sea);ring(1947,641,31,13,cream);
for(let u of [1894,2000]){pot(u,662,7,sea);sprig(u,652,15,1.25,1,true)}
for(let j=0;j<7;j++){let a=TAU*j/7;pad(1947+34*cos(a),557+17*sin(a),21)}
blossomTree(2136,585,107,91,fern,-20);for(let i=0;i<36;i++)vine(ri(2054,2157),ri(456,501),ri(21,92),fern);
for(let x of [1724,1818,2070,2140]){bough(x,761,63,36,fern);bough(x+16,731,36,25,jade)}
}
export function southScene(){
rng.seed=70321;pool(0,391,WW,HH-SOUTH);deck(SOUTH,72,false);
let basins=[[0,421],[421,921],[921,1286],[1286,1684],[1684,2160]];
let sections=[millMeadow,shipyard,tideCourt,bellGardens,lotusBay];
for(let i=0;i<5;i++){g.save();g.beginPath();g.rect(basins[i][0],300,basins[i][1]-basins[i][0],HH);g.clip();sections[i]();g.restore()}
for(let [x,w] of [[0,430],[1267,390],[1668,509]]){terrace(x,381,w,61,x>1667?seaStone:ivory,24,10);r(x,379,w,3,x>1667?'#8cb090':'#f3d698')}
for(let x of [334,1774]){
for(let j=0;j<=2;j++)rail(x-25,437+j*5,51,5)
}
for(let i=0;i<65;i++){
let x=ri(14,WW-23);if(bridges.some(b=>abs(x-b)<55)||landings.some(d=>d.z&&abs(x-d.x)<58)||x>989&&x<1196)continue;
if(x<395||x>1250){if(chance(.53))rock(x,394,ri(11,20),ri(9,16));leafball(x,384,ri(8,21),ri(9,15),x>1730?fern:jade);sprig(x,394,11,1.2,0,chance(.6))}
else if(i%2)bollard(x,386,15)}
for(let i=0;i<WW;i+=85){bough(i,821,67,42,fern);if(chance(.52))bough(i,781,54,28,jade)}
for(let j=0;j<3;j++){
let x=[421,921,1286][j];r(x-3,443,7,265,'#461f353c');r(x-1,445,2,260,gold)}
for(let xx of [421,922,1287,1684])for(let y of [482,531,608,684]){
if(xx===922&&y===608||xx===1287&&y===684)continue;
if(xx===1684||xx===421){rock(xx,y,ri(9,21),ri(9,33));sprig(xx,y-9,22,1.32,0,true)}
else{pot(xx,y,11,sea);sprig(xx,y-9,20,1.5,0,true)}
}
for(let [x,y] of [[67,511],[901,706],[1306,732],[1691,733]])palm(x,y,ri(66,96),ri(-22,22),61);
for(let [x,y,w] of [[154,481,38],[4,481,54],[1634,508,54],[1315,479,34],[1670,447,20]])bough(x,y,w,21,jade,29);
for(let [x,y] of [[575,637],[721,685],[857,488],[486,501],[1362,669],[1595,656],[1101,691],[966,493],[1234,492]]){oval(x+3,y,10,4,shadow);bollard(x,y,16);lantern(x,y-23,2,true,true)}
for(let [x,y] of [[429,582],[883,556],[1613,676],[508,689]]){crate(x,y,21);crate(x+14,y+6,15);basket(x,y-19,8)}
for(let k=0;k<37;k++)flower(1400+ri(0,167),ri(683,707),pick(['#fca741',cream,'#fff8bb']));
for(let i=0;i<154;i++){let x=ri(974,1226),y=ri(468,672);if(hypot(x-1102,(y-578)*1.6)>120)px(x,y,pick([red,cream,'#ea855c']),ri(1,2))}
for(let x of [1299,1550,1810,1890,2071]){r(x,389,1,9,mah);flower(x,390,light)}
for(let [x,y] of [[118,404],[263,401],[909,416],[1349,413],[1571,418],[1880,402],[2083,407]]){
plant(x,y,1.27,true);sprig(x-15,y-6,12,1,1)}
for(let x of [137,291,522,675,788,938,1267,1399,1566,1714,1838,2011]){beam(x-2,362,5,36,'#84412f');lantern(x,360,x>1630?3:0)}
for(let i=0;i<WW;i+=3){
let Y=739+21*cos(i*.032)+ri(-10,11);if(chance(.33))sprig(i,Y+20,12,1.4,1)
}
}
