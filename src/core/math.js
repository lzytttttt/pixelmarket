// Logical pixels, with a common baseline for objects on the boardwalk.
export const { sin, cos, PI, min, max, floor, round, abs, sqrt, hypot, atan2, ceil } = Math;
export const TAU = PI * 2;

export const WW = 2160;
export const HH = 840;
export const NORTH = 216;
export const SOUTH = 378;
export const bridges = [458, 1630];

export const clamp = (v, a, b) => max(a, min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const mod = (a, b) => ((a % b) + b) % b;
export const dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
export const nearest = (items, score) => items.reduce((best, item) => !best || score(item) < score(best) ? item : best, null);
