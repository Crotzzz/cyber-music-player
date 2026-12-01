# Proposal

## Why

用户想要一个属于自己的音乐播放器：赛博朋克风格的界面、播放时带音频律动可视化、曲库由后台统一管理（既支持手动放入文件，也支持在线搜索下载）。市面上的播放器无法同时满足"个性化视觉体验"和"自有、合法的曲库管理"这两点，因此需要从零构建一个本地网页应用。

## What Changes

- 新增一个本地网页音乐播放器：前端赛博风界面 + 本地后端服务
- 新增本地曲库：扫描 `music/` 存储目录，识别手动放入的音频文件并展示曲目信息
- 新增在线搜索与下载：通过 ccMixter Creative Commons 音乐 API 按关键词搜索，并将音频下载到 `music/`
- 新增播放控制：播放/暂停、上一首/下一首、进度拖拽、音量调节
- 新增音频律动可视化：播放时基于 Web Audio API 实时渲染频谱/波形
- 新增赛博朋克视觉风格：深色背景、霓虹高亮、网格与光效

本变更为全新工程，不涉及对现有系统的破坏性改动（无 **BREAKING** 项）。

## Capabilities

### New Capabilities

- `music-library`: 本地音乐曲库的发现与管理，包括扫描存储目录、读取与展示曲目信息、识别手动放入的文件
- `online-music-search`: 通过 ccMixter API 搜索 Creative Commons 授权音乐并下载到本地存储
- `audio-playback`: 音频播放控制，包括播放/暂停、切歌、进度与音量
- `audio-visualization`: 播放过程中的实时频谱/波形渲染
- `cyber-interface`: 赛博朋克风格的界面布局与视觉主题

### Modified Capabilities

（无：本项目尚无既有能力）

## Impact

- 新增前端工程（React + Vite）与后端服务（Node.js + Express）
- 外部依赖：ccMixter 公共 API（无需凭据，音乐为 Creative Commons 授权）
- 本地文件存储：`music/` 音乐目录与曲目元数据文件
- 浏览器能力依赖：Web Audio API、Canvas
- 无存量代码受影响（项目为全新工程）
