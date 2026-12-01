# Design

## Context

本项目为全新工程，无存量代码与既有约束。实现形态为**本地网页应用**：浏览器访问前端页面，本地 Node.js 服务提供 API 与音频文件，音乐统一存放在项目下的 `music/` 目录。动机与范围见 `proposal.md`，需求见各能力 spec。

约束：

- 运行环境为用户本机（Windows），不对外部用户开放，无账号体系
- 音乐只能来自用户手动放入 `music/` 或从 ccMixter 等 Creative Commons 授权来源合法下载
- ccMixter 公共 API 无需凭据，但依赖外部网络可用性
- 播放与可视化依赖浏览器能力：`HTMLAudioElement`、Web Audio API、Canvas

## Goals / Non-Goals

**Goals:**

- 打通"浏览曲库 → 搜索下载 → 播放 → 律动可视化"的完整链路
- 后端 API 边界清晰、职责单一，便于单独测试
- 手动放入与自动下载的音乐用同一套曲库逻辑管理，前端无感知
- 凭据、错误处理、文件写入等敏感操作集中放在后端

**Non-Goals:**

- 用户账号、多用户、权限体系
- 歌单/收藏、歌词、均衡器
- 主流音乐平台抓取、音乐转码
- 移动端专门适配、公网部署与 HTTPS
- 数据库与全文检索（曲库规模小，扫描目录足够）

## Decisions

### 1. 前端 SPA + 本地后端，而非纯前端应用

**决策**：前端用 React + Vite 构建 SPA；后端用 Node.js + Express 提供 API 与静态音频。

**理由**：下载需要写本地文件、扫描目录、隐藏 `client_id`，这些都只能在服务端安全完成。纯前端要么无法写任意目录，要么会把凭据打包进前端代码。

**替代方案**：Electron/Tauri 单应用——能实现同样功能，但打包调试成本高，与"本地网页"目标不符，故暂不采用。

### 2. 目录与模块划分

```
Music-demo/
├── server/                后端
│   ├── index.js           Express 入口、中间件、静态服务
│   ├── config.js          读取 .env 配置
│   ├── services/library.js    扫描 music/、解析元数据
│   ├── services/jamendo.js    Jamendo 搜索与下载
│   └── routes/            tracks / search / download 路由
├── music/                 音乐存储（唯一事实来源，不入库）
├── web/                   前端 React + Vite
│   └── src/
│       ├── components/    TrackList、SearchPanel、PlayerControls、Visualizer
│       ├── hooks/         useAudioPlayer、useVisualizer
│       └── styles/        赛博风主题
├── .env.example
└── package.json
```

前后端同仓库、各自独立依赖，通过根目录脚本并行启动开发服务。

### 3. 曲库以目录为准，元数据随读随解析

**决策**：不建数据库。每次请求曲库时扫描 `music/`，用 `music-metadata` 读取音频标签（标题、艺术家、时长）；标签缺失时以文件名去扩展名作为标题。

**理由**：曲库规模小，扫描成本可接受；目录即事实，手动放歌和下载的歌天然一致，无索引不同步问题。

**替代方案**：SQLite 索引——需要维护扫描/同步逻辑，v1 收益不足；若日后曲库规模显著增大再演进。

### 4. 后端代理 ccMixter 搜索与下载

**决策**：搜索与下载都经由后端：

- `GET /api/search?q=关键词` → 后端调用 ccMixter 公共 API，返回精简结果（id、标题、艺术家、许可证、下载地址）
- `POST /api/download`（携带曲目信息）→ 后端从 ccMixter 下载音频，写入 `music/`
- `GET /music/:file` → Express 静态服务提供音频文件

ccMixter 无需凭据；前端只访问本地后端，不直接请求第三方 API。搜索结果展示许可证信息，便于遵守 Creative Commons 署名要求。

### 5. 下载采用临时文件 + 重命名，并去重

**决策**：下载先写入 `music/<name>.part`，成功后再重命名为正式文件名；文件名由 `标题-艺术家` 规范化并附加 Jamendo 曲目 id 保证唯一，写入前检查是否已存在，存在则提示重复。

**理由**：满足 spec 中"下载失败不留损坏文件""重复下载去重"的要求；中断时最多残留 `.part` 文件，可安全清理。

### 6. 播放使用 HTMLAudioElement + Web Audio 分析节点

**决策**：用 `<audio>`/`Audio()` 播放，经 `createMediaElementSource` 接入 `AnalyserNode`，再连到 destination；AudioContext 在用户首次点击播放时创建（满足浏览器自动播放策略）。

**理由**：`<audio>` 自带的进度、时长、音量控制最省事，Web Audio 仅用于取频谱数据，职责分离。

**替代方案**：纯 Web Audio 播放——控制进度/时长要自己实现，收益小。

### 7. 可视化用 Canvas 2D + requestAnimationFrame

**决策**：`useVisualizer` 在每帧读取 `AnalyserNode.getByteFrequencyData`，用 Canvas 2D 绘制霓虹柱状频谱（可叠加波形），配色跟随赛博主题；暂停时停止绘制；环境不支持 Web Audio 时隐藏画布并保留播放。

### 8. 统一错误格式，上游异常可读提示

**决策**：所有 API 返回统一 `{ error: { code, message } }`；外部搜索/下载服务不可达或返回错误时，转化为可读提示返回前端，不暴露内部细节。

### 9. 前端状态保持轻量

**决策**：曲库、搜索、播放状态用 React Context + hooks 管理，不引入 Redux。播放器状态（当前曲目、是否播放、进度、音量）集中在 `useAudioPlayer`。

## Risks / Trade-offs

- **ccMixter 曲库以独立/CC 授权音乐为主、质量参差** → 在搜索区标注"来源：ccMixter · Creative Commons"，并展示许可证；把手动放入本地文件作为主要使用路径。
- **ccMixter 响应头携带完整结果的 `X-JSON`，可能超过 Node 默认 16KB 响应头上限** → npm 启动脚本使用 `--max-http-header-size=1048576`。
- **网络中断导致下载失败** → 临时文件 + 失败清理；v1 不做断点续传。
- **浏览器自动播放策略** → 首次播放必须由用户手势触发；页面加载时不自动播放。
- **损坏或异常音频文件导致元数据解析失败** → 单文件解析失败被捕获并跳过，不影响整个曲库。
- **Web Audio 分析能力不可用** → 按 spec 降级：隐藏可视化，播放照常。
- **本地音频与页面跨域问题** → 前端通过 Vite 代理或同源访问后端 `/music/`，避免 CORS 与 `createMediaElementSource` 静音问题。
- **版权** → 仅从 ccMixter 等 Creative Commons 授权来源下载，并在搜索结果展示许可证信息，不引入其他抓取渠道。

## Migration Plan

全新项目，无迁移需求。落地顺序：初始化根/前后端工程 → 配置 `.env` → 启动后端（扫描空目录）→ 接入前端 → 联调。回滚方式：移除新增目录与 `music/` 内容即可，无外部状态。

## Open Questions

- 可视化的具体形态（柱状频谱 / 波形 / 圆形雷达）可在实现时确定，不影响规格与任务拆分。
