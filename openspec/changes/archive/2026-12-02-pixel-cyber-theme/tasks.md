# Tasks

## 1. 字体与依赖

- [x] 1.1 在 `web/` 安装 `@fontsource/silkscreen` 与 `@fontsource/vt323`，在 `main.jsx` 导入字体 CSS，验证 `npm run build` 成功且中文无方框
- [x] 1.2 在 `index.html` 增加 `color-scheme` 与 `theme-color` 元信息，不引入外部字体链接

## 2. 全局主题

- [x] 2.1 重写 `theme.css` 的设计 token：三色霓虹、硬阴影、字体变量，验证页面底色与字体生效
- [x] 2.2 实现全屏像素网格、CRT 扫描线（`pointer-events: none`）与暗角，验证点击不被拦截
- [x] 2.3 像素化 `.panel`（零圆角、2px 边框、硬阴影、L 形角标）与 `.panel-title`（像素方块装饰），验证面板视觉与角标未被裁剪
- [x] 2.4 像素化 `.neon-button`、`.text-input` 与焦点态，验证 hover/active 位移、Tab 焦点可见

## 3. 布局与组件样式

- [x] 3.1 改造标题区：Silkscreen 字体、三色错位阴影、低频 glitch、像素分割线，验证中文副标题正常
- [x] 3.2 改造搜索说明、帮助按钮、曲库/搜索结果列表的像素化样式与 hover，验证列表交互正常
- [x] 3.3 像素化进度条与音量条（方形滑块、分段轨道），验证拖动与音量调整正常
- [x] 3.4 补充 640px 基础适配与 `prefers-reduced-motion` 降级，验证窄屏无横向滚动、减少动态效果时装饰动画停止

## 4. 像素化可视化

- [x] 4.1 将 Canvas 内部尺寸改为 320×120、柱数 32、频段三色、4px 量化，验证播放时呈像素块状频谱
- [x] 4.2 增加像素网格、拖尾、柱顶高光、峰值帽与扫描线，验证暂停后静止、恢复播放无旧帧残留
- [x] 4.3 确认 `useVisualizer.js`、`aria-label` 与降级文案未改，验证不支持 Web Audio 时仍显示降级提示

## 5. 验证与归档

- [x] 5.1 运行根目录 `npm test`，确认前后端全部通过且可访问名未变
- [x] 5.2 运行 `npm run build`，确认构建成功
- [x] 5.3 实机目检全局主题、可视化、窄屏与 reduced-motion，控制台无字体 404 与 Canvas 报错
- [ ] 5.4 运行 `npx openspec validate pixel-cyber-theme`，通过后归档变更（已校验通过，等待用户确认视觉效果后再归档）

## Workflow follow-up

- 全部任务完成后对照规格检查实现是否一致。
- 评审通过后归档：`npx openspec archive pixel-cyber-theme`。
