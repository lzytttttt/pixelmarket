// Deterministic random source shared by procedural scenery and actors.
// Scenes snapshot and restore the seed around cached work so draw order stays stable.
export const rng = { seed: 189 };
export function rand() {
  rng.seed = (Math.imul(1664525, rng.seed) + 1013904223) >>> 0;
  return rng.seed / 4294967296;
}
export const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
export const pick = (items) => items[Math.floor(rand() * items.length)];
export const chance = (v) => rand() < v;
