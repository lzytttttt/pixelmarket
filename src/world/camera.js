// Camera target selection and critically damped follow.
import { dt } from '../core/clock.js';
import { HH, WW, clamp, mix } from '../core/math.js';
import { viewport } from '../engine/viewport.js';
import { player, session } from '../game/session.js';
export function camera(immediate=false){let x=player.x,y=player.y;
let aim=.45+.07*clamp((y-212)/62,0,1)+.09*clamp((y-330)/67,0,1);
if(y>360)aim=.56+.123*clamp((y-476)/150,0,1)+.03*(1-clamp((y-360)/70,0,1));
let tx=clamp(x-viewport.W/2,0,WW-viewport.W),ty=clamp(y-aim*viewport.H,0,HH-viewport.H);
let d=immediate?1:1-Math.exp(-dt*7.5);viewport.CX=mix(viewport.CX,tx,d);viewport.CY=mix(viewport.CY,ty,d)
}
export function panTerrainBy(dx){
session.terrainCamX=clamp(session.terrainCamX+dx,0,Math.max(0,WW-viewport.W))
}
export function panTerrainCamera(dt){
let dir=+(session.keys.d||session.keys.arrowright||0)-+(session.keys.a||session.keys.arrowleft||0);
if(dir)panTerrainBy(dir*640*dt);
let goal=clamp(session.terrainCamX,0,Math.max(0,WW-viewport.W));
viewport.CX=mix(viewport.CX,goal,1-Math.exp(-dt*11))
}
