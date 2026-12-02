# Proposal

## Why

当前界面的视觉仍是通用赛博风：圆角玻璃面板、模糊光晕、紫色辅助色，标题声明的 `Orbitron` 字体从未加载，全局没有任何关键帧动画，可视化也只是平滑发光柱。用户希望界面更酷炫，明确要求像素赛博朋克基调、青/品红/黄三色高对比，并重点改造全局主题与可视化动画。

## What Changes

- 建立像素赛博设计 token：青 `#00f0ff`、品红 `#ff2bd6`、黄 `#ffe600`，零圆角、2px 像素边框、阶梯硬阴影
- 引入本地像素字体 `@fontsource/silkscreen`（拉丁标题/按钮）与 `@fontsource/vt323`（数字/终端信息），中文回退系统字体
- 全局加入像素网格、CRT 扫描线与暗角、8-bit 像素角标
- 按钮、输入框、列表项、进度条改为像素化交互样式
- 可视化改为低分辨率像素柱状频谱：32 根柱、青/品红/黄频段配色、像素网格、拖尾与峰值帽
- 增加低频标题 glitch、按钮阶梯位移等动效，并支持 `prefers-reduced-motion`
- 新增装饰元素可访问性约束与可视化渲染性能约束

本变更仅涉及前端视觉与 Canvas 绘制，无破坏性变更（无 **BREAKING** 项）。

## Capabilities

### New Capabilities

（无）

### Modified Capabilities

- `cyber-interface`：视觉主题改为像素赛博朋克，交互动效补充像素化反馈与减少动态效果支持，新增装饰元素可访问性要求
- `audio-visualization`：实时频谱渲染改为像素化样式，新增渲染性能约束

## Impact

- 前端样式文件：`web/src/styles/theme.css`、`web/src/index.css`
- 前端绘制逻辑：`web/src/components/Visualizer.jsx`
- 新增前端依赖：`@fontsource/silkscreen`、`@fontsource/vt323`（本地打包，无运行时网络请求）
- 不改后端、API、组件文案与按钮可访问名
- 不新增功能，不重排现有三行布局
