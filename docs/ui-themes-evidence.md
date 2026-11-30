# 界面增强与主题分类指南核验证据

核验日期：2026-11-30。范围：`ui-enhancement` 与 `themes` 两个分类选型指南（共 9 个重点核验扩展/主题包及其替代品索引）。核验方式为通过 GitHub 仓库固定提交（HEAD commit SHA）直接阅读源码、`package.json`、`README.md` 与主题 JSON 定义，并交叉核对 Pi 官方 `themes.md` 文档。**未运行付费模型任务、未在真实终端中做跨扩展 Token 节省率基准测试。** 所有页面证据状态统一为 `source-reviewed`。

## 固定版本

| 分类 | 资源 | 包版本 / 固定提交 SHA | 一手源码入口 |
| --- | --- | --- | --- |
| ui-enhancement | `@narumitw/pi-statusline` | 0.51.6 / `d3b1dc26f0832ba7a647b05e74ae281b27f68150` | [固定源码](https://github.com/narumiruna/pi-extensions/tree/d3b1dc26f0832ba7a647b05e74ae281b27f68150/packages/pi-statusline) |
| ui-enhancement | `pi-btw` | 0.8.1 / `374465f0a2bd3df502c4f981405e61567d92046b` | [固定源码](https://github.com/dbachelder/pi-btw/tree/374465f0a2bd3df502c4f981405e61567d92046b) |
| ui-enhancement | `pi-tidy` | 0.12.0 / `ac3004db2c00d7821b547403fd1dc8bbccdbe5cd` | [固定源码](https://github.com/Andy8647/pi-tidy/tree/ac3004db2c00d7821b547403fd1dc8bbccdbe5cd) |
| ui-enhancement | `pi-caveman` | 1.0.12 / `b8f6cb4998ac8a7599fad6e4a92c0d36609b418e` | [固定源码](https://github.com/jonjonrankin/pi-caveman/tree/b8f6cb4998ac8a7599fad6e4a92c0d36609b418e) |
| themes | `pi-tokyo-night` | 1.0.0 / `f1921b6dfc9b6cc851d8de94e09e308e685cf4be` | [固定源码](https://github.com/MitoroMisaka/pi-tokyo-night/tree/f1921b6dfc9b6cc851d8de94e09e308e685cf4be) |
| themes | `@sherif-fanous/pi-catppuccin` | 0.3.0 / `8074c2df9d2f8e3126e610b7d36286dd119615ba` | [固定源码](https://github.com/sherif-fanous/pi-catppuccin/tree/8074c2df9d2f8e3126e610b7d36286dd119615ba) |
| themes | `@victor-software-house/pi-curated-themes` | 0.2.1 / `ac8e0c8e890a8ee6ae926c6a195f16b9f0033bbb` | [固定源码](https://github.com/victor-software-house/pi-curated-themes/tree/ac8e0c8e890a8ee6ae926c6a195f16b9f0033bbb) |
| themes | `pi-terminal-theme` | 0.2.0 / `3bd1c02162d73b9af0c96a6cef59bc230b90c999` | [固定源码](https://github.com/mavam/pi-terminal-theme/tree/3bd1c02162d73b9af0c96a6cef59bc230b90c999) |
| themes | `pi-theme-switcher` | 1.3.0 / `2f30c28ab56dc239144a07ecd1207d02b6c2e71b` | [固定源码](https://github.com/milanglacier/pi-theme-switcher/tree/2f30c28ab56dc239144a07ecd1207d02b6c2e71b) |

## 源码核验与 README 纠偏记录

- **`pi-tokyo-night`**：README 称安装后主题自动生效（"After installing, the theme is applied automatically"），但 `extensions/tokyo-night-header.ts` 仅调用 `ctx.ui.setHeader` 替换页眉并注册 `/default-header`，并未调用 `ctx.ui.setTheme`。用户仍需在 `/settings` 或 `settings.json` 中手动选择 `tokyo-night`。同时它附带可执行扩展代码，并非纯 JSON 主题包。
- **`@sherif-fanous/pi-catppuccin`**：目录简述只提到 Mocha，实际 `themes/` 目录包含 `catppuccin-latte`（浅色）与 `frappe`/`macchiato`/`mocha`（三款深色），且零运行时 JS/TS 扩展。
- **`pi-terminal-theme`**：上游 README 顶部已挂落幕提示（Pi `>= 0.79.7` 已原生支持明暗自动配对，`themes.md` 也说明内置 `system` 主题具备 4.5:1 WCAG 对比度适配）；`terminal-tinted` 使用调色板 16..23 号槽位，若终端未重映射将退化到 xterm 256 色立方体。
- **`pi-theme-switcher`**：README 将项目级配置路径写为 `.pi/theme-switcher.json`，但源码 `src/config.ts` 中 `getProjectConfigPath` 实际读取 `.pi/agent/theme-switcher.json`；同时该扩展采用环境变量 + 60 秒时钟轮询，不监听系统/终端外观事件。
- **`@sherif-fanous/pi-theme-sync`（未作为主推荐项）**：原仓库已归档并声明迁入 `sherif-fanous/pi-extensions` monorepo，但本次核验该 monorepo `HEAD`（`81eaffd1d256ef72f7a37ffbf46e5b0a762540fa`）时，`packages/pi-theme-sync` 已从主分支移除，因此未纳入本次主对比表。
- **`pi-btw`**：主命令 `/btw`（别名 `/side`）通过 `createAgentSession` 启动真实子会话并默认授予 `read`、`bash`、`edit`、`write` 工具；需要只读查询须显式使用 `/btw:ask`（仅 `read`/`grep`/`find`/`ls`）。
- **`pi-caveman`**：`DEFAULT_CONFIG` 默认设置 `defaultLevel: "full"`，新会话会自动激活精简指令直至在 `/caveman config` 中调整；README 中“~75% 输出 Token 节省”为上游估算而非本站实测结果，已明确标注边界。

## 内容与集成验收

- 两个分类指南均包含对比表、介入机制、前置依赖、外发数据范围、失败行为、已知限制与固定提交源码链接，以及对应验证指令。
- 站点与 MCP 侧已同步扩展 `themes`（作为 `ResourceKind` 级分类指南）在 `EditorialPage.astro` 的标签与相关指南本地化渲染，及 `public-catalog.ts` 中主题子分类对 `themes` 指南 URL 的继承。
