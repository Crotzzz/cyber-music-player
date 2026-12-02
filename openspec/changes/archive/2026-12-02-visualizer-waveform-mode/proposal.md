# Proposal

## Why

当前音频律动只有像素柱状频谱一种表现形式。用户希望增加波形线形式，并能在前端自由选择使用哪种律动形式，以满足不同的视觉偏好。

## What Changes

- 新增波形线可视化：在波形模式下基于音频时域数据实时渲染像素点线波形，保留像素网格、拖尾与扫描线
- 新增可视化模式切换：在「音频律动」区域提供「频谱」「波形」分段切换按钮，当前模式明确标识，播放中切换立即生效
- 使用 `localStorage` 记住用户上次选择，刷新后保持；默认频谱模式

本变更仅扩展可视化表现形式与前端控件，无破坏性改动（无 **BREAKING** 项）。

## Capabilities

### New Capabilities

（无）

### Modified Capabilities

- `audio-visualization`：新增波形线可视化与可视化模式切换两项需求

## Impact

- 前端：`web/src/App.jsx`、`web/src/components/Visualizer.jsx`、`web/src/index.css`
- 新增 `web/src/hooks/useVisualizerMode.js` 管理模式状态与持久化
- 新增与扩展前端测试
- 不改后端、API、音频分析参数与既有降级逻辑
