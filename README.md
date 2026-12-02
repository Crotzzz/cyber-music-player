# Cyber Music Player

赛博朋克风格的本地音乐播放器：浏览本地曲库、搜索并下载 ccMixter 的 Creative Commons 音乐、播放时显示音频律动可视化。

## 界面预览

| 频谱模式 | 波形模式 |
|---|---|
| ![频谱模式](docs/screenshots/desktop-spectrum.png) | ![波形模式](docs/screenshots/desktop-waveform.png) |

<img src="docs/screenshots/mobile.png" alt="窄屏布局" width="420" />

## 环境要求

- Node.js 18+（推荐 20 及以上）

## 安装

```bash
npm install
```

## 启动开发环境

```bash
npm run dev
```

- 前端页面：http://localhost:5173
- 后端接口：http://localhost:3001

也可以分别启动：`npm run dev:server`、`npm run dev:web`。

## 添加音乐

- **手动放入**：把音频文件（MP3、FLAC、WAV 等）直接放入项目根目录的 `music/` 文件夹，刷新页面即可出现在曲库中。
- **在线搜索**：在页面的「在线搜索」区域输入关键词，从 ccMixter 搜索 Creative Commons 音乐，点击「下载」保存到 `music/`，随后自动出现在本地曲库。

## 音乐来源与授权

- 在线搜索来自 [ccMixter](https://ccmixter.org) 公共 API，无需 API key。
- 搜索结果会显示许可证（如 CC0、Attribution Noncommercial）。下载和使用时请遵守对应许可证的署名、非商业等要求。
- 本应用不抓取主流音乐平台的内容。

## 配置（可选）

复制 `.env.example` 为 `.env`，可自定义音乐存储目录：

```bash
# Windows PowerShell: Copy-Item .env.example .env
# Git Bash / macOS / Linux: cp .env.example .env
```

```ini
MUSIC_DIR=./music
```

## 测试

```bash
npm test
```

后端使用 Vitest + Supertest，前端使用 Vitest + Testing Library。
