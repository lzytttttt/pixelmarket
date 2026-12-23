// Tiny event bus used by the lightweight runtime and by decoupled gameplay systems.
export function createEvents() {
  const listeners = new Map();

  function on(type, handler) {
    if (typeof handler !== 'function') throw new TypeError('事件处理器必须是函数');
    let set = listeners.get(type);
    if (!set) {
      set = new Set();
      listeners.set(type, set);
    }
    set.add(handler);
    return () => off(type, handler);
  }

  function off(type, handler) {
    const set = listeners.get(type);
    if (!set) return;
    set.delete(handler);
    if (!set.size) listeners.delete(type);
  }

  function emit(type, payload) {
    const set = listeners.get(type);
    if (!set) return;
    for (const handler of [...set]) handler(payload);
  }

  function clear(type) {
    if (type == null) listeners.clear();
    else listeners.delete(type);
  }

  return { on, off, emit, clear };
}
