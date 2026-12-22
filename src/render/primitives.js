// Pixel drawing primitives: canvas sheets, pixel fills, lines, polygons, text and light glows.
import { abs, clamp, max, min, round, sqrt } from '../core/math.js';
import { g } from '../engine/canvas.js';
export function sheet(w,h){let s=document.createElement('canvas');s.width=w;s.height=h;return s}

export function stamp(s,x,y,w=s.width,h=s.height){g.drawImage(s,round(x),round(y),round(w),round(h))}
export function at(x,y,f,flip=1){g.save();g.translate(round(x),round(y));if(flip!==1)g.scale(flip,1);f();g.restore()}
export function alpha(a,f){g.save();g.globalAlpha*=clamp(a,0,1);f();g.restore()}
export function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
export function px(x,y,c,z=1){r(x,y,z,z,c)}
export function ln(x0,y0,x1,y1,c,w=1){
x0=round(x0);x1=round(x1);y0=round(y0);y1=round(y1);
let dx=abs(x1-x0),dy=-abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx+dy;
g.fillStyle=c;
for(;;){g.fillRect(x0,y0,w,w);if(x0===x1&&y0===y1)break;let a=2*err;if(a>=dy){err+=dy;x0+=sx}if(a<=dx){err+=dx;y0+=sy}}
}
export function chain(c,w,...p){for(let i=2;i<p.length;i+=2)ln(p[i-2],p[i-1],p[i],p[i+1],c,w)}
export function poly(c,...p){
let top=1e4,bt=-1e4;for(let i=0;i<p.length;i+=2){p[i]=round(p[i]);p[i+1]=round(p[i+1]);top=min(p[i+1],top);bt=max(p[i+1],bt)}
g.fillStyle=c;for(let y=top;y<bt;y++){let xs=[];for(let i=0;i<p.length;i+=2){let j=(i+2)%p.length,ya=p[i+1],yb=p[j+1];if((ya<=y&&yb>y)||(yb<=y&&ya>y))xs.push(round(p[i]+(p[j]-p[i])*(y-ya)/(yb-ya)))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)g.fillRect(xs[i],y,xs[i+1]-xs[i],1)}
}
export function oval(x,y,a,b,c){a=round(a);b=round(b);for(let j=-b;j<=b;j++){let w=round(a*sqrt(max(0,1-j*j/((b+.28)*(b+.28)))));r(x-w,y+j,w*2+1,1,c)}}
export function box(x,y,w,h,c,d=1){r(x+d,y,w-2*d,h,c);r(x,y+d,w,h-2*d,c)}
export const blendCache=new Map();
export function tint(c,n){let k=c+n;if(blendCache.has(k))return blendCache.get(k);let z=parseInt(c.slice(1),16),s='#';for(let sh of [16,8,0])s+=clamp(((z>>sh)&255)+n,0,255).toString(16).padStart(2,'0');blendCache.set(k,s);return s}

export function textOn(s,x,y,size,col,bold=true,align='center'){g.fillStyle=col;g.font=(bold?'bold ':'')+size+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';g.textBaseline='middle';g.textAlign=align;g.fillText(s,round(x),round(y))}
export const glows=new Map();
export function glow(x,y,size,c,a,mode='lighter'){
let s=glows.get(c);if(!s){s=sheet(96,96);let h=s.getContext('2d'),l=h.createRadialGradient(48,48,0,48,48,48);l.addColorStop(0,c+'ff');l.addColorStop(.3,c+'78');l.addColorStop(.6,c+'32');l.addColorStop(1,c+'00');h.fillStyle=l;h.fillRect(0,0,96,96);glows.set(c,s)}
g.save();g.globalCompositeOperation=mode;g.globalAlpha*=clamp(a,0,1);stamp(s,x-size,y-size,size*2,size*2);g.restore()
}
