// Minimal runtime: systems receive update(dt), services share state, events decouple modules.
import { createEvents } from './events.js';

export function createRuntime() {
  const events = createEvents();
  const systems = [];
  const services = new Map();

  const runtime = {
    events,
    systems,
    on: events.on,
    off: events.off,
    emit: events.emit,
    provide(name, service) {
      services.set(name, service);
      return service;
    },
    service(name) {
      return services.get(name);
    },
    use(system) {
      if (!system || typeof system !== 'object') throw new TypeError('系统必须是一个对象');
      if (systems.includes(system)) return runtime;
      system.init?.(runtime);
      systems.push(system);
      return runtime;
    },
    update(dt) {
      for (const system of systems) system.update?.(dt);
    },
    render() {
      for (const system of systems) system.render?.();
    },
  };

  return runtime;
}
