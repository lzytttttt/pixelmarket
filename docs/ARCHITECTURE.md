# 架构说明

## 1. 设计目标

这次迁移不是把单文件“塞进 Vite”，而是保持原页像素、动画、时序与存档兼容的前提下，把系统拆成可独立理解和替换的模块：

1. **内容与逻辑分离**：对白、任务、小吃、船歌、愿望等集中在 `src/data/content.js` 与 `src/game/interactions.js`。
2. **绘制与规则分离**：`src/art/*` 只接收坐标与参数画像素；可行走区域、寻路、镜头、任务状态与 UI 不进入美术模块。
3. **单向依赖、无环**：`npm run check:cycles` 扫描全部本地导入，当前 60 个源模块，0 循环依赖。
4. **显式组合**：只有 `src/app.js` 负责按帧调度各系统，并在启动时安装跨层命令。
5. **可回归**：引擎核心由 `npm test` 的 7 项单测覆盖，所有浏览器行为由 `npm run test:e2e` 的 102 项断言检查。
6. **先加能力，再加内容**：v0.2 的微型运行时与通用地形层不绑定水市；新地形、新系统或新场景按 [ENGINE.md](ENGINE.md) 接入，不改写既有离线景图与主线数据。

## 2. 模块地图

| 层 | 模块 | 职责 |
|---|---|---|
| 入口 | `main.js`、`app.js` | 加载样式、调用 `bootstrap()`；安装命令端口、启动画面、帧循环与相机过场 |
| 核心 | `core/math.js`、`core/rng.js`、`core/clock.js` | 数学常量/函数；确定性随机数 `rng.seed`；实时 `t/dt/frameTime` |
| 引擎 | `engine/canvas.js`、`engine/viewport.js`、`engine/events.js`、`engine/runtime.js`、`engine/terrain.js` | 主 Canvas、当前绘制目标 `g`、`inSheet()`、画布自适应与 `viewport`；事件总线、系统/服务/逐帧调度；无 DOM 依赖的通用稀疏地形层 |
| 绘制原语 | `render/primitives.js`、`render/view-layer.js` | `sheet/stamp/r/poly/glow…` 像素原语；缓存图层视口 blit |
| 美术 | `art/palette.js`、`props.js`、`architecture.js`、`characters.js`、`boats.js`、`foliage.js`、`ornaments.js`、`south-bank.js` | 调色板与北岸/南岸像素美术，纯绘制函数，不读取 DOM 事件或存档 |
| 数据 | `data/world.js`、`data/content.js`、`data/tileset.js`、`assets/layers/*.png`、`data/tileset-meta.json` | 渡口与坐标、任务/对白/食物/愿望/船歌、离线景图资源与锚点 |
| 世界查询 | `world/registries.js`、`visibility.js`、`regions.js`、`spatial.js`、`timeline.js`、`scene-cache.js` | 可变场景注册表与图层画布；可见性、地区名、可行走几何；演出计时；一次性帧缓存与白鹭画法 |
| 场景表现 | `world/scenery.js`、`scenery-details.js`、`south-props.js`、`ambient.js`、`animated.js`、`renderer.js`、`camera.js`、`markers.js`、`terrain-view.js` | 场景装配、居民与水面、北岸静态细节、南岸道具、风动/雾气/飞鸟、地标演出、世界合成、镜头、提示标记；地形缓存图层、悬停框与可落笔角标 |
| 玩家控制 | `world/controller.js`、`world/spatial.js` | 自动寻路、登船/靠岸、输入目标、点击/键盘移动、巡游、环境生物更新与路点标记；地形可走性/船位/寻路网格版本失效/游船避让；高层动作经 `game/commands.js` 调用 |
| 光照 | `render/lighting.js` | 夜色调色、路灯光晕缓存、黄昏遮罩、萤火与河灯反光 |
| 玩法 | `game/state.js`、`session.js`、`commands.js`、`economy.js`、`performance.js`、`minigames.js`、`interactions.js`、`finale.js`、`terrain.js` | 存档、瞬时状态、命令端口、贝币、南岸演出、翻饼/潮鼓、对话与任务、归潮夜与结局；潮间营造的类型、保护规则、历史、存档与逐帧效果 |
| 输入 | `game/input.js` | 唯一把 DOM 指针/键盘/触摸事件翻译成玩法动作的地方；启动页钩子由 `app.js` 注入 |
| UI | `ui/dom.js`、`toast.js`、`hud.js`、`icons.js`、`pocket-landmarks.js`、`dialog.js`、`map.js`、`book.js`、`terrain.js` | DOM 查找、toast、HUD、手绘图标、手记/地图/对话弹层；营造工具条、视野按钮、悬停提示与指针适配 |
| 音频 | `audio/audio.js` | Web Audio 波形合成、环境水声、交互音效与音乐循环 |
| 样式 | `styles/base.css`、`overlays.css`、`responsive.css`、`start-screen.css`、`site-footer.css`、`terrain.css` | 前四段继承自原 `<style>`；`site-footer.css` 负责底部作者版权栏与舞台/页脚分区；`terrain.css` 负责营造工具条、按钮触控尺寸与移动端布局 |

## 3. 依赖方向

```mermaid
flowchart BT
  subgraph L0[基础]
    core[core/*]
    engine[engine/*]
    data[data/*]
    prim[render/primitives.js]
  end
  subgraph L1[共享世界内核]
    regs[world/registries.js + visibility / regions / spatial / timeline]
    art[art/*]
    viewlayer[render/view-layer.js]
  end
  subgraph L2[世界与表现]
    world[world/scenery / ambient / animated / renderer / camera / controller / markers]
    lighting[render/lighting.js]
  end
  subgraph L3[界面与音频]
    ui[ui/*]
    audio[audio/audio.js]
  end
  subgraph L4[玩法]
    game[game/state / session / interactions / minigames / finale / performance / economy / commands]
  end
  subgraph L5[组合与输入]
    input[game/input.js]
    app[app.js]
  end
  art --> core & engine & prim & regs
  world --> art & core & data & engine & prim & regs & viewlayer
  lighting --> world & art & prim & viewlayer
  ui --> world & core & data & engine & prim & regs
  audio --> ui & world & core
  game --> world & ui & audio & core & data
  input --> game & ui & world & audio
  app --> input & game & ui & world & audio & lighting
```

图上的箭头表示“依赖 / 导入”。需要特别说明的两点：

- `world/registries.js` 是被美术和世界系统共同写入的“场景布告板”（灯位、船、居民、摊位、5 张缓存图层）。它故意做成共享可变注册表，而不是塞进某个业务模块。
- `audio/audio.js` 依赖 `ui/icons.js` 与 `ui/toast.js`，只用于切换扬声器图标和播放失败提示；这条边不反向，也不形成环。

v0.2 的引擎相关依赖保持单向：`app.js` 创建 `createRuntime()` 并 `engine.provide('terrain', terrain)` / `engine.use(terrain)`；`world/spatial.js`、`world/controller.js`、`world/regions.js` 读取 `game/terrain.js` 的查询；`world/terrain-view.js` 与 `ui/terrain.js` 读取地形状态和版本；`game/terrain.js` 只依赖 `engine/terrain.js`、`core`、`data`、`world/registries.js`、`game/session.js` 与 `game/state.js`。`npm run check:cycles` 会持续检查这条链没有回头路。

### 跨层动作：命令端口

`game/commands.js` 只有三个回调：`talk`、`finishNight`、`dismiss`。`world/controller.js` 中需要触发对话或结局时只调用 `commands.talk(...)` 等；`app.js` 在启动时通过 `installCommands()` 注入真实实现。

这样 `controller` 不导入 `interactions`、`finale`、`book` 或 `dialog`，寻路与 UI/剧情可以独立替换和测试。新增跨层命令时，把默认空实现加到 `commands`，由 `app.js` 注入，不要在 `world/` 里直接 import `ui/` 或 `game/interactions.js`（`ui/toast.js` 和 `ui/dom.js` 这两个叶子工具除外）。

## 4. 状态所有权

| 状态 | 位置 | 说明 |
|---|---|---|
| 持久化存档 | `store.state` in `game/state.js` | 字段：`money, cake, flower, drum, end, fish, cat, dye, met, meals, wish, helped, visits, day, ride, terrain`；`save()` 写入 `localStorage['yingwan.market.story.1']`；`store.saved` 表示最近一次保存是否成功 |
| 地形存档 | `store.state.terrain` + `terrain` in `game/terrain.js` | `{ version: 1, cells: { "cx,cy": "plank" \| "lotus" } }`；运行时以 `game/terrain.js` 的稀疏层为准，历史栈不持久化 |
| 瞬时界面/控制状态 | `session` in `game/session.js` | `mode, cut, auto, nav, keys, pointer, joyX/joyY, focus, hover, mini, activeDialog, speaker, bookPage, dayLocked, terrainTool, terrainHover, terrainCamX, terrainPointer, toastEnd…`，刷新即清零 |
| 运行时 | `runtime` in `game/session.js` | `night, frame, skiff, emptySkiff, cached, started, startReady` |
| 引擎运行时 | `engine` in `app.js` | `createRuntime()` 实例：`systems`、服务 `terrain`、`terrain:change` 事件订阅；只在本次页面生命周期内存在 |
| 玩家 | `player` / `P` in `game/session.js` | 可变的玩家位置、朝向、乘船状态、步态相位等 |
| 场景注册表 | `world/registries.js` | `lamps, puffs, fixed, boats, people, locals, vendors, drift, pollen, flotsam, BG/FG/Docks/span/surface, shows, stages, kiteData…`；由 `scenery` 和美术函数写入，渲染、寻路、交互读取 |
| 随机序列 | `rng.seed` in `core/rng.js` | 全工程共享一个确定性 LCG；任何需要稳定重绘的函数都显式设置/恢复种子 |
| 时间 | `core/clock.js` | `t, dt, frameTime`；其余模块只读 |

`store.state` 在“重新开始”时会被整体替换为 `initial()`，因此所有消费者都通过 `store.state` 动态读取，不能解构缓存某个字段引用。

## 5. 一帧的生命周期

`app.js#tick(now)` 的顺序与原页一致：

1. `advanceClock()` 更新 `dt/t/frameTime`，随后 `engine.update(delta)` 按注册顺序更新系统（当前为 `terrain.update`，推进落笔涟漪寿命），`runtime.frame++`。
2. 根据 `session.mode` 分支：
   - 无弹层：正常情况下 `move(dt)` + 白天时钟推进；过场时 `session.cut += dt`，超过 8.8s 调 `finishNight()`；然后 `life(dt)` 更新行人/游船/NPC 帽檐等环境生命。
   - `cake`：推进指针并重画平底锅；`drum`：推进演示/判定节拍。
   - `terrain`：不推进 `move/life` 与白天时钟；由 `ui/terrain.js` 的指针适配落笔，`panTerrainCamera(dt)` 平移视野。
3. `celebrate` 累计；`runtime.night` 向目标值做指数趋近。
4. 过场时推移相机；营造模式调用 `panTerrainCamera(dt)`；否则 `camera()` 平滑跟随玩家。
5. `endFrame()`（过场字幕/影院类名）→ `music()` → `world()` → `lightScene()` → `sparkles()` → `floatWish()` → `drawMarkers()`。
6. 若 `now > session.toastEnd`，移除 toast 可见类；按 `nearestAction()` 刷新交互焦点与 HUD（12 帧节流）。
7. 预约下一帧 `requestAnimationFrame(tick)`。

`world()` 内部顺序：水面动态与空气粒子 → 北岸背景层 `BG` → 南岸前景层 `FG` → 水岸码头层 `Docks` → 夜间河灯 → 船（按 `y` 排序）→ 桥体层 `span` → 蒸汽 → `drawTerrainLayer()`（地形缓存层）→ `drawTerrainLife()`（落笔涟漪与莲田微光）→ `underActors()`（动态地标、水波、鱼、舞者等）→ `actors()`（人物/固定道具按深度排序）→ `overActors()`（飞鸟、舞坪扇光等）→ `drawTerrainCursor()`（悬停框与可落笔角标）。任何新的世界层都应明确它在这个顺序里的位置。

## 6. 渲染与离线图层

- 5 张 `src/assets/layers/layer-*.png` 来自原页 `tileset.images` 的 base64 解码；`data/tileset.js` 只负责把 PNG URL 与 `tileset-meta.json` 组合。
- `world/scenery.js#loadLayers()` 会并行图片解码后，把五个图层绘制到 `BG/FG/Docks/span/surface` 画布上；`runtime.cached = true` 时：
  - `drawScenery()` 使用 `tileset.landSeed` 恢复 `lamps/puffs/pollen` 锚点，不重新程序化绘制北岸背景；
  - `waterBase()` 使用 `tileset.waterSeed`，不重新绘制水面基底；
  - `patchSceneryArt()` 只按原始种子重绘两个更新过的南岸局部区域（磨坊栈桥与莲塘栈桥）并同步校正灯位。
- `southScene()` 每次仍按 `rng.seed=70321` 程序化重画到 `FG`，北岸的 `northChanges()` 与 `southProps()` 仍会跑，保证局部画面和 RNG 状态与原页一致。
- **修改场景绘制代码后**：把 `src/world/scenery.js` 的 `reuseLayers` 改为 `false` 就会在启动时从代码生成全部图层，不读取离线 PNG；确认效果后再考虑更新离线景图。离线景图是缓存优化，不是唯一事实源。
- **地形是叠加的运行时图层**：`world/terrain-view.js` 把 `terrain.entries()` 按 `terrain.version` 缓存在 `2160 × 168` 的离屏画布上；它不修改 5 张离线景图，也不参与 `drawScenery()` 的 RNG 消费。地形版本变化时只重建自己的小图层。
- 画布不随窗口直接缩放位图，而是 `resize()` 按 `#stage`（页脚之外的游戏舞台）的宽高重新计算逻辑分辨率 `viewport.W/H`，CSS 再将画布拉伸到舞台；`--k` 驱动 HTML HUD 的等比字号/间距。开始页是舞台内的绝对定位覆盖层，因此常驻页脚在开始页与游戏中都可见且不遮挡玩法。

## 7. 确定性约定

- 整个工程只有一个随机源 `core/rng.js#rng.seed`；禁止使用 `Math.random()` 生成会影响画面或玩法的数据（只有 Web Audio 水声噪声是实时音频噪声，可接受）。
- 场景、图标、精灵缓存必须遵循“保存种子 → 设置自己的种子 → 绘制 → 恢复种子”的模式（参考 `sceneryFrame()`、`patchSceneryArt()`、`paintIcon()`）。
- 修改 `drawScenery()` 中 RNG 的消费顺序会改变所有依赖该序列的细节（例如固定道具枝叶、船位）。这是保持像素复刻最容易踩的坑，改动后请用 `npm run test:e2e` 并至少人工核对一张南岸与北岸截图。
- 原生 `tileset.images` 文件不参与随机序列；只替换 PNG 不会影响锚点，除非同时修改 `tileset-meta.json`。

## 8. 常见扩展步骤

### 8.1 新增/修改任务内容

1. 在 `game/state.js#initial()` 增加持久化布尔或计数，并在 `progress()` / `questIDs` / `taskName` 中登记需要进入归潮灯流程的部分。
2. 在 `data/content.js` 中加任务文案；`game/interactions.js#talk()` 增加对应 NPC 分支和奖励。
3. 若需要在手记里显示入口，修改 `ui/book.js#openBook()` 的 `row(...)` 列表；若要显示任务标记，`world/markers.js` 会按 `questIDs` 与 `state` 自动判断。
4. 需要新图标时在 `ui/icons.js#paintIcon()` 增加一个 `else if (id === '...')` 绘制分支。

### 8.2 新增 NPC / 摊位

- 位置与对白底板：`world/scenery.js#population()` 中调用 `resident()` / `vendor()`；岸上摊位数据在 `market` 数组（同文件）。
- 交互分支：`game/interactions.js#talk()` 的 `switch (o.id)`；若出售小吃，在 `data/content.js#foods` 加一行即可被 `eat()` 和手记“风味册”自动识别（`get(id)` 会查 `locals/vendors`，所以 `id` 要与摊位 ID 一致）。
- 行人/对话文字可放 `data/content.js#chatter`；`resident()` 的简介目前直接写在 `population()` 中，可按需要搬进 `data/content.js`。

### 8.3 新增小游戏

1. 新建 `src/game/<name>.js`，导出 `open<Name>Game()`、`draw<Name>()`、`<name>Tick(dt)` 等小函数；UI 用 `ui/dialog.js#modal()` 创建，把当前小游戏数据放进 `session.mini`（不要另开全局变量）。
2. `game/input.js` 的 keydown 分支转发按键；`app.js#tick()` 在 `!session.mode` 的分支外加入 `session.mode === '<name>'`。
3. 奖励通过 `game/economy.js#coin()` 与 `store.state` 修改；用 `say()` 或 `openBook()` 返回后续剧情。

### 8.4 新增南岸演出

1. `data/content.js#tours` 增加一项 `[id, 地点名, 提示, 按钮, 完成语, 图标]`。
2. `game/performance.js#perform()`（或新建表演模块）播放声音、更新 `store.state.visits` 并触发 `shows[id] = t`。
3. 在 `world/animated.js` 或 `ambient.js` 里根据 `age(id)` 画动画；`age()` 来自 `world/timeline.js`，它只依赖 `shows` 注册表与时钟，不会反向依赖表现层。
4. 手记地图页的图章由 `ui/map.js#southMap()` 按 `tours` 顺序绘制（x 坐标表与原页一致）；`ui/pocket-landmarks.js` 增加微型图标。
5. 若演出涉及传送/自动走位，在 `world/controller.js` 里新增一个路径入口，或在 `perform()` 中调用现有 `onFoot()`（`controller` 不知道演出模块，仍然单向）。

### 8.5 新增手记页签

- 在 `ui/book.js#openBook(which)` 增加 `which` 分支与底部 tab 标签数组；样式都已在 `overlays.css` 中，新页签沿用 `.tab/.row/.grid` 即可。
- 需要地图/小画布时参考 `ui/map.js#drawMap()`：通过 `inSheet(el, ...)` 把像素原语重定向到该 canvas，画完恢复。

### 8.6 新增地形类型或改变营造规则

1. 在 `game/terrain.js#TERRAIN_TYPES` 登记新类型（`id`、`name`、`walkable`、`blocksBoats`、`hint`），并决定它在 `protectedReason()` 里允许出现的行与区域。
2. 在 `world/terrain-view.js#buildCache` 增加绘制分支；在 `ui/icons.js#paintIcon` 增加图标；在 `index.html` 的 `.build-tools` 与 `ui/terrain.js#TOOLS` 加入工具入口。
3. `world/spatial.js#canWalk` / `clearKeel` 与 `world/controller.js#life` 会自动读取 `walkable` / `blocksBoats`；若引入新的通行语义，再改对应查询并扩充单测/e2e。
4. 完整步骤与设计边界见 [ENGINE.md](ENGINE.md)。

### 8.7 新增引擎系统

1. 新建纯状态/逻辑模块，导出带 `init(engine)`、`update(dt)`（可选 `render()`）的系统对象，不导入 `ui/` 或 `world/`。
2. 在 `app.js` 的 `engine.use(system)` 注册；需要共享状态时用 `engine.provide()` / `engine.service()`，需要通知界面时用 `engine.emit()` 并让 UI 订阅。
3. 若系统改变可行走区域或船行碰撞，沿用 `terrain.version` 或自己的版本号，确保 `world/controller.js#snapWalk` 的网格失效，并补充真实浏览器回归。

## 9. 架构守卫

```bash
npm run check:cycles
# PASS: 60 source modules, no circular dependencies, all local imports resolve.
npm test
# 同时运行依赖守卫与 7 项引擎单元测试
```

`tests/check-cycles.mjs` 是零依赖的 Tarjan SCC 扫描，同时检查相对导入目标是否存在。CI 或提交前建议先跑它，再跑 `npm run test:e2e`。

约定速记：

- 不在 `art/*`、`data/*` 中导入 `ui/*` 或游戏流程；
- `world/` 调用剧情/对话时走 `game/commands.js`；不在 `world/controller.js` 中直接 import `finale/interactions/book`；
- 引擎核心 `engine/events.js`、`runtime.js`、`terrain.js` 不导入 DOM、Canvas 或游戏模块；水市专属规则只放在 `game/terrain.js`；
- 地形绘制/寻路缓存以 `terrain.version` 为失效依据，不手动清空全局缓存；新增地形类型必须同时更新规则、绘制、图标与工具入口；
- 需要共享的“纯坐标/纯查询”放进 `world/spatial.js / regions.js / visibility.js / timeline.js`，不要留在 `controller.js` 或 `scenery.js`；
- 新的共享特效若同时被多个表现层使用，放在 `world/scene-cache.js` 或独立叶子模块，避免 `animated ↔ scenery-details` 互相导入；
- 修改完运行 `npm run check:cycles` 与 `npm run test:e2e`。
