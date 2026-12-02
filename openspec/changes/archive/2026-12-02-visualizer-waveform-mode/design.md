# Design

## Context

现有可视化见 `openspec/specs/audio-visualization/spec.md` 与 `web/src/components/Visualizer.jsx`：仅在播放时以 32 根像素柱绘制频谱，`useVisualizer` 提供 `AnalyserNode`（`fftSize = 1024`）。界面由 `App.jsx` 组织，样式在 `index.css`。

## Goals / Non-Goals

**Goals:**

- 增加像素点线波形，与现有像素赛博风格统一
- 提供清晰、可访问的模式切换控件
- 记住用户选择，切换即时生效
- 保持暂停静止、不支持时降级等既有行为

**Non-Goals:**

- 不增加第三种可视化或自定义颜色
- 不调整音频分析参数（`fftSize`、`smoothingTimeConstant`）
- 不改后端与布局结构

## Decisions

### 1. 模式状态由 App 持有，抽成 useVisualizerMode hook

**决策**：新增 `useVisualizerMode`，内部管理 `spectrum | wave` 状态与 `localStorage` 读写；`App` 使用 hook，并把 `mode` 传给 `Visualizer`。

**理由**：模式是界面级状态，需要与标题区的切换控件共享；抽成 hook 便于独立测试持久化与非法值回退。

### 2. 分段按钮 + aria-pressed

**决策**：在「音频律动」标题右侧渲染两个按钮，容器 `role="group"` 与 `aria-label="律动形式"`，按钮用 `aria-pressed` 标识选中状态。

**理由**：两个固定选项用分段按钮最直观；`aria-pressed` 能被辅助技术与测试直接读取。

### 3. 像素点线波形

**决策**：波形模式读取 `getByteTimeDomainData`，横向每 1px 取一个采样点，施加 2.4 倍振幅增益，纵向量化到 2px，用 1×2 像素块绘制；对每个采样点做 `0.15` 系数的时间平滑（指数移动平均），降低波形跳动速度；按横向位置使用青/品红/黄三色，并绘制低透明中心参考线。波形拖尾使用更高的清除透明度（0.7），避免旧波形堆叠发糊。

**理由**：与像素柱共用低分辨率画布、网格与扫描线，视觉统一；时间平滑让波形变化更平缓，同时保留起伏趋势。

### 4. 共用背景绘制

**决策**：把半透明拖尾底、16px 像素网格与扫描线抽为共用函数，频谱与波形分支只负责各自的数据绘制。

**理由**：避免两种模式的背景出现视觉差异，减少重复代码。

### 5. localStorage 键与降级

**决策**：键为 `cmp-visualizer-mode`，只接受 `spectrum` / `wave`，其他值回退 `spectrum`；读写异常（隐私模式等）时静默降级，仅当前会话生效。

**理由**：持久化不能影响播放器可用性。

## Risks / Trade-offs

- **波形点线在低音量时接近直线** → 保留中心参考线以保证可读性
- **切换模式的重绘瞬间可能出现旧帧** → effect 重新运行前清一帧
- **jsdom 无 Canvas 实现** → 测试只覆盖降级提示与切换控件，绘制逻辑通过实机截图验证
- **localStorage 不可用** → try/catch 降级，不影响功能

## Migration Plan

纯前端功能扩展，无数据迁移。实现顺序：变更文档 → hook 与测试 → App 控件 → Visualizer 波形 → 样式 → 验证。回滚只需移除模式控件与波形分支。

## Open Questions

（无）
