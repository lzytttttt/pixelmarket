<div align="center">

# 萤湾水市 · 归潮夜

**一盏灯，照见归途；一条河，载得动整座水市的烟火气。**

[![版本](https://img.shields.io/badge/版本-v0.2-53b8a5?style=flat-square)](#v02潮间营造)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Canvas 2D](https://img.shields.io/badge/Canvas-2D-278f88?style=flat-square)](#故事是怎样搭起来的)
[![在线游玩](https://img.shields.io/badge/在线游玩-GitHub%20Pages-2ea44f?style=flat-square&logo=github)](https://lzytttttt.github.io/pixelmarket/)

[在线逛市](https://lzytttttt.github.io/pixelmarket/) · [问题反馈](https://github.com/lzytttttt/pixelmarket/issues) · [架构说明](docs/ARCHITECTURE.md) · [引擎与地形说明](docs/ENGINE.md)

<img src="docs/screenshots/start-1440.png" alt="萤湾水市开始页：灯笼、河灯与《归潮夜》题字" width="920">

</div>

---

## 潮水把灯火送回湾里

你有没有想过，推开一扇木窗，外面就是一整条会呼吸的河？

**萤湾水市**是一座用 Canvas 2D 一笔一像素搭起来的临水小集。北岸的招幌在风里晃，摊上的椰饼正冒着热气；南岸的水车、舞坪、白鹭与莲塘各有各的脾气。天光一寸寸暗下去，河灯亮起来，萤火虫从老树上飞下来——这时你才明白，大家说的 **「归潮夜」** 是什么意思。

没有下载包，没有登录页，也没有催你点掉的弹窗。找张椅子坐下，让浏览器替你推开那扇窗：

> **在线逛市：** <https://lzytttttt.github.io/pixelmarket/>

> 潮水把灯火送回湾里，归潮夜便到了。逛一逛临水小集，收齐三样风物，去萤树下放一盏灯。

> **v0.2 · 潮间营造：** 按 `B` 展开营造图，在两岸浅水带亲手铺木栈、种莲田。木栈真的能走上去，刷新后新景仍在；河心主航道留给来往的船。

## 这座水市，藏着什么？

<img src="docs/screenshots/game-1440.png" alt="午后四时的萤湾水市：北岸店铺、码头与小船" width="920">

- **亲手改写河岸。** 0.2 新增「潮间营造」：在两岸浅水带拖动铺木栈、点种莲田、拆除，支持撤销、清空、平移视野；木栈接入可行走区域，渡口、桥、船位和河心主航道受保护。
- **为下一段故事准备的轻量引擎。** 无第三方运行时依赖的微型 `runtime`、稀疏地形层与游戏适配层，把「数据 / 规则 / 表现 / 界面」分开；新增地形或系统不必再改整座水市。
- **一条停不下来的河。** 2160×840 的手绘像素世界里，水波、游船、行人、飞鸟、炊烟与光影都在呼吸；时间会从 16:20 一路走到暮色四合，再走进满河灯影。
- **逛得到，也聊得来。** 点击地面或按住方向键就能走，不想认路就点手记里的地标自动寻路。去椰香码头登上绿旗小船，顺着水声听风巡游；靠到渔人船边，还会有意外的招待。
- **一张椰饼、一段鼓点、一圈花环。** 帮芒婆婆翻一张外脆里软的椰云小饼，跟阿棠学一段潮鼓，再去花船挑一朵想做愿望的花。三样风物凑齐，月栖婆婆会在萤树下等你，把这一夜点亮。
- **南岸五场小演出。** 青瀑水碓开闸放水，金翎船坞为长舟点睛，千瓣舞坪迎潮起舞，白螺塔院摇响双铃，眠月莲塘等月色唤醒巨莲。五处都去了，手记里的南岸地图才算盖满印章。
- **六种小吃与一本手记。** 竹筒冰茶、炭烤河虾、蜜心榴莲、酸香船面、芒果糯米……边走边吃；任务、地图、风味与见闻，都收进那本随身的 **水市手记**。
- **一座会唱歌的像素小镇。** 水声、鼓点、涟漪与虫鸣由 Web Audio 实时合成，没有一长串音频文件要等，却能在你登上小船、敲下潮鼓、点亮河灯时，恰好响那一声。
- **电脑能逛，手机也能逛。** 桌面端用键盘漫步，移动端长按拖动虚拟摇杆；画布会跟着舞台尺寸重算像素密度，窄屏里也把版式收得妥妥帖帖。
- **每一次回来，灯火都还在。** 足迹、贝币、见闻、昼夜与结局自动存进本机 `localStorage`；想从头再逛一遍，也可以在手记里郑重地按下「重来」。

<div align="center">
<img src="docs/screenshots/game-night.png" alt="入夜后的水市与萤火河灯" width="920">
<br>
<sub>天一黑，整条河都成了灯的倒影。</sub>
</div>

## 一分钟上手

| 想做什么 | 键盘 | 鼠标 / 触屏 |
|---|---|---|
| 漫步水市 | `W A S D` 或方向键，按住 `Shift` 小跑 | 点地面，或按住拖动虚拟摇杆 |
| 交谈、互动、登船 | `E` / 空格 / `Enter` | 点人物、地点或底部动作按钮 |
| 翻看手记与地图 | `M` | 右上角手记按钮 |
| 打开南岸游笺 | `N` | 右下角「南岸游笺」 |
| 切换昼夜 | `T` | 点左上角地点与时间牌 |
| 听风巡游 | `C` | 上船后的巡游按钮 |
| 潮间营造 | `B` 进入 / 完成；`1` 木栈、`2` 莲田、`3` 拆除；`Z` 撤销；`A` / `D` 或方向键平移 | 左上角「潮间营造」；点按或拖动河面落笔；`◀ 西` / `东 ▶` 平移 |
| 开关声音 / 全屏 | `V` / `F` | 右上角声音、全屏按钮 |
| 关闭手记或对话 | `Esc` | 点弹层外的夜色 |

> 不知道下一步往哪走？按 `M` 翻开手记，任务页签会记着还差哪一样风物，河道图里的地标可以直接点着去。

## 快速开始

需要 **Node.js 20.19+ 或 22.12+**（Vite 8 的要求；本项目在 Node 22.23 上验证）。

```bash
npm install
npm run dev       # 点亮本地灯火 → http://127.0.0.1:5173/
npm run build     # 把整座水市装进 dist/
npm run preview   # 先看打包后的成品 → http://127.0.0.1:4173/
npm test          # 模块依赖守卫 + 7 项引擎单元测试
```

### 跑一遍完整回归

```bash
npm run check:cycles   # 60 个源码模块：0 循环依赖，本地导入全部可解析
npm run test:e2e       # 自动构建 + 启动 preview + 真实 Chrome 回归（102 项断言）
```

`npm run test:e2e` 会在独立的浏览器上下文里从开始页一路玩到夜晚，覆盖桌面 1440×900 与移动端 390×844，检查：

- 开始页、HUD、对话、手记、翻椰饼小游戏、刷新后存档恢复与画布渲染；
- **102 项真实浏览器断言**：除原有 76 项水市流程外，新增潮间营造的进入 / 拖动落笔 / 撤销 / 清空 / 保护提示 / 刷新持久化 / 木栈可走 / 重置，以及移动端工具条与触屏落笔；
- **原有页面断言保持通过**：含页脚版权、作者姓名、邮箱链接、GitHub 主页链接、页面贴底且不遮挡舞台；
- 0 个页面脚本错误、0 个非预期 `console.error`、0 个非 favicon 请求失败。

测试需要本机安装 Chrome。默认读取 `C:\Program Files\Google\Chrome\Application\chrome.exe`，也可以用 `CHROME_PATH` 环境变量或 `-- --chrome <路径>` 指定；运行截图、日志和 `summary.json` 会写到 `tests/output/vite-preview/`。

## 故事是怎样搭起来的

**Vite 8 + 原生 ES Modules + Canvas 2D + Web Audio + 自研轻量引擎**，没有 UI 框架，运行时零第三方依赖，却把一座城拆成了 60 个彼此清楚、互不绕圈的小模块。

```text
.
├── index.html                  # 页面骨架与常驻版权页脚
├── src/
│   ├── main.js                 # 入口：加载样式，点亮 bootstrap()
│   ├── app.js                  # 组合根：安装命令、启动、每帧调度
│   ├── core/                   # 数学、确定性随机数、时钟
│   ├── engine/                 # 主画布/视口、微型 runtime、事件总线、通用稀疏地形层
│   ├── render/                 # 像素绘制原语、图层合成、光照
│   ├── art/                    # 调色板、建筑、人物、船与南岸美术
│   ├── data/                   # 世界坐标、对白、任务、小吃与船歌
│   ├── world/                  # 场景、寻路、镜头、居民、演出、水面与地形表现层
│   ├── game/                   # 存档、交互、小游戏、归潮夜、输入与潮间营造规则
│   ├── ui/                     # HUD、对话、手记、地图、营造工具条与 toast
│   ├── audio/                  # 程序化 Web Audio 水声、鼓声与曲子
│   ├── assets/layers/          # 5 张离线景图 PNG
│   └── styles/                 # 基础、弹层、响应式、开始页、页脚、营造六份样式
├── tests/                      # 循环依赖守卫 + 引擎单元测试 + Playwright 真实浏览器回归
├── docs/                       # 架构说明、引擎扩展指南、验证记录与页面截图
├── .github/workflows/deploy.yml  # 推上 main 自动发布 GitHub Pages
├── vite.config.js              # base: './'，适配任意子路径静态托管
└── 萤湾水市 (1).html            # 最初的那个单文件版本，留作对照，不参与构建
```

几条让这座城不至于变成一团乱麻的小规矩：

1. **美术只负责好看。** `art/*` 接收坐标和参数画画，不读存档、不插手剧情；对白与任务住在 `data/content.js` 和 `game/interactions.js`。
2. **控制器不直接喊话。** 寻路与移动在 `world/controller.js`，需要对话、放灯或结局时，走 `game/commands.js` 的命令端口，由 `app.js` 在开机时把真实动作接上，避免模块彼此缠成死结。
3. **舞台有舞台的尺寸。** 页脚出现后，`engine/viewport.js` 用 `#stage` 的宽高来算画布逻辑分辨率与 `--k`，让画布、HUD 与页脚各安其位；开始页也改成舞台内覆盖，不再遮住底部署名。
4. **想改哪里，地图在这里。** 改剧情找 `content.js` / `interactions.js`，改摊位与 NPC 找 `world/scenery.js`，改画风找 `art/*`，改样式找 `styles/*`，加地形或新系统先读 [docs/ENGINE.md](docs/ENGINE.md)。更细的依赖图与扩展步骤在 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。

## 发布到 GitHub Pages

仓库已经配好 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)：推送到 `main` 分支（或手动触发 workflow）后，GitHub Actions 会依次安装依赖、运行模块依赖检查与引擎单测、执行 `npm run build`，再把 `dist/` 发布到 GitHub Pages。

- **线上地址：** <https://lzytttttt.github.io/pixelmarket/>
- **仓库地址：** <https://github.com/lzytttttt/pixelmarket>
- `vite.config.js` 使用相对路径 `base: './'`，因此无论挂在 `/pixelmarket/` 子路径还是别的静态空间，资源都能找得到路。
- Pages 的发布源为 **GitHub Actions**；在仓库的 `Settings → Pages` 里可以查看部署状态与访问地址。

## v0.2：潮间营造

这是萤湾水市在「能逛、能玩」之后，第一次拥有可以改写世界的底层能力（`package.json` 记为 `0.2.0`）：

- **轻量游戏引擎**：新增 `engine/runtime.js`、`engine/events.js`、`engine/terrain.js` 与对应单测；运行时负责系统注册、逐帧更新、服务表与事件，不依赖 DOM；
- **通用地形层**：稀疏整数格 + 类型校验 + 稳定序列化 + 版本号；可供后续场景或玩法复用；
- **潮间营造**：`B` 或左上角入口进入，木栈 / 莲田 / 拆除三种工具，支持拖动落笔、悬停原因提示、撤销、清空、平移视野与移动端网格工具条；
- **地形真正参与玩法**：木栈接入 `canWalk` / 寻路 / 船位避让 / 区域名；莲田与木栈挡船，游船会绕行；河心主航道与渡口、桥、船位受保护；
- **持久化与重置**：地形随原故事存档写入 `store.state.terrain`，刷新后恢复；手记「重来」会同时清空地形；旧 v0.1 存档可无痛读取；
- **验证**：`npm test` 覆盖 60 个源码模块依赖守卫与 7 项引擎单测；`npm run test:e2e` 扩展为 **102 / 102 全部通过**（桌面 + 移动端）。

<div align="center">
<img src="docs/screenshots/terrain-build.png" alt="潮间营造：北岸木栈、南岸莲田与底部营造工具条" width="920">
<br>
<sub>在两岸浅水带落笔：金色角标是可营造格，木栈能走上去，河心留给船。</sub>
</div>

## v0.1：第一盏灯

这是萤湾水市第一次以 **v0.1** 的版本号正式靠岸（`package.json` 中记为 `0.1.0`，Git 标签为 `v0.1`）：

- 完整保留原页的开始页、2160×840 水市、昼夜与灯光、归潮夜、六种小吃、手记、南岸演出、存档与程序化音频；
- 完成 Vite 模块化迁移，打包产物可部署到任意静态托管；
- 页面底部新增常驻作者版权栏，写明作者 **无极Ayaya**、邮箱 **lzytttttt@gmail.com**、版本号与 **GitHub 个人主页**；
- 同步调整舞台高度、开始页覆盖范围与画布自适应，保证页脚不会挡住 HUD 或小游戏；
- 重写 README，刷新桌面与移动端页面截图，新增 GitHub Actions 自动发布 Pages；
- 回归测试更新为 **76 / 76 全部通过**（当时结果）。

更早的迁移对照数据（页脚加入前）作为历史记录保存在 [docs/VERIFICATION.md](docs/VERIFICATION.md)；v0.2 的当前验证结果以本 README 与 `npm run test:e2e` 的产物为准。

## 作者与版权

<div align="center">

**© 2026 无极Ayaya · 保留所有权利**

作者：**无极Ayaya**  
邮箱：[lzytttttt@gmail.com](mailto:lzytttttt@gmail.com)  
个人主页：[github.com/lzytttttt](https://github.com/lzytttttt)

</div>

---

潮水每天都会退去，但萤湾的灯会记得每一位来过的人。  
如果这座小水市让你想起某个夏夜，欢迎点亮一颗 Star，或者在萤树下留一句愿望。

**— 无极Ayaya**
