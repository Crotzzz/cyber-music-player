# Tasks

## 1. 模式状态

- [x] 1.1 新增 `web/src/hooks/useVisualizerMode.js`：默认频谱、读取与写入 `localStorage`、非法值回退、读写异常静默降级
- [x] 1.2 新增 `useVisualizerMode` 测试，覆盖默认值、读取持久化、切换写入、非法值回退

## 2. 界面控件

- [x] 2.1 在 `App.jsx` 的可视化面板标题区加入「频谱」「波形」分段按钮，使用 `role="group"` 与 `aria-pressed`，并把 `mode` 传给 `Visualizer`
- [x] 2.2 在 `index.css` 增加标题行、分段按钮与选中态像素样式，补充窄屏换行
- [x] 2.3 新增 `App.test.jsx`（mock 曲库接口），验证两个按钮存在且点击后 `aria-pressed` 切换

## 3. 波形绘制

- [x] 3.1 重构 `Visualizer.jsx` 抽取共用背景与扫描线绘制，支持 `mode` 属性
- [x] 3.2 实现像素点线波形：时域数据采样、2px 量化、三色分段、中心参考线
- [x] 3.3 扩展 `Visualizer.test.jsx`，验证 `mode="wave"` 时降级提示仍正常

## 4. 验证与归档

- [x] 4.1 运行 `npm test`，确认前后端全部通过
- [x] 4.2 运行 `npm run build`，确认构建成功
- [x] 4.3 实机切换频谱/波形、刷新后保持选择、暂停静止、窄屏布局，确认无报错
- [ ] 4.4 运行 `npx openspec validate visualizer-waveform-mode`，通过后归档变更（已校验通过，等待确认后归档）

## Workflow follow-up

- 按规格核对实现是否一致，评审通过后归档：`npx openspec archive visualizer-waveform-mode`。
