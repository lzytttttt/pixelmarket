# 轻量引擎与地形系统（v0.2）

> 面向后续玩法开发者的扩展说明。当前版本在保留原有 2160×840 像素水市、离线景图和全部主线流程的前提下，新增了一套无第三方依赖的微型运行时与可读写地形层，并用它实现了「潮间营造」。

## 1. 设计目标

v0.1 的水市是固定几何 + 5 张离线景图：可行走区域写在 `world/spatial.js`，画面烘焙在 `assets/layers/layer-*.png`。这让画面稳定，却难以让玩家改变世界。

v0.2 不重写整座水市，而是在它旁边加三件小而清楚的工具：

1. **微型运行时**：系统可以注册到统一入口，按注册顺序逐帧更新，通过服务表与事件总线互通。
2. **通用地形层**：用稀疏整数格保存「某格是什么地形」，不依赖 DOM、Canvas、游戏剧情或存档格式。
3. **游戏适配层**：由水市自己决定哪些格能放、能走、能挡船、如何存档、怎样画出来。引擎只提供机制，不替玩法做决定。

约束：

- 不引入任何运行时第三方依赖（仍然只有 Vite 开发依赖与 playwright-core 测试依赖）。
- 引擎核心 `src/engine/events.js`、`runtime.js`、`terrain.js` 不导入 DOM、Canvas 或游戏模块。
- 保持确定性：地形绘制不使用 `Math.random()`，不改变原有景图 RNG 序列。
- 保持可达性：主航道与既有码头、桥、船位受保护；新地形不会切断主线任务。

## 2. 模块一览

| 文件 | 角色 | 说明 |
|---|---|---|
| `src/engine/events.js` | 事件总线 | `createEvents()` 返回 `on / off / emit / clear`；`on` 返回退订函数。 |
| `src/engine/runtime.js` | 微型运行时 | `createRuntime()` 提供服务表、系统注册、事件与 `update(dt)`。 |
| `src/engine/terrain.js` | 通用地形层 | `createTerrainLayer()`：稀疏地图、类型校验、序列化、版本号。 |
| `src/game/terrain.js` | 水市地形规则 | 登记木栈/莲田、浅水带与保护规则、落笔历史、存档与恢复。 |
| `src/world/terrain-view.js` | 地形表现 | 按版本重建缓存图层、邻接描边、莲田微光、悬停框与可落笔提示。 |
| `src/ui/terrain.js` | 营造界面 | HUD 入口、底部工具条、视野平移、悬停提示与指针输入适配。 |
| `src/styles/terrain.css` | 营造样式 | 桌面与移动端工具条、按钮触控尺寸、`building` 时隐藏普通 HUD。 |
| `src/app.js` | 组合根 | 创建运行时，注册 `terrain` 系统，在每帧推进 `engine.update(delta)`。 |

## 3. 微型运行时

`app.js` 在启动时创建并装配：

```js
const engine = createRuntime();
engine.provide('terrain', terrain);
engine.use(terrain);
engine.on('terrain:change', (info) => {
  const count = $('buildCount');
  if (count) count.textContent = info.total;
});
```

每帧在 `advanceClock` 之后调用一次 `engine.update(delta)`。`terrain` 系统实现 `update(dt)`，用来推进落笔涟漪的生命周期；其余模块仍由原有帧调度器按原顺序驱动，避免打乱水市里已经验证过的动画与输入时序。

系统对象可以是：

```js
engine.use({
  name: 'weather',
  init(engine) {},     // 可选：系统注册时调用，可读取 engine.service()
  update(dt) {},       // 可选：每帧按注册顺序执行
  render() {},         // 可选：runtime.render() 会按注册顺序执行；当前 app 仍由 world() 合成
});
```

可用能力：

- `runtime.use(system)`：注册并调用 `init`；同一个对象重复注册是幂等的。
- `runtime.provide(name, service)` / `runtime.service(name)`：服务表，当前放了 `terrain`。
- `runtime.on / off / emit`：模块解耦用的事件；`terrain:change` 的载荷为 `{ total, plank, lotus }`。
- `runtime.update(dt)` / `runtime.render()`：逐帧调度入口。

> 当前只有 `terrain` 一个系统，刻意保持最小。新增天气、昼夜事件、任务触发器或小游戏时，优先写独立系统，不要把规则继续塞进 `app.js` 的 `tick`。

## 4. 通用地形层 API

```js
import { createTerrainLayer } from '../engine/terrain.js';

const layer = createTerrainLayer({
  cols: 87,
  rows: 7,
  originX: 36,
  originY: 216,
  tile: 24,
  types: {
    plank: { walkable: true, blocksBoats: true },
    lotus: { walkable: false, blocksBoats: true },
  },
  empty: null,
});
```

核心方法：

| 方法 | 行为 |
|---|---|
| `layer.cellOf(x, y)` | 世界像素坐标 → `{cx, cy, key}`；层外返回 `null`。 |
| `layer.inBounds(cx, cy)` | 整数格是否在边界内。 |
| `layer.at(cx, cy)` | 返回该格类型或 `empty`。 |
| `layer.set(cx, cy, type)` | 写入或替换类型；传入 `null / empty` 即移除。越界或未登记类型抛错。返回 `{changed, previous, value}`。 |
| `layer.remove(cx, cy)` | 等价于 `set(cx, cy, empty)`。 |
| `layer.entries()` | 返回所有非空格：`[{cx, cy, key, type}]`，顺序为写入顺序。 |
| `layer.count(type?)` | 指定类型计数；省略则返回总格数。 |
| `layer.clear()` | 清空；有内容时递增版本。 |
| `layer.serialize()` | 输出 `{ "cx,cy": "type" }` 纯对象。 |
| `layer.restore(data)` | 原子替换内容并过滤非法键、越界与未知类型；返回 `{loaded, changed}`。 |
| `layer.version` | 每次真实变化递增，供渲染缓存与寻路网格失效判断。 |

设计要点：

- 使用 `Map` 稀疏存储，空水面不占数据；地形层可以覆盖整张 2160×840 世界，也可以只做一个小场景。
- `set` 同值不会递增版本，避免无效重绘与无效寻路重建。
- 序列化顺序稳定；`restore` 不会因旧版本多出未知字段而抛错。
- 类型定义只是普通对象；「可行走」「挡船」是水市适配层自己解释的约定，不是引擎硬编码。

## 5. 水市河道规则

`src/game/terrain.js` 是引擎与水市之间的适配层。

### 5.1 坐标与类型

| 项 | 值 |
|---|---|
| 格宽 | 24 逻辑像素 |
| 原点 | `(36, 216)` |
| 列 × 行 | `87 × 7`（覆盖 x 36–2124，y 216–384） |
| 当前可营造行 | `0, 1, 5, 6`（北岸/南岸各两排浅水带） |
| 保留主航道 | `2, 3, 4` 行（y 264–336，河心） |
| 地形类型 | `plank`（木栈，可走、挡船）、`lotus`（莲田，不可走、挡船） |

**为什么保留主航道？** 水市的自动行船 `sailPath` 沿 y=300 的河道行进，码头、摊船与任务路线都依赖这条通道。把可营造区限制在两岸浅水带，可以从规则上避免玩家用一格莲田或断头栈道把整条河封死，也保证原有自动带路与主线任务始终可达。将来要做「跨河浮桥」时，应配套新的行船寻路或明确的开合规则，而不是简单放开河心格。

### 5.2 保护规则

`protectedReason(cx, cy)` 按顺序检查：

1. 不在 `BUILD_ROWS` 中 → 河心主航道。
2. 与任意渡口横向相距 ±38px → 留出靠岸水面（整列保护）。
3. 与两座桥横向相距 ±42px → 桥旁水面。
4. 与任意船（摊船、停船、游船）的矩形重叠：`x ± (w/2 + 16)`，`y ± 24` → 船边回转水面。
5. 与玩家当前停靠的空船重叠 → 让出船位。

拆除工具可以清掉存档里遗留的旧规则格子，不受保护规则阻拦；但以下操作会被拒绝并给出原因：

- 玩家正站在木栈上时拆除或改成不可走地形；
- 玩家站在任何自定义地形上时清空；
- 撤销会把玩家脚下的可走地形改成不可走/空时。

### 5.3 可走性、寻路与船行

接入点很少，均为单向修改：

| 文件 | 变化 |
|---|---|
| `world/spatial.js#canWalk` | 河道内 `y < 389` 时，`byBridge(x) || terrain.walkableAt(x, y)`；南岸最后一排留 4px 落脚容差。 |
| `world/spatial.js#clearKeel` | 船的落点若与地形矩形（±44 × ±12）重叠，返回不可停靠。 |
| `world/controller.js#targetAt` | 点击可走木栈不再被当成「点水面」，改走 `onFoot`。 |
| `world/controller.js#snapWalk` | 寻路网格带 `terrain.version`；版本变化时自动重建，无需各调用方手动清缓存。 |
| `world/controller.js#life` | 游船候选横向位置/航道若碰到地形，会掉头并选择无碰撞的 y 通道；建造模式期间 `life` 暂停。 |
| `world/regions.js#field` | 站在可走木栈上时区域名显示「潮间木栈」。 |

玩家可以从岸上点击相接的木栈走上去；一格木栈必须与岸或另一格木栈四向相连，才会进入可达的寻路连通块。

### 5.4 历史、存档与重置

- `beginStroke()` / `endStroke()` 把一次按下到抬起的拖动合并成一条历史；`paintTerrain(cx, cy, tool)` 在笔画内落笔。
- `undoTerrain()` 撤销上一笔；`clearTerrain()` 生成整层快照后清空，因此清空也能撤销。历史上限 60 笔，只在本次页面会话内保留。
- `endStroke`、`undoTerrain`、`clearTerrain` 会同步存档并 `save()`；`resetTerrain()` 由手记「重来」调用。
- 存档格式（`store.state.terrain`）：

```json
{
  "version": 1,
  "cells": { "36,0": "plank", "30,6": "lotus" }
}
```

- 启动时 `app.js#start` 在 `prepare()` 后调用 `hydrateTerrain()`；旧 v0.1 存档没有该字段时按空地形处理，不破坏原有字段。
- `hydrateTerrain()` 不直接写 `localStorage`，只有后续 `save()` 才落盘，避免刷新本身改变存档原文。

### 5.5 表现层

`world/terrain-view.js` 把地形格缓存为 `2160 × 168` 的离屏图层：

- `terrain.version` 不变时直接 blit 缓存；变化时整层重建。100 格规模下成本极低。
- 木栈按四邻是否为木栈决定描边、侧桩与栏杆；莲田按坐标哈希选 5 种花叶布局，保持确定性。
- `world()` 的合成顺序：原有水面/景图/码头/船/桥 → 地形缓存层 → 落笔涟漪与莲田微光 → 动态角色 → 悬停框与可落笔角标。
- 原有 `lightScene()` 在这之后统一做夜间调色，所以新地形自动获得昼夜光照。
- 营造模式下，可落笔格的四个角会画出浅金色角标；悬停格显示完整描边，不可落笔为红色，同格或空拆除提示为青色，可替换、拆除或新建为暖金色。

## 6. 扩展指南

### 6.1 新增一种地形

以「沙洲」为例：

1. 在 `src/game/terrain.js#TERRAIN_TYPES` 登记：

```js
sandbar: Object.freeze({
  id: 'sandbar',
  name: '沙洲',
  walkable: true,
  blocksBoats: true,
  hint: '新淤出的沙洲，可以走上去',
}),
```

2. 在 `src/game/terrain.js#protectedReason` 中决定它允许出现在哪些行/区域。
3. 在 `src/world/terrain-view.js#buildCache` 增加绘制分支；复杂地形可拆成独立 art 模块，保持纯绘制。
4. 在 `src/ui/icons.js#paintIcon` 增加图标分支；在 `index.html` 的 `.build-tools` 增加 `data-tool="sandbar"` 按钮；把 `sandbar` 加入 `src/ui/terrain.js#TOOLS`。
5. 若它改变行走或挡船行为，只需复用 `walkable` / `blocksBoats` 字段；`canWalk`、`clearKeel` 与 `life` 会自动读取。
6. 在 `tests/e2e.mjs` 增加放置、撤销、存档和可达性断言；`tests/engine.test.mjs` 的通用层测试不需要改。

### 6.2 新增一个运行时系统

```js
// src/game/weather.js（示例）
export function createWeatherSystem() {
  return {
    name: 'weather',
    init(engine) {
      this.terrain = engine.service('terrain');
    },
    update(dt) {
      // 推进雨滴、风向等轻量状态；不要在这里读 DOM 或直接调 UI。
    },
  };
}
```

在 `app.js` 里 `engine.use(createWeatherSystem())`。需要通知 UI 时用 `engine.emit('weather:change', payload)`，由 UI 模块订阅；不要在 `engine/` 内导入 `ui/` 或 `world/`。

### 6.3 新增一张可改地形的场景

直接用 `createTerrainLayer`，提供你自己的 `cols / rows / originX / originY / tile / types`：

```js
const plot = createTerrainLayer({ cols: 12, rows: 8, tile: 32, types: { soil: { walkable: true } } });
```

规则（谁能放、能否走、是否挡船）留在该场景的适配模块；渲染用独立缓存层读取 `plot.entries()` 与 `plot.version`。若该场景也复用 `world/controller.js` 的寻路网格，记得把 `plot.version` 纳入缓存失效条件，而不是复用全局 `terrain.version`。

## 7. 验证

```bash
npm test              # 60 个源码模块无环 + 7 项引擎单元测试
npm run test:e2e      # 自动构建 + preview + 真实 Chrome 回归
```

v0.2 当前真实浏览器回归共 **102 项**（桌面 1440×900 + 移动端 390×844）。其中地形相关覆盖：

- HUD 点击进入、`B` / `Esc` 键盘开关、营造模式隐藏普通 HUD；
- 拖动铺木栈按一笔记录、撤销整笔、选择莲田工具、铺 6 木栈 + 4 莲田；
- 渡口/船位与河心主航道的提示文案，点击受保护格数量不变；
- 清空后可撤销并恢复完全一致的存档；拆除后可撤销；
- 刷新后地形仍在、撤销栈清空、`localStorage` 故事字段与刷新前一致；
- 点击木栈后真实走上并显示区域名「潮间木栈」；
- 手记「怎么玩」中的入口与「重来」同时清空地形和故事；
- 移动端工具条无横向溢出、按钮触控高度 ≥ 38px、触屏点按可落笔并关闭。

## 8. 当前边界

- 目前只有木栈、莲田两种地形，且只能在两岸浅水带营造；没有跨河栈桥或水位模拟。
- 撤销历史只在当前页面会话内保留，刷新后清空；地形本身会持久化。
- 引擎只接管 `update` 调度与地形层；水市的渲染仍按 `world/renderer.js` 的显式顺序合成，没有引入 ECS 或通用场景图。
- 离线景图仍是 v0.1 的 5 张 PNG；地形是叠加的运行时图层，不会重写原始景图资源。
- 建筑/摆件放置、地形事件触发、可收获资源等后续玩法尚未实现；可分别作为新系统接入本运行时与地形层。
