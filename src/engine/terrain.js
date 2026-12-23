// Sparse, typed terrain layer. Coordinates are integer cells; rendering and rules stay outside.
function positiveInt(value, name) {
  if (!Number.isInteger(value) || value <= 0) throw new RangeError(name + ' 必须是正整数');
  return value;
}

function parseKey(key) {
  if (typeof key !== 'string') return null;
  const match = /^(-?\d+),(-?\d+)$/.exec(key);
  if (!match) return null;
  return { cx: Number(match[1]), cy: Number(match[2]) };
}

export function createTerrainLayer({
  cols,
  rows,
  originX = 0,
  originY = 0,
  tile = 24,
  types = {},
  empty = null,
}) {
  positiveInt(cols, 'cols');
  positiveInt(rows, 'rows');
  positiveInt(tile, 'tile');
  if (!Number.isFinite(originX) || !Number.isFinite(originY)) throw new TypeError('原点必须是有限数值');

  const definitions = Object.freeze({ ...types });
  const emptyValue = empty ?? null;
  if (emptyValue != null && !Object.hasOwn(definitions, emptyValue)) {
    throw new RangeError('empty 必须是 null 或已登记的地形类型');
  }

  let cells = new Map();
  let version = 0;

  const keyOf = (cx, cy) => cx + ',' + cy;
  const inBounds = (cx, cy) => Number.isInteger(cx) && Number.isInteger(cy) && cx >= 0 && cx < cols && cy >= 0 && cy < rows;

  function typeAt(cx, cy) {
    return inBounds(cx, cy) ? (cells.get(keyOf(cx, cy)) ?? emptyValue) : emptyValue;
  }

  function set(cx, cy, type) {
    if (!inBounds(cx, cy)) throw new RangeError('地形格超出边界：' + cx + ',' + cy);
    const value = type ?? emptyValue;
    if (value !== emptyValue && !Object.hasOwn(definitions, value)) throw new RangeError('未登记的地形类型：' + value);
    const key = keyOf(cx, cy);
    const previous = cells.get(key) ?? emptyValue;
    if (previous === value) return { cx, cy, key, previous, value, changed: false };
    if (value === emptyValue) cells.delete(key);
    else cells.set(key, value);
    version += 1;
    return { cx, cy, key, previous, value, changed: true };
  }

  function remove(cx, cy) {
    return set(cx, cy, emptyValue);
  }

  function entries() {
    return [...cells].map(([key, type]) => {
      const pos = parseKey(key);
      return { cx: pos.cx, cy: pos.cy, key, type };
    });
  }

  function count(type) {
    if (type == null) return cells.size;
    let total = 0;
    for (const value of cells.values()) if (value === type) total += 1;
    return total;
  }

  function clear() {
    if (!cells.size) return false;
    cells = new Map();
    version += 1;
    return true;
  }

  function serialize() {
    return Object.fromEntries(cells);
  }

  function restore(data) {
    const next = new Map();
    if (data && typeof data === 'object') {
      for (const [key, rawType] of Object.entries(data)) {
        const pos = parseKey(key);
        if (!pos || !inBounds(pos.cx, pos.cy) || typeof rawType !== 'string') continue;
        if (rawType === emptyValue || !Object.hasOwn(definitions, rawType)) continue;
        next.set(keyOf(pos.cx, pos.cy), rawType);
      }
    }
    let changed = next.size !== cells.size;
    if (!changed) for (const [key, value] of next) if (cells.get(key) !== value) { changed = true; break; }
    cells = next;
    if (changed) version += 1;
    return { loaded: next.size, changed };
  }

  function cellOf(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    const cx = Math.floor((x - originX) / tile);
    const cy = Math.floor((y - originY) / tile);
    return inBounds(cx, cy) ? { cx, cy, key: keyOf(cx, cy) } : null;
  }

  return {
    cols,
    rows,
    originX,
    originY,
    tile,
    width: cols * tile,
    height: rows * tile,
    endX: originX + cols * tile,
    endY: originY + rows * tile,
    empty: emptyValue,
    get version() { return version; },
    get size() { return cells.size; },
    get typeIds() { return Object.keys(definitions); },
    typeDef(type) { return Object.hasOwn(definitions, type) ? definitions[type] : null; },
    keyOf,
    inBounds,
    cellOf,
    at: typeAt,
    set,
    remove,
    entries,
    count,
    clear,
    serialize,
    restore,
  };
}
