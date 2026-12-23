# 回归验证记录

> **当前版本（v0.2 · 潮间营造）**：`npm test` 通过 60 个源码模块的依赖守卫与 7 项引擎单测；`npm run test:e2e` 为 **102 / 102 PASS**（桌面 1440×900 + 移动端 390×844，Node 22.23.2 / Vite 8.4.5 / playwright-core 1.66.1 / Chrome 159）。覆盖进入与键盘开关营造模式、拖动落笔、莲田工具、保护与主航道提示、清空/撤销、刷新持久化、木栈可走、手记重来清空与移动端工具条/触屏落笔。完整清单见 [ENGINE.md](ENGINE.md#7-验证)；每次运行的 `summary.json`、日志与 16 张截图写在 `tests/output/vite-preview/`。
>
> **历史基线说明（v0.1 与迁移阶段）**：本页以下 §1–§4 保留的是页脚加入前 / v0.1 时期的验证记录。其中的 54 个模块、71 项或 76 项断言、桌面 608×380 / 移动端 278×602 等数字均为当时状态，不代表 v0.2。当前结果请以本页顶部、[README](../README.md) 与 `npm run test:e2e` 的最新产物为准。

> **v0.1 历史补充**：新增底部作者版权栏后，舞台高度为页脚让位，画布逻辑尺寸更新为桌面 **635×380**、移动端 **297×602**，开始页改为覆盖舞台；当时的回归断言为 **76 项（76 / 76 PASS）**。

验证日期：2026-12-22（Asia/Shanghai）。原始参照页：`萤湾水市 (1).html`（SHA-256 `2F258DA452F7113030ED5105B0F963EAA85AE76CEC9DBB6F0E867E225A8984F7`，未改动）。

## 1. 结论

| 检查 | 结果 |
|---|---|
| `npm run check:cycles` | PASS：54 个源模块，0 循环依赖，全部本地导入可解析 |
| `npm run test:e2e` | **PASS：71 / 71** 断言，FAIL=0，耗时 19.6s |
| 页面运行时错误 | 0 pageerror，0 非 favicon HTTP 错误，0 请求失败，0 非预期 console.error |
| CSS / `<main>` 结构与原页 | 逐字符相同（CSS 25,600 字符；DOM 片段 12,686 字符） |
| 多视口布局几何 | 6 个视口全部匹配（仅河灯浮动动画造成 0.3–2.7px 的相位差） |
| 开始页（关闭 CSS 动画） | 桌面 MAE 0.015 / 移动端 0.032；通道差 >24 的像素占比 ≤ 0.002% |
| 其余 11 张流程截图 | 全部在动态容差内（见 §3.5） |

最终 Vite 构建与测试使用 Node v22.23.2、Vite 8.4.5、playwright-core 1.66.1、系统 Chrome 159（Windows 10 headless）。

## 2. 一键回归

```powershell
npm install
npm run check:cycles
npm run test:e2e
```

`tests/run-e2e.mjs` 会自行：构建 `dist/` → 在 127.0.0.1 的随机空闲端口启动 Vite preview → 用 `tests/e2e.mjs` 启动 headless Chrome 跑完整流程 → 关闭 preview。产物在 `tests/output/vite-preview/`：

- `summary.json`：71 条断言的证据、画布尺寸/亮度/像素哈希、localStorage 原文、截图元数据、诊断；
- `run.log`：逐步 PASS/FAIL 日志；
- 12 张 1440×900 / 390×844 截图。

覆盖路径：开始页就绪 → 点击开始 → 真实鼠标悬停/点击岚叔 → 对话 → Esc → `T` 切夜（检查时钟、亮度、存档） → `M` 手记 → 切“河道图” → Esc → 重开手记 → “带路”去芒婆婆 → 对话 → 翻椰饼小游戏（按绿色火候带像素位置，用真实空格键完成） → 奖励/HUD/贝币/存档 → 刷新页面 → 存档逐字符保持、HUD 仍是 1/3 与 39 贝币 → 重新开始；另在**全新的移动端 context**（390×844，`isMobile:true, hasTouch:true`）里重复开始/触屏点击/游戏画面/画布尺寸检查。

测试中只有 1 条来自测试脚本自身的 Chrome 提示（`getImageData` 建议 `willReadFrequently`），不属于应用错误。

## 3. 与原页的等价性证据

### 3.1 静态资源

- 原始 `<style>` 拆分为 `base.css`（原 3–57 行）、`overlays.css`（58–104 行）、`responsive.css`（105–127 行）、`start-screen.css`（128–255 行）；拼接后与原始 CSS **完全一致**。
- `index.html` 的 `<main>` 片段（含开始页 SVG、HUD、弹层骨架）与原页 **完全一致**；只新增了 favicon 与 module script 标签。
- 5 张 base64 景图解码为 `src/assets/layers/layer-0.png` … `layer-4.png`，尺寸正常（372,432 / 674,141 / 14,461 / 33,029 / 357,149 字节），由 Vite 带哈希输出。
- `tileset-meta.json` 的 RNG 种子与锚点数组原样保留。

### 3.2 运行时确定性

在同一时刻分别启动原页（内置静态服务）与 Vite build（preview），启动完成后读取：

| 值 | 原页 | Vite |
|---|---:|---:|
| 全局随机种子 | 102532755 | 102532755 |
| `lamps.length` | 180 | 180 |
| `fixed.length` | 35 | 35 |
| `boats.length` | 15 | 15 |

这验证了程序化北岸细节、南岸场景、固定道具及游船生成的 RNG 消费顺序与原页一致。页面画布逻辑尺寸同为桌面 608×380、移动端 278×602。

### 3.3 多视口布局一致性

用同一脚本在 6 个独立 context 中分别打开原页与 Vite build，量测开始页/游戏页关键元素的外接矩形与计算样式（`display/font-size/gap/grid-template-columns/...`，位置容差 1.2px）：

| 视口 | 画布逻辑尺寸 | `--k` | 差异 |
|---|---|---|---|
| 1440×900 桌面 | 608×380 | 1.2 | 仅 `.start-talisman` 的 y 相差 2.7px（浮动动画相位） |
| 1920×1080 桌面 | 676×380 | 1.4 | 一致 |
| 1024×768 笔电 | 526×395 | 0.8533 | 一致 |
| 844×390 横屏 | 785×363 | 0.76 | 一致 |
| 390×844 手机 | 278×602 | 0.76 | 仅 `.start-talisman` 的 y 相差 1.9px |
| 360×640 手机 | 339×602 | 0.76 | 仅 `.start-talisman` 的 y 相差 1.8px |

这里量测的是动画已稳定后的同一批选择器；`.start-talisman` 的 y 本身在持续浮动，不同次运行可能落在 0–4 个视口上出现 0.3–2.7px 的差值，属于预期。完整量测数据在 `docs/evidence/layout-parity-report.json`。

### 3.4 关闭动画后的开始页逐像素对比

通过测试侧 `addStyleTag` 暂停所有 CSS animation/transition，再对比开始页截图：

| 视口 | MAE（RGB 0–255） | 最大通道差 | 通道差 >24 的像素 |
|---|---:|---:|---:|
| 1440×900 | 0.0154 | 36 | 0.0011% |
| 390×844 | 0.0323 | 5 | 0% |

说明开始页的排版、SVG 河灯、装饰和字体渲染与原页一致；残差只来自半透明遮罩背后的实时画布动画与 `backdrop-filter` 模糊，以及未冻结时的 CSS 动画截取时刻（前一次同一脚本运行中桌面曾达到 MAE 0、最大通道差 0）。

### 3.5 流程截图动态对比

基线：原页独立运行 3 次；阈值来自原页自身多次运行波动（原页基线采集与阈值对比属于迁移过程中的内部验证材料，不随工程交付）。最终 Vite 截图与汇总数据保存在 `docs/evidence/`；运行 `npm run test:e2e` 可重新产出 `tests/output/vite-preview/`。

| 截图 | MAE | 通道差 >24 的像素占比 | 动态阈值内 |
|---|---:|---:|:---:|
| `start-1440.png` | 0.131 | 0.12% | PASS |
| `game-1440.png` | 0.247 | 0.47% | PASS |
| `dialog.png` | 0.579 | 0.74% | PASS |
| `game-night.png` | 0.100 | 0.18% | PASS |
| `book-quest.png` | 0.231 | 0.47% | PASS |
| `book-map.png` | 0.434 | 0.93% | PASS |
| `dialog-niangpopo.png` | 0.948 | 2.09% | PASS |
| `cake.png` | 1.052 | 2.34% | PASS |
| `cake-success.png` | 1.012 | 2.25% | PASS |
| `game-after-reload.png` | 0.155 | 0.39% | PASS |
| `game-390.png` | 2.874 | 3.84% | PASS |
| `start-390.png` | 0.434 | **1.02%** | 超出自动阈值 0.50%（仅河灯浮动/spark 相位；见 §3.4） |

`start-390.png` 的差异区域集中在开始页河灯、光晕与星点所在的上方圆形区域；标题、按钮、说明文字与布局逐像素一致（§3.4 已用冻结动画确认）。其余截图的非零差异同样来自水面、行人、走位时间差与河灯光照相位，不涉及静态美术或 UI。

## 4. 额外流程验证（超出 71 项自动断言）

以下路径用 Playwright 真实鼠标/键盘/触屏另外走通，无 pageerror 或 console.error：

- **南岸带路 + 潮鼓小游戏 + 扇舞演出**：手记 → 河道图 → 潮鼓台 → 自动抵达阿棠并对话 → 点击“跟阿棠学敲鼓” → 等示范结束 → 依序敲 [咚, 嗒, 叮, 嗒] → 获得鼓火、+3 贝币、`done=1/3`；再开南岸游笺 → 千瓣舞坪 → 绫沙对话 → “起舞 · 千瓣开” → `visits:["fan"]`，画面中扇舞演员开扇。
- **登船 / 巡游 / 渔人**：`E` 在椰香码头登船（“靠岸 · 椰香码头”，`#sail` 出现、`#south` 隐藏）→ `C` 开始/停止巡游并显示岚叔提示 → 手记地图点“鱼露埠” → 船只自动靠向渔人船并弹出尾生对话 → 接过小鱼干，`fish:true`。
- **花环支线**：在河道图点击花船位置 → 自动行船/登船到茉莉旁并对话 → “编一圈花环” → “白茉莉 · 给家人” → `flower:true, wish:"白茉莉"`，奖励对话正确。
- **归潮夜**：预置已完成三项材料的存档 → 手记带路到月栖婆婆 → “入夜 · 放归潮灯” → 进入 cinema 过场（河灯漂浮、`#wish` 字幕阶段变化）→ 8.8s 后自动结束并弹出结局对话，`end:true`，HUD 变为“归潮夜 ✓”。
- **完全重置**：手记“怎么玩”→“重来 ›”→“确定重新开始”→ 状态恢复初值、HUD `0 / 3`、36 贝币、16:20、玩家回到椰香码头。
- **声音**：`V` 切换“开启音乐和水声（V）”↔“关闭声音（V）”，两次切换无报错（headless 环境仅验证 UI 状态与 AudioContext 创建/恢复不抛错，不评估实际声卡输出）。
- **移动端摇杆**：390×844 的 `isMobile + hasTouch` context，在画布按住向左拖动时 `#joy` 显示并位移到 `translate(-26px, 0px)`，松开后隐藏，无报错。

## 5. 已知边界与说明

1. **时间敏感画面**：水面、灯火、行人、游船和开始页浮动动画持续变化，截图/画布哈希仅作“状态变化/非空/量级”判定，不能跨不同时刻逐字节比较。需要严格对比时，先冻结 CSS 动画或在同一 fake-clock 下对比（后者仍会因模块加载时刻造成几帧偏差）。
2. **Web Audio 实际听感**：代码与原页逐行等价（仅模块化与全局变量换为导入/状态字段），headless 下验证了开关、图标、标题与无异常；未在实体扬声器上做听觉验证。
3. **离线景图缓存**：`reuseLayers=true` 时使用 5 张 PNG；修改程序化场景绘制后请把它设为 `false`（`src/world/scenery.js`）重新生成，或同步替换离线景图与 `tileset-meta.json`。这是原页已有的快速路径，不是迁移额外限制。
4. **测试依赖本机 Chrome**：`npm run test:e2e` 默认使用 `C:\Program Files\Google\Chrome\Application\chrome.exe`；其他环境请设置 `CHROME_PATH` 或追加 `-- --chrome <路径>`。

## 6. 证据文件

- `docs/evidence/vite-preview-summary.json`：最终 71 项回归 summary。
- `docs/evidence/vite-preview-run.log`：最终回归逐步日志。
- `docs/evidence/vite-preview-compare.json`：动态阈值截图对比数据。
- `docs/evidence/layout-parity-report.json`：6 视口量测报告。
- `docs/evidence/frozen-start-metrics.json`：冻结动画开始页对比数据。
- `docs/screenshots/`：最终 Vite 版关键画面（桌面昼/夜/手记地图、移动端）。
