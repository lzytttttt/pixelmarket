import test from 'node:test';
import assert from 'node:assert/strict';
import { createEvents } from '../src/engine/events.js';
import { createRuntime } from '../src/engine/runtime.js';
import { createTerrainLayer } from '../src/engine/terrain.js';

const types = {
  plank: { id: 'plank', walkable: true, blocksBoats: true },
  lotus: { id: 'lotus', walkable: false, blocksBoats: true },
};

function layer() {
  return createTerrainLayer({
    cols: 4,
    rows: 3,
    originX: 100,
    originY: 200,
    tile: 24,
    types,
  });
}

test('事件总线支持订阅、退订和载荷传递', () => {
  const events = createEvents();
  const seen = [];
  const off = events.on('terrain:change', (value) => seen.push(value));
  events.emit('terrain:change', { total: 2 });
  events.emit('other', 99);
  off();
  events.emit('terrain:change', { total: 3 });
  assert.deepEqual(seen, [{ total: 2 }]);
  assert.throws(() => events.on('bad', null), /事件处理器/);
});

test('运行时按注册顺序更新系统，并提供服务与事件', () => {
  const runtime = createRuntime();
  const log = [];
  runtime.provide('terrain', { version: 1 });
  const firstSystem = {
    name: 'first',
    init(engine) {
      assert.equal(engine.service('terrain').version, 1);
      log.push('init:first');
    },
    update(dt) { log.push('update:first:' + dt); },
  };
  runtime.use(firstSystem);
  runtime.use({ name: 'second', update(dt) { log.push('update:second:' + dt); } });
  runtime.use(firstSystem); // 重复注册是幂等的
  runtime.update(0.5);
  runtime.emit('tick', 0.5);
  assert.deepEqual(log, ['init:first', 'update:first:0.5', 'update:second:0.5']);
  assert.equal(runtime.systems.length, 2);
  assert.throws(() => runtime.use(null), /系统/);
});

test('稀疏地形层按整数格读写，并在真实变化时递增版本', () => {
  const grid = layer();
  assert.equal(grid.size, 0);
  assert.equal(grid.version, 0);
  assert.equal(grid.at(0, 0), null);
  assert.deepEqual(grid.cellOf(112, 228), { cx: 0, cy: 1, key: '0,1' });
  assert.equal(grid.cellOf(99, 228), null);
  assert.equal(grid.cellOf(196, 272), null);

  const first = grid.set(0, 1, 'plank');
  assert.equal(first.changed, true);
  assert.equal(grid.at(0, 1), 'plank');
  assert.equal(grid.count('plank'), 1);
  assert.equal(grid.size, 1);
  assert.equal(grid.version, 1);

  const same = grid.set(0, 1, 'plank');
  assert.equal(same.changed, false);
  assert.equal(grid.version, 1);

  grid.set(0, 1, 'lotus');
  assert.equal(grid.at(0, 1), 'lotus');
  assert.equal(grid.count('plank'), 0);
  assert.equal(grid.count('lotus'), 1);
  assert.equal(grid.version, 2);

  grid.remove(0, 1);
  assert.equal(grid.at(0, 1), null);
  assert.equal(grid.size, 0);
  assert.equal(grid.version, 3);
  assert.equal(grid.remove(0, 1).changed, false);
});

test('地形层拒绝越界与未登记的类型，同时保证空值合法', () => {
  const grid = layer();
  assert.throws(() => grid.set(-1, 0, 'plank'), /超出边界/);
  assert.throws(() => grid.set(4, 0, 'plank'), /超出边界/);
  assert.throws(() => grid.set(0, 0, 'lava'), /未登记/);
  assert.throws(() => grid.set(0.5, 0, 'plank'), /超出边界/);
  assert.equal(grid.at(-1, 0), null);
  assert.equal(grid.typeDef('plank').walkable, true);
  assert.equal(grid.typeDef('nope'), null);
});

test('entries 与序列化保留格坐标，restore 过滤脏数据并可回读', () => {
  const grid = layer();
  grid.set(0, 0, 'plank');
  grid.set(2, 1, 'lotus');
  grid.set(3, 2, 'plank');
  assert.deepEqual(grid.entries().map(({ cx, cy, type }) => [cx, cy, type]), [[0, 0, 'plank'], [2, 1, 'lotus'], [3, 2, 'plank']]);
  const saved = grid.serialize();
  assert.deepEqual(saved, { '0,0': 'plank', '2,1': 'lotus', '3,2': 'plank' });

  const other = layer();
  const restored = other.restore({ ...saved, '9,9': 'plank', '1,1': 'lava', 'oops': 'plank', '1,2': null });
  assert.deepEqual(restored, { loaded: 3, changed: true });
  assert.deepEqual(other.serialize(), saved);
  assert.equal(other.version, 1);
  assert.equal(other.restore(saved).changed, false);
  assert.equal(other.version, 1);
});

test('clear 清空全部格子并递增版本；restore 可恢复', () => {
  const grid = layer();
  grid.set(0, 0, 'plank');
  grid.set(1, 0, 'plank');
  assert.equal(grid.clear(), true);
  assert.equal(grid.size, 0);
  assert.equal(grid.version, 3);
  assert.equal(grid.clear(), false);
  assert.equal(grid.version, 3);
  grid.restore({ '1,1': 'lotus' });
  assert.equal(grid.at(1, 1), 'lotus');
  assert.equal(grid.version, 4);
});

test('地形层提供像素尺寸、边界与默认空值', () => {
  const grid = layer();
  assert.deepEqual(
    { width: grid.width, height: grid.height, endX: grid.endX, endY: grid.endY, empty: grid.empty, typeIds: grid.typeIds },
    { width: 96, height: 72, endX: 196, endY: 272, empty: null, typeIds: ['plank', 'lotus'] },
  );
  assert.throws(() => createTerrainLayer({ cols: 0, rows: 2 }), /正整数/);
  assert.throws(() => createTerrainLayer({ cols: 2, rows: 2, types, empty: 'unknown' }), /empty/);
});
