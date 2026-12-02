# Design

## Context

现有实现见 `openspec/specs/cyber-interface/spec.md` 与 `audio-visualization/spec.md`。样式集中在 `web/src/styles/theme.css` 与 `web/src/index.css`，可视化绘制在 `web/src/components/Visualizer.jsx`，音频分析参数在 `web/src/hooks/useVisualizer.js`。

约束：

- 现有测试依赖精确的按钮名、`aria-label`、placeholder 与状态文案，视觉改动不得改变它们
- 项目为本地网页应用，字体应可离线使用
- 可视化依赖 Canvas 2D 与 Web Audio API，不支持时已有降级路径

## Goals / Non-Goals

**Goals:**

- 将视觉基调转为像素赛博朋克：零圆角、硬边、像素字体、CRT 质感
- 建立青/品红/黄三色语义体系，提高整体辨识度
- 将频谱可视化改为像素化、频段配色、网格与峰值帽
- 保持布局、功能与可访问名完全不变

**Non-Goals:**

- 不新增功能、不重排三行布局、不改后端
- 不引入中文像素字体（体积与加载成本过高）
- 不做移动端专门重构，仅补基础窄屏适配
- 不改测试代码

## Decisions

### 1. 字体使用 @fontsource 本地安装

**决策**：使用 `@fontsource/silkscreen`（400/700）与 `@fontsource/vt323`。

**理由**：本地应用需要离线可用，`@fontsource` 的 woff2 会被 Vite 打包进产物，无运行时第三方请求。Silkscreen 比 Press Start 2P 窄，长标题在窄屏更稳。

**替代方案**：Google Fonts——需要运行时联网，国内网络不稳定；完整中文像素字体——动辄数 MB，本期不采用。

### 2. 中文回退系统字体

**决策**：像素字体仅用于拉丁字符与数字，中文回退 `'Microsoft YaHei', 'PingFang SC', system-ui`。

**理由**：像素字体通常缺少完整 CJK 字形，强行使用会出现方框或字重不一致。

### 3. 固定低分辨率 Canvas，不乘 devicePixelRatio

**决策**：Canvas 内部尺寸固定为 `320×120`，CSS 等比放大并使用 `image-rendering: pixelated`，不乘 DPR。

**理由**：低分辨率放大产生的块状颗粒正是像素风来源，同时显著降低绘制开销。

**替代方案**：按 DPR 放大——画面更细腻，但失去像素感，故不采用。

### 4. 装饰元素只用 CSS 伪元素

**决策**：面板角标、标题像素块、按钮 hover 位移等全部由 CSS 伪元素与 `content: ""` 实现，不插入可见 DOM 文本。

**理由**：不改变可访问树，避免影响 `getByRole` 精确查询与屏幕阅读器。

### 5. 取消圆角、backdrop-filter 与逐帧 shadowBlur

**决策**：`.panel` 改用实心底色、2px 边框、零模糊硬阴影；Canvas 去掉 `shadowBlur`。

**理由**：像素风需要硬边；移除模糊合成可降低低端设备负担。

### 6. 拖尾用半透明填充而非离屏 Canvas

**决策**：每帧绘制半透明深色底，让旧帧自然衰减；恢复播放时先清一帧。

**理由**：实现简单、开销低，能形成合适的余晖。

### 7. 动效低频且可降级

**决策**：标题 glitch 采用 5.5s `steps(1)` 关键帧，仅极少数时间点抖动；扫描线缓慢漂移；全部动效在 `prefers-reduced-motion: reduce` 下关闭。

**理由**：避免高频闪烁带来的光敏风险与性能问题。

## Risks / Trade-offs

- **扫描线降低对比度** → 全屏透明度控制在 0.14–0.18，面板内部更低，正文仍保持可读
- **硬阴影贴边被裁** → 依靠 `.app` 现有 24px padding 留白
- **`clip-path` 会裁掉外阴影** → 角标改用 `::before/::after` 的 L 形边框
- **全屏伪元素拦截点击** → 必须 `pointer-events: none`
- **range 跨浏览器差异** → WebKit 与 Firefox 伪元素分别实现
- **字体包增加构建体积** → 两个拉丁字体体积很小，且仅打包用到的 woff2
- **Canvas 在 HiDPI 上偏粗糙** → 属于预期风格；若实机过糊可将内部尺寸提到 480×180，仍不乘 DPR

## Migration Plan

纯前端视觉替换，无数据迁移。按“变更文档 → 字体依赖 → 全局主题 → 组件样式 → 可视化 → 动效降级”顺序实施，每步运行 `npm test` 与 `npm run build`，完成后归档变更。回滚只需恢复样式文件与 `Visualizer.jsx` 并移除字体依赖。

## Open Questions

（无）
