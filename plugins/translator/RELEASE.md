# Translator（翻译助手）0.1.1 发布说明

独立插件 `com.basui.translator` 版本 `0.1.1`（将插件 ID 从 `com.snow.translator` 调整为 `com.basui.translator` 以避免市场仓库 ID 冲突），为 Snow App 提供原生内联翻译与右侧快速翻译面板。不是宿主更新；不自动安装。

## 核心功能

- **免费双路级联引擎（免 Key / 原生批量）**：默认使用 Google GTX + Microsoft Edge 免费双路级联（带粘性通道与超时降级），也支持自定义 Google `translateHtml` 端点与 Key。
- **直接复用宿主 AI 渠道与模型**：可选切换为 Snow App 内置 AI 渠道（通过 `api.ai.completeText` 与 `apiProfiles` / `apiModels` 复用宿主已配置的渠道、OAuth、代理与自定义请求头，无需重复填写或暴露密钥）。
- **技术文本保护**：自动对代码块、行内代码、URL、文件路径、命令与标识符进行占位掩码保护，减少翻译破坏格式或代码结构。
- **8 大翻译场景与独立显示模式**：每个场景支持独立配置 **完全替换（译文）** 或 **双语对照**（以及继承全局默认）：
  1. **LLM 思考过程（Thinking）**：流式预览行翻译、头部切换按钮与展开正文渲染。
  2. **Git 提交树（Commit Graph）**：工具栏三态快捷开关（译文 / 双语 / 原文）、视口提交行批量翻译（保留 `feat(scope):` 前缀）、提交详情与悬停 `CommitTooltip` 翻译。
  3. **AI 助手回复**：每条回复操作栏「译」按钮与可选自动翻译。
  4. **侧边栏会话标题**：一键或自动批量翻译可见会话标题。
  5. **全局划词翻译浮窗（`Alt+T`）**：选中任意文本后弹出悬浮「译」按钮，或按 `Alt+T` 立即翻译。
  6. **AI 提问卡片与错误提示**：自动翻译 `AskUserQuestion` 问题/选项与 `AiErrorNotice` 错误摘要及详情。
  7. **右侧 Markdown 文档预览**：右上角提供 `翻译 / 双语 / 译文 / 原文` 快速切换。
  8. **输入栏草稿双向互译**：接入 Snow App 原生输入工具栏 `chatInputAction`（`translateDraft`），点击图标一键互译并在下拉菜单中支持「还原」，绝不自动发送。
- **彩色图标支持**：顶层 `icon` 与 `panels[0].icon` 统一使用 `assets/icon.svg`，在插件列表、加号菜单与右侧面板标签页均显示全彩图标。

## 宿主兼容性与隐私边界

- 需要配套支持 `contributions.rendererHooks`、`api.ai.completeText` 与稳定 DOM 锚点的 Snow App `0.6.0+` 构建。
- 仅在启用翻译或主动触发翻译时，将待翻译文本发送至所选免费通道或经宿主 AI 接口转发至用户已选渠道模型；绝不读取或暴露渠道密钥，绝不自动发送聊天草稿，翻译缓存仅保存在插件私有存储。

## 实际验证边界

- 本版本已通过插件 `npm run build`、`npm run check`（`tsc --noEmit` + 构建产物一致性校验）与仓库 `python scripts/release.py validate` 全部校验；已在本地 Snow App `0.6.0` 预览环境实测 Git 提交树、思考过程、输入栏草稿互译与彩色图标。
