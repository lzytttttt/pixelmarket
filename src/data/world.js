
import { NORTH, SOUTH } from '../core/math.js';
export const landings = [
  { x: 215, z: 0, n: '花果埠' },
  { x: 671, z: 0, n: '染帆巷' },
  { x: 1040, z: 0, n: '椰香码头' },
  { x: 1420, z: 0, n: '鱼露埠' },
  { x: 1930, z: 0, n: '萤树湾' },
  { x: 324, z: 1, n: '蕉叶渡' },
  { x: 853, z: 1, n: '船匠铺' },
  { x: 1214, z: 1, n: '潮鼓台' },
  { x: 1773, z: 1, n: '莲花渡' },
];

for (const landing of landings) {
  landing.y = landing.z ? SOUTH + 13 : NORTH - 5;
  landing.by = landing.z ? SOUTH - 40 : NORTH + 45;
}
